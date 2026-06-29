'use client';
import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import {
  Plus, AlertTriangle, X, TableProperties,
  Settings2, ListChecks, Sparkles, Loader2, CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

function getCookie(name: string): string {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || '';
  return '';
}

// ---------- Types ----------
interface Period {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
  is_break: boolean;
}

interface MasterEntry {
  id: number;
  teacher: number;
  teacher_name: string;
  subject: number;
  subject_name: string;
  classroom: number;
  classroom_name: string;
  room: number | null;
  room_name: string | null;
  day: string;
  start_time: string;
  end_time: string;
  academic_year: string;
}

interface Teacher {
  id: number;
  name: string;
  subjects: { id: number; name: string }[];
}

interface Subject {
  id: number;
  name: string;
  code: string;
}

interface Classroom {
  id: number;
  name: string;
}

interface Room {
  id: number;
  name: string;
  room_type: string;
}

interface School {
  id: number;
  name: string;
}

interface GenerationBreak {
  id?: number;
  name: string;
  start_time: string;
  end_time: string;
}

interface GenerationConfig {
  id?: number;
  lesson_duration: number;
  school_start_time: string;
  school_end_time: string;
  days: string[];
  breaks: GenerationBreak[];
}

interface SubjectConfigRow {
  id?: number;
  classroom: number;
  subject: number | '';
  teacher: number | '';
  lessons_per_week: number;
  is_fixed: boolean;
  fixed_day: string;
  fixed_start_time: string;
  fixed_scope: 'classroom' | 'school';
}

interface GenerationJob {
  id: number;
  status: string;
  entries_created: number;
  conflicts: string[];
  error_message: string;
}

// Synthetic row shape shared by both real Periods and derived grid rows
interface GridRow {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
  is_break: boolean;
}

export default function MasterTimetablePage() {
  const { user, loading } = useCurrentUser();

  const [mode, setMode] = useState<'manual' | 'auto'>('manual');
  const [academicYear, setAcademicYear] = useState('2025-2026');
  const [selectedSchoolId, setSelectedSchoolId] = useState<number | null>(null);
  const [schools, setSchools] = useState<School[]>([]);

  // Shared data
  const [periods, setPeriods] = useState<Period[]>([]);
  const [entries, setEntries] = useState<MasterEntry[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  // Manual mode modal
  const [modal, setModal] = useState<{ open: boolean; day: string; period: GridRow | null }>({
    open: false, day: '', period: null,
  });
  const [form, setForm] = useState({ teacher: '', subject: '', classroom: '', room: '' });
  const [saving, setSaving] = useState(false);

  // Auto mode state
  const [autoStep, setAutoStep] = useState<1 | 2 | 3>(1);
  const [genConfig, setGenConfig] = useState<GenerationConfig>({
    lesson_duration: 45,
    school_start_time: '08:00',
    school_end_time: '15:45',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    breaks: [
      { name: 'Morning Break', start_time: '10:15', end_time: '10:35' },
      { name: 'Lunch Break', start_time: '12:30', end_time: '13:15' },
    ],
  });
  const [configSaving, setConfigSaving] = useState(false);
  const [configId, setConfigId] = useState<number | null>(null);

  // Subject config (step B)
  const [selectedClassroomId, setSelectedClassroomId] = useState<number | null>(null);

  // Generation job (step C)
  const [generating, setGenerating] = useState(false);
  const [currentJob, setCurrentJob] = useState<GenerationJob | null>(null);
  const [pollInterval, setPollInterval] = useState<NodeJS.Timeout | null>(null);

  // ---------- Effects ----------

  useEffect(() => {
    if (!user) return;
    if (user.school?.id) setSelectedSchoolId(user.school.id);
  }, [user]);

  useEffect(() => {
    if (!user?.is_superadmin) return;
    fetch('http://localhost:8000/api/schools/', { credentials: 'include' })
      .then(r => r.json())
      .then(setSchools)
      .catch(() => toast.error('Failed to load schools'));
  }, [user]);

  // Load shared data (periods, entries, teachers, subjects, rooms, classrooms)
  useEffect(() => {
    if (!user?.is_admin || !selectedSchoolId) return;
    setDataLoading(true);
    Promise.all([
      fetch(`http://localhost:8000/api/timetable/periods/?school_id=${selectedSchoolId}`, { credentials: 'include' }).then(r => r.json()),
      fetch(`http://localhost:8000/api/timetable/master-entries/?academic_year=${academicYear}`, { credentials: 'include' }).then(r => r.json()),
      fetch('http://localhost:8000/api/teacher-profiles/', { credentials: 'include' }).then(r => r.json()),
      fetch('http://localhost:8000/api/subjects/', { credentials: 'include' }).then(r => r.json()),
      fetch('http://localhost:8000/api/timetable/rooms/', { credentials: 'include' }).then(r => r.json()),
      fetch('http://localhost:8000/api/students/classrooms/', { credentials: 'include' }).then(r => r.json()),
    ])
      .then(([periodsData, entriesData, teachersData, subjectsData, roomsData, classroomsData]) => {
        setPeriods(periodsData);
        setEntries(entriesData);
        setTeachers(teachersData.map((t: any) => ({ id: t.id, name: t.name, subjects: t.subjects })));
        setSubjects(subjectsData);
        setRooms(roomsData);
        setClassrooms(classroomsData.map((c: any) => ({
          id: c.id,
          name: `${c.class_grade_name} — ${c.section_name}`,
        })));
      })
      .catch(() => toast.error('Failed to load timetable data'))
      .finally(() => setDataLoading(false));
  }, [user, selectedSchoolId, academicYear]);

  // Load existing generation config when switching to auto mode
  useEffect(() => {
    if (mode !== 'auto' || !selectedSchoolId) return;
    fetch(`http://localhost:8000/api/timetable/generation-configs/?school_id=${selectedSchoolId}&academic_year=${academicYear}`, { credentials: 'include' })
      .then(r => r.json())
      .then((data) => {
        if (data.length > 0) {
          const cfg = data[0];
          setConfigId(cfg.id);
          setGenConfig({
            lesson_duration: cfg.lesson_duration,
            school_start_time: cfg.school_start_time.slice(0, 5),
            school_end_time: cfg.school_end_time.slice(0, 5),
            days: cfg.days,
            breaks: cfg.breaks.map((b: any) => ({
              id: b.id,
              name: b.name,
              start_time: b.start_time.slice(0, 5),
              end_time: b.end_time.slice(0, 5),
            })),
          });
        } else {
          setConfigId(null);
        }
      })
      .catch(() => toast.error('Failed to load generation config'));
  }, [mode, selectedSchoolId, academicYear]);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [pollInterval]);

  // Derive grid rows: prefer actual entry time slots, fall back to Period records
  const gridRows: GridRow[] = React.useMemo(() => {
    if (entries.length > 0) {
      const slotMap = new Map<string, { start: string; end: string; isBreak: boolean }>();
      entries.forEach((e) => {
        const key = `${e.start_time}-${e.end_time}`;
        if (!slotMap.has(key)) {
          slotMap.set(key, { start: e.start_time, end: e.end_time, isBreak: false });
        }
      });
      // Also include defined breaks from periods, if any overlap
      periods.filter(p => p.is_break).forEach((p) => {
        const key = `${p.start_time}-${p.end_time}`;
        if (!slotMap.has(key)) {
          slotMap.set(key, { start: p.start_time, end: p.end_time, isBreak: true });
        }
      });

      const sorted = Array.from(slotMap.values()).sort((a, b) =>
        a.start.localeCompare(b.start)
      );

      return sorted.map((s, idx) => ({
        id: -(idx + 1), // synthetic negative id to avoid clashing with real Period ids
        name: s.isBreak ? 'Break' : `Period ${idx + 1}`,
        start_time: s.start,
        end_time: s.end,
        is_break: s.isBreak,
      }));
    }
    return periods.map((p) => ({
      id: p.id,
      name: p.name,
      start_time: p.start_time,
      end_time: p.end_time,
      is_break: p.is_break,
    }));
  }, [entries, periods]);

  // ---------- Step 1 handlers: Global Settings ----------

  const handleSaveConfig = async () => {
    if (!selectedSchoolId) {
      toast.error('Please select a school first');
      return;
    }
    setConfigSaving(true);
    try {
      const method = configId ? 'PATCH' : 'POST';
      const url = configId
        ? `http://localhost:8000/api/timetable/generation-configs/${configId}/`
        : 'http://localhost:8000/api/timetable/generation-configs/';

      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'),
        },
        body: JSON.stringify({
          school: selectedSchoolId,
          academic_year: academicYear,
          lesson_duration: genConfig.lesson_duration,
          school_start_time: genConfig.school_start_time,
          school_end_time: genConfig.school_end_time,
          days: genConfig.days,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(JSON.stringify(err));
        return;
      }

      const savedConfig = await res.json();
      setConfigId(savedConfig.id);

      // Save breaks — update existing, create new ones
      for (const brk of genConfig.breaks) {
        if (brk.id) {
          await fetch(`http://localhost:8000/api/timetable/generation-breaks/${brk.id}/`, {
            method: 'PATCH',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRFToken': getCookie('csrftoken'),
            },
            body: JSON.stringify({
              name: brk.name,
              start_time: brk.start_time,
              end_time: brk.end_time,
            }),
          });
        } else {
          const breakRes = await fetch('http://localhost:8000/api/timetable/generation-breaks/', {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRFToken': getCookie('csrftoken'),
            },
            body: JSON.stringify({
              config: savedConfig.id,
              name: brk.name,
              start_time: brk.start_time,
              end_time: brk.end_time,
            }),
          });
          const newBreak = await breakRes.json();
          brk.id = newBreak.id;
        }
      }

      toast.success('Settings saved');
      setAutoStep(2);
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setConfigSaving(false);
    }
  };

  const toggleDay = (day: string) => {
    setGenConfig((prev) => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter((d) => d !== day)
        : [...prev.days, day],
    }));
  };

  const addBreak = () => {
    setGenConfig((prev) => ({
      ...prev,
      breaks: [...prev.breaks, { name: 'New Break', start_time: '10:00', end_time: '10:15' }],
    }));
  };

  const updateBreak = (idx: number, field: keyof GenerationBreak, value: string) => {
    setGenConfig((prev) => ({
      ...prev,
      breaks: prev.breaks.map((b, i) => (i === idx ? { ...b, [field]: value } : b)),
    }));
  };

  const removeBreak = async (idx: number) => {
    const brk = genConfig.breaks[idx];
    if (brk.id) {
      try {
        await fetch(`http://localhost:8000/api/timetable/generation-breaks/${brk.id}/`, {
          method: 'DELETE',
          credentials: 'include',
          headers: { 'X-CSRFToken': getCookie('csrftoken') },
        });
      } catch {
        toast.error('Failed to delete break');
        return;
      }
    }
    setGenConfig((prev) => ({
      ...prev,
      breaks: prev.breaks.filter((_, i) => i !== idx),
    }));
  };

  // ---------- Step 3 handler: Generate ----------

  const handleGenerate = async () => {
    if (!selectedSchoolId) return;
    setGenerating(true);
    setCurrentJob(null);

    try {
      const res = await fetch('http://localhost:8000/api/timetable/generate/', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'),
        },
        body: JSON.stringify({
          school_id: selectedSchoolId,
          academic_year: academicYear,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || 'Failed to start generation');
        setGenerating(false);
        return;
      }

      const data = await res.json();
      const jobId = data.job_id;

      // Start polling for job status
      const interval = setInterval(async () => {
        try {
          const jobRes = await fetch(
            `http://localhost:8000/api/timetable/generation-jobs/${jobId}/`,
            { credentials: 'include' }
          );
          const job = await jobRes.json();

          if (job.status === 'completed' || job.status === 'failed') {
            clearInterval(interval);
            setPollInterval(null);
            setGenerating(false);
            setCurrentJob(job);

            if (job.status === 'completed') {
              toast.success(`Generated ${job.entries_created} entries`);
              // Refresh entries for manual mode
              fetch(
                `http://localhost:8000/api/timetable/master-entries/?academic_year=${academicYear}`,
                { credentials: 'include' }
              )
                .then((r) => r.json())
                .then(setEntries);
            } else {
              toast.error('Generation failed');
            }
          }
        } catch {
          clearInterval(interval);
          setPollInterval(null);
          setGenerating(false);
          toast.error('Lost connection while checking generation status');
        }
      }, 2000);

      setPollInterval(interval);
    } catch {
      toast.error('Failed to start generation');
      setGenerating(false);
    }
  };

  // ---------- Manual mode handlers ----------

  const getEntry = (day: string, period: GridRow): MasterEntry | undefined => {
    return entries.find(
      (e) =>
        e.day === day &&
        e.start_time.slice(0, 5) === period.start_time.slice(0, 5)
    );
  };

  const openModal = (day: string, period: GridRow) => {
    const existing = getEntry(day, period);
    if (existing) return;
    setForm({ teacher: '', subject: '', classroom: '', room: '' });
    setModal({ open: true, day, period });
  };

  const closeModal = () => setModal({ open: false, day: '', period: null });

  const handleSaveEntry = async () => {
    if (!form.teacher || !form.subject || !form.classroom) {
      toast.error('Teacher, subject and classroom are required');
      return;
    }
    if (!modal.period) return;
    if (!selectedSchoolId) {
      toast.error('Please select a school first');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('http://localhost:8000/api/timetable/master-entries/', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'),
        },
        body: JSON.stringify({
          school: selectedSchoolId,
          teacher: Number(form.teacher),
          subject: Number(form.subject),
          classroom: Number(form.classroom),
          room: form.room ? Number(form.room) : null,
          day: modal.day,
          start_time: modal.period.start_time,
          end_time: modal.period.end_time,
          academic_year: academicYear,
        }),
      });

      if (res.ok) {
        const newEntry = await res.json();
        setEntries((prev) => [...prev, newEntry]);
        toast.success(`Added: ${newEntry.subject_name} on ${modal.day}`);
        closeModal();
      } else {
        const err = await res.json();
        const msg = err?.non_field_errors?.[0] || err?.detail || JSON.stringify(err);
        toast.error(msg);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEntry = async (entry: MasterEntry) => {
    try {
      await fetch(`http://localhost:8000/api/timetable/master-entries/${entry.id}/`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-CSRFToken': getCookie('csrftoken') },
      });
      setEntries((prev) => prev.filter((e) => e.id !== entry.id));
      toast.success('Entry removed');
    } catch {
      toast.error('Failed to delete entry');
    }
  };

  // ---------- Render guards ----------

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    </AppLayout>
  );

  if (!user?.is_admin) return (
    <AppLayout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center space-y-4">
          <AlertTriangle size={24} className="text-red-600 mx-auto" />
          <h2 className="text-lg font-semibold">Access Denied</h2>
        </div>
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-700 text-foreground">Master Timetable</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {mode === 'manual'
                ? 'Click any empty cell to manually assign a slot.'
                : 'Configure settings and let the system generate the timetable automatically.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm text-muted-foreground">Academic Year</label>
            <select
              className="input-base py-1.5 text-sm w-36"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
            >
              {['2024-2025', '2025-2026', '2026-2027'].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        {/* School selector for superadmins */}
        {user?.is_superadmin && (
          <div className="section-card p-5 flex items-center gap-4 flex-wrap">
            <label className="text-sm font-600 text-foreground whitespace-nowrap">
              Select School
            </label>
            <select
              className="input-base py-1.5 text-sm max-w-xs"
              value={selectedSchoolId || ''}
              onChange={(e) => setSelectedSchoolId(Number(e.target.value))}
            >
              <option value="">— Choose a school —</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
        )}

        {!selectedSchoolId && (
          <div className="section-card p-6 flex items-center gap-4 border-l-4 border-blue-400 bg-blue-50">
            <TableProperties size={20} className="text-blue-600 flex-shrink-0" />
            <p className="text-sm text-blue-800">
              {user?.is_superadmin
                ? 'Select a school above to continue.'
                : 'No school assigned to your account. Contact your administrator.'}
            </p>
          </div>
        )}

        {/* Mode Toggle */}
        {selectedSchoolId && (
          <div className="section-card p-2 inline-flex gap-2">
            <button
              onClick={() => setMode('manual')}
              className={`px-4 py-2 rounded-lg text-sm font-600 transition-colors flex items-center gap-2 ${
                mode === 'manual'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              <ListChecks size={15} /> Manual Mode
            </button>
            <button
              onClick={() => setMode('auto')}
              className={`px-4 py-2 rounded-lg text-sm font-600 transition-colors flex items-center gap-2 ${
                mode === 'auto'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              <Sparkles size={15} /> Auto-Generate
            </button>
          </div>
        )}

        {/* ===== MANUAL MODE ===== */}
        {selectedSchoolId && mode === 'manual' && (
          <>
            {dataLoading && (
              <div className="section-card p-8 text-center">
                <p className="text-muted-foreground text-sm">Loading timetable data...</p>
              </div>
            )}

            {!dataLoading && gridRows.length === 0 && (
              <div className="section-card p-6 flex items-center gap-4 border-l-4 border-amber-400 bg-amber-50">
                <AlertTriangle size={20} className="text-amber-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-600 text-amber-800">No periods defined yet</p>
                  <p className="text-xs text-amber-700 mt-0.5">
                    Go to{' '}
                    <a href="/timetable-admin/periods" className="underline">
                      Periods
                    </a>{' '}
                    to define your school's daily schedule, or use Auto-Generate to create
                    entries automatically.
                  </p>
                </div>
              </div>
            )}

            {!dataLoading && gridRows.length > 0 && (
              <div className="section-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px]">
                    <thead>
                      <tr className="bg-muted/40 border-b border-border">
                        <th className="table-header-cell w-32 text-left">Period</th>
                        {DAYS.map((day) => (
                          <th key={day} className="table-header-cell text-center">{day}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {gridRows.map((period, idx) => (
                        <tr
                          key={period.id}
                          className={`border-b border-border last:border-0 ${
                            period.is_break
                              ? 'bg-amber-50'
                              : idx % 2 === 0
                              ? 'bg-card'
                              : 'bg-muted/20'
                          }`}
                        >
                          {/* Period label */}
                          <td className="px-3 py-2 border-r border-border align-top">
                            <p className="text-[11px] font-600 text-foreground">{period.name}</p>
                            <p className="text-[10px] text-muted-foreground font-tabular">
                              {period.start_time.slice(0, 5)} – {period.end_time.slice(0, 5)}
                            </p>
                            {period.is_break && (
                              <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                                Break
                              </span>
                            )}
                          </td>

                          {/* Day cells */}
                          {DAYS.map((day) => {
                            const entry = getEntry(day, period);

                            if (period.is_break) {
                              return (
                                <td
                                  key={day}
                                  className="px-2 py-2 border-r border-border last:border-0"
                                >
                                  <div className="h-10 flex items-center justify-center">
                                    <span className="text-[10px] text-amber-600 font-500">
                                      — Break —
                                    </span>
                                  </div>
                                </td>
                              );
                            }

                            return (
                              <td
                                key={day}
                                className="px-2 py-2 border-r border-border last:border-0"
                              >
                                {entry ? (
                                  <div className="relative group min-h-[52px] rounded-md px-2.5 py-2 bg-blue-50 border-l-2 border-l-blue-400">
                                    <p className="text-[11px] font-700 text-blue-700 truncate">
                                      {entry.subject_name}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground truncate">
                                      {entry.teacher_name.split(' ').slice(0, 2).join(' ')}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground truncate">
                                      {entry.classroom_name}
                                    </p>
                                    {entry.room_name && (
                                      <p className="text-[10px] text-muted-foreground truncate">
                                        {entry.room_name}
                                      </p>
                                    )}
                                    <button
                                      onClick={() => handleDeleteEntry(entry)}
                                      className="absolute top-1 right-1 w-5 h-5 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-100 hover:text-red-600 transition-all"
                                    >
                                      <X size={10} />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => openModal(day, period)}
                                    className="w-full min-h-[52px] rounded-md border border-dashed border-border hover:border-primary hover:bg-primary/5 flex items-center justify-center transition-all group"
                                  >
                                    <Plus
                                      size={14}
                                      className="text-muted-foreground group-hover:text-primary"
                                    />
                                  </button>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* ===== AUTO MODE — STEP 1: GLOBAL SETTINGS ===== */}
        {selectedSchoolId && mode === 'auto' && autoStep === 1 && (
          <div className="section-card p-6 space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center">
                <Settings2 size={15} className="text-primary" />
              </div>
              <h2 className="text-base font-600 text-foreground">Step 1: Global Settings</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="label-base">Lesson Duration (minutes) *</label>
                <input
                  type="number"
                  className="input-base mt-1"
                  value={genConfig.lesson_duration}
                  onChange={(e) => setGenConfig({ ...genConfig, lesson_duration: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="label-base">School Start Time *</label>
                <input
                  type="time"
                  className="input-base mt-1"
                  value={genConfig.school_start_time}
                  onChange={(e) => setGenConfig({ ...genConfig, school_start_time: e.target.value })}
                />
              </div>
              <div>
                <label className="label-base">School End Time *</label>
                <input
                  type="time"
                  className="input-base mt-1"
                  value={genConfig.school_end_time}
                  onChange={(e) => setGenConfig({ ...genConfig, school_end_time: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="label-base mb-2 block">School Days</label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day) => (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1.5 rounded-full text-xs font-500 border transition-colors ${
                      genConfig.days.includes(day)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-muted-foreground border-border hover:bg-muted'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="label-base">Breaks</label>
                <button
                  onClick={addBreak}
                  className="btn-secondary py-1 px-2.5 text-xs flex items-center gap-1"
                >
                  <Plus size={12} /> Add Break
                </button>
              </div>
              <div className="space-y-2">
                {genConfig.breaks.map((brk, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-muted/30 rounded-lg p-2.5">
                    <input
                      type="text"
                      className="input-base text-sm py-1.5 flex-1"
                      value={brk.name}
                      onChange={(e) => updateBreak(idx, 'name', e.target.value)}
                      placeholder="Break name"
                    />
                    <input
                      type="time"
                      className="input-base text-sm py-1.5 w-32"
                      value={brk.start_time}
                      onChange={(e) => updateBreak(idx, 'start_time', e.target.value)}
                    />
                    <span className="text-xs text-muted-foreground">to</span>
                    <input
                      type="time"
                      className="input-base text-sm py-1.5 w-32"
                      value={brk.end_time}
                      onChange={(e) => updateBreak(idx, 'end_time', e.target.value)}
                    />
                    <button
                      onClick={() => removeBreak(idx)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors flex-shrink-0"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                {genConfig.breaks.length === 0 && (
                  <p className="text-xs text-muted-foreground py-2">No breaks added.</p>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleSaveConfig}
                disabled={configSaving}
                className="btn-primary py-2 px-5 text-sm"
              >
                {configSaving ? 'Saving...' : 'Save & Continue →'}
              </button>
            </div>
          </div>
        )}

        {/* ===== AUTO MODE — STEP 2: SUBJECT CONFIGURATION ===== */}
        {selectedSchoolId && mode === 'auto' && autoStep === 2 && (
          <div className="space-y-5">
            <div className="section-card p-6 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center">
                    <ListChecks size={15} className="text-primary" />
                  </div>
                  <h2 className="text-base font-600 text-foreground">
                    Step 2: Classroom Subjects
                  </h2>
                </div>
                <button
                  onClick={() => setAutoStep(1)}
                  className="text-xs text-muted-foreground hover:text-foreground underline"
                >
                  ← Back to settings
                </button>
              </div>

              <div>
                <label className="label-base">Select Classroom</label>
                <select
                  className="input-base mt-1 max-w-sm"
                  value={selectedClassroomId || ''}
                  onChange={(e) => setSelectedClassroomId(Number(e.target.value) || null)}
                >
                  <option value="">— Choose a classroom —</option>
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {selectedClassroomId && (
              <SubjectConfigPanel
                classroomId={selectedClassroomId}
                classroomName={classrooms.find((c) => c.id === selectedClassroomId)?.name || ''}
                configId={configId}
                subjects={subjects}
                teachers={teachers}
              />
            )}

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setAutoStep(1)}
                className="btn-secondary py-2 px-5 text-sm"
              >
                ← Back
              </button>
              <button
                onClick={() => setAutoStep(3)}
                className="btn-primary py-2 px-5 text-sm"
              >
                Continue to Generate →
              </button>
            </div>
          </div>
        )}

        {/* ===== AUTO MODE — STEP 3: GENERATE ===== */}
        {selectedSchoolId && mode === 'auto' && autoStep === 3 && (
          <div className="section-card p-6 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center">
                  <Sparkles size={15} className="text-primary" />
                </div>
                <h2 className="text-base font-600 text-foreground">Step 3: Generate Timetable</h2>
              </div>
              <button
                onClick={() => setAutoStep(2)}
                className="text-xs text-muted-foreground hover:text-foreground underline"
              >
                ← Back to subjects
              </button>
            </div>

            {!generating && !currentJob && (
              <div className="text-center py-8 space-y-4">
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  This will run in the background and assign teachers to classrooms based on
                  your settings, avoiding conflicts automatically. Existing master timetable
                  entries for this academic year will be replaced.
                </p>
                <button
                  onClick={handleGenerate}
                  className="btn-primary py-2.5 px-6 text-sm inline-flex items-center gap-2"
                >
                  <Sparkles size={16} /> Generate Timetable
                </button>
              </div>
            )}

            {generating && (
              <div className="text-center py-10 space-y-4">
                <Loader2 size={32} className="animate-spin text-primary mx-auto" />
                <p className="text-sm font-600 text-foreground">Generating timetable…</p>
                <p className="text-xs text-muted-foreground">
                  This runs in the background. You can keep working — we'll update this page automatically.
                </p>
              </div>
            )}

            {currentJob && currentJob.status === 'completed' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 border border-green-200">
                  <CheckCircle2 size={20} className="text-green-600 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-600 text-green-800">
                      Generated {currentJob.entries_created} timetable entries
                    </p>
                    <p className="text-xs text-green-700 mt-0.5">
                      Switch to Manual Mode to review and edit the result.
                    </p>
                  </div>
                </div>

                {currentJob.conflicts.length > 0 && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                    <p className="text-sm font-600 text-amber-800">
                      {currentJob.conflicts.length} item(s) need attention
                    </p>
                    <ul className="text-xs text-amber-700 space-y-1 list-disc list-inside max-h-48 overflow-y-auto">
                      {currentJob.conflicts.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => setMode('manual')}
                    className="btn-primary py-2 px-5 text-sm"
                  >
                    Review in Manual Mode →
                  </button>
                  <button
                    onClick={() => {
                      setCurrentJob(null);
                      setAutoStep(2);
                    }}
                    className="btn-secondary py-2 px-5 text-sm"
                  >
                    Adjust Settings & Regenerate
                  </button>
                </div>
              </div>
            )}

            {currentJob && currentJob.status === 'failed' && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-2">
                <p className="text-sm font-600 text-red-800">Generation failed</p>
                <p className="text-xs text-red-700 break-words">{currentJob.error_message}</p>
                <button
                  onClick={() => setCurrentJob(null)}
                  className="btn-secondary py-1.5 px-3 text-xs mt-2"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Add Entry Modal (Manual Mode) */}
      {modal.open && modal.period && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md space-y-5 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-700 text-foreground">Assign Slot</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {modal.day} · {modal.period.start_time.slice(0, 5)} –{' '}
                  {modal.period.end_time.slice(0, 5)}
                </p>
              </div>
              <button
                onClick={closeModal}
                className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Classroom */}
              <div>
                <label className="label-base">Classroom *</label>
                <select
                  className="input-base mt-1"
                  value={form.classroom}
                  onChange={(e) => setForm({ ...form, classroom: e.target.value })}
                >
                  <option value="">— Select classroom —</option>
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Subject */}
              <div>
                <label className="label-base">Subject *</label>
                <select
                  className="input-base mt-1"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                >
                  <option value="">— Select subject —</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              {/* Teacher */}
              <div>
                <label className="label-base">Teacher *</label>
                <select
                  className="input-base mt-1"
                  value={form.teacher}
                  onChange={(e) => setForm({ ...form, teacher: e.target.value })}
                >
                  <option value="">— Select teacher —</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              {/* Room */}
              <div>
                <label className="label-base">Room (optional)</label>
                <select
                  className="input-base mt-1"
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                >
                  <option value="">— No room assigned —</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} {r.room_type ? `(${r.room_type})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSaveEntry}
                disabled={saving}
                className="btn-primary py-2 px-4 text-sm flex-1"
              >
                {saving ? 'Saving...' : 'Save Entry'}
              </button>
              <button onClick={closeModal} className="btn-secondary py-2 px-4 text-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

// ============================================================
// Sub-component: per-classroom subject configuration panel
// ============================================================
function SubjectConfigPanel({
  classroomId,
  classroomName,
  configId,
  subjects,
  teachers,
}: {
  classroomId: number;
  classroomName: string;
  configId: number | null;
  subjects: Subject[];
  teachers: Teacher[];
}) {
  const [rows, setRows] = useState<SubjectConfigRow[]>([]);
  const [rowsLoading, setRowsLoading] = useState(true);
  const [savingRowId, setSavingRowId] = useState<number | string | null>(null);

  useEffect(() => {
    if (!configId) {
      setRowsLoading(false);
      return;
    }
    setRowsLoading(true);
    fetch(
      `http://localhost:8000/api/timetable/subject-configs/?config_id=${configId}&classroom_id=${classroomId}`,
      { credentials: 'include' }
    )
      .then((r) => r.json())
      .then((data) => {
        setRows(
          data.map((d: any) => ({
            id: d.id,
            classroom: d.classroom,
            subject: d.subject,
            teacher: d.teacher,
            lessons_per_week: d.lessons_per_week,
            is_fixed: d.is_fixed,
            fixed_day: d.fixed_day || '',
            fixed_start_time: d.fixed_start_time ? d.fixed_start_time.slice(0, 5) : '',
            fixed_scope: d.fixed_scope,
          }))
        );
      })
      .catch(() => toast.error('Failed to load subject configs'))
      .finally(() => setRowsLoading(false));
  }, [configId, classroomId]);

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        classroom: classroomId,
        subject: '',
        teacher: '',
        lessons_per_week: 4,
        is_fixed: false,
        fixed_day: '',
        fixed_start_time: '',
        fixed_scope: 'classroom',
      },
    ]);
  };

  const updateRow = <K extends keyof SubjectConfigRow>(idx: number, field: K, value: SubjectConfigRow[K]) => {
    setRows((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const updated = { ...row, [field]: value };
        if (field === 'is_fixed' && !value) {
          updated.fixed_day = '';
          updated.fixed_start_time = '';
        }
        return updated;
      })
    );
  };

  const saveRow = async (idx: number) => {
    const row = rows[idx];
    if (!row.subject || !row.teacher) {
      toast.error('Subject and teacher are required');
      return;
    }
    if (!configId) {
      toast.error('Please save Step 1 settings first');
      return;
    }

    setSavingRowId(row.id || idx);
    try {
      const payload = {
        config: configId,
        classroom: classroomId,
        subject: row.subject,
        teacher: row.teacher,
        lessons_per_week: row.lessons_per_week,
        is_fixed: row.is_fixed,
        fixed_day: row.is_fixed ? row.fixed_day : null,
        fixed_start_time: row.is_fixed ? row.fixed_start_time : null,
        fixed_scope: row.fixed_scope,
      };

      const url = row.id
        ? `http://localhost:8000/api/timetable/subject-configs/${row.id}/`
        : 'http://localhost:8000/api/timetable/subject-configs/';
      const method = row.id ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': getCookie('csrftoken'),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(JSON.stringify(err));
        return;
      }

      const saved = await res.json();
      setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, id: saved.id } : r)));
      toast.success('Subject configuration saved');
    } catch {
      toast.error('Failed to save subject configuration');
    } finally {
      setSavingRowId(null);
    }
  };

  const deleteRow = async (idx: number) => {
    const row = rows[idx];
    if (row.id) {
      try {
        await fetch(`http://localhost:8000/api/timetable/subject-configs/${row.id}/`, {
          method: 'DELETE',
          credentials: 'include',
          headers: { 'X-CSRFToken': getCookie('csrftoken') },
        });
      } catch {
        toast.error('Failed to delete row');
        return;
      }
    }
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  // Get teachers who teach the selected subject
  const getTeachersForSubject = (subjectId: number | '') => {
    if (!subjectId) return teachers;
    return teachers.filter((t) => t.subjects.some((s) => s.id === subjectId));
  };

  return (
    <div className="section-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-600 text-foreground">{classroomName} — Subjects</h3>
        <button onClick={addRow} className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1.5">
          <Plus size={14} /> Add Subject
        </button>
      </div>

      {rowsLoading ? (
        <p className="text-sm text-muted-foreground py-4">Loading...</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4">
          No subjects configured for this classroom yet. Click "Add Subject" to start.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="bg-muted/40 border-b border-border">
                <th className="table-header-cell text-left">Subject</th>
                <th className="table-header-cell text-left">Teacher</th>
                <th className="table-header-cell text-left w-28">Lessons/Wk</th>
                <th className="table-header-cell text-center w-20">Fixed</th>
                <th className="table-header-cell text-left w-32">Day</th>
                <th className="table-header-cell text-left w-28">Time</th>
                <th className="table-header-cell text-left w-32">Scope</th>
                <th className="table-header-cell text-center w-20">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={row.id || `new-${idx}`} className="border-b border-border last:border-0">
                  <td className="table-cell">
                    <select
                      className="input-base text-sm py-1.5"
                      value={row.subject}
                      onChange={(e) => updateRow(idx, 'subject', Number(e.target.value) || '')}
                    >
                      <option value="">— Subject —</option>
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="table-cell">
                    <select
                      className="input-base text-sm py-1.5"
                      value={row.teacher}
                      disabled={!row.subject}
                      onChange={(e) => updateRow(idx, 'teacher', Number(e.target.value) || '')}
                    >
                      <option value="">— Teacher —</option>
                      {getTeachersForSubject(row.subject).map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="table-cell">
                    <input
                      type="number"
                      min={1}
                      max={15}
                      className="input-base text-sm py-1.5 w-20"
                      value={row.lessons_per_week}
                      onChange={(e) => updateRow(idx, 'lessons_per_week', Number(e.target.value))}
                    />
                  </td>
                  <td className="table-cell text-center">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded"
                      checked={row.is_fixed}
                      onChange={(e) => updateRow(idx, 'is_fixed', e.target.checked)}
                    />
                  </td>
                  <td className="table-cell">
                    <select
                      className="input-base text-sm py-1.5 disabled:opacity-40"
                      value={row.fixed_day}
                      disabled={!row.is_fixed}
                      onChange={(e) => updateRow(idx, 'fixed_day', e.target.value)}
                    >
                      <option value="">— Day —</option>
                      {DAYS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </td>
                  <td className="table-cell">
                    <input
                      type="time"
                      className="input-base text-sm py-1.5 disabled:opacity-40"
                      value={row.fixed_start_time}
                      disabled={!row.is_fixed}
                      onChange={(e) => updateRow(idx, 'fixed_start_time', e.target.value)}
                    />
                  </td>
                  <td className="table-cell">
                    <select
                      className="input-base text-sm py-1.5 disabled:opacity-40"
                      value={row.fixed_scope}
                      disabled={!row.is_fixed}
                      onChange={(e) => updateRow(idx, 'fixed_scope', e.target.value as 'classroom' | 'school')}
                    >
                      <option value="classroom">This classroom</option>
                      <option value="school">School-wide</option>
                    </select>
                  </td>
                  <td className="table-cell text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => saveRow(idx)}
                        disabled={savingRowId === (row.id || idx)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-green-600 hover:bg-green-50 transition-colors"
                        title="Save"
                      >
                        <CheckCircle2 size={14} />
                      </button>
                      <button
                        onClick={() => deleteRow(idx)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Delete"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-[11px] text-muted-foreground">
        Tip: school-wide fixed slots apply the same day/time across every classroom that has this exact subject fixed the same way (e.g. Assembly, PE).
      </p>
    </div>
  );
}
