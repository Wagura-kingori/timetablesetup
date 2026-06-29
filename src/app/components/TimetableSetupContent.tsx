'use client';
import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { AlertTriangle, CheckCircle2, Zap } from 'lucide-react';
import SetupPageHeader from './SetupPageHeader';
import GeneralSettingsForm from './GeneralSettingsForm';
import BreakConfigTable from './BreakConfigTable';
import SubjectConfigTable from './SubjectConfigTable';
import ConflictBanner from './ConflictBanner';
import SetupActionBar from './SetupActionBar';
import { useCurrentUser } from '@/hooks/useCurrentUser';

export interface BreakRow {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
}

export interface SubjectRow {
  id: string;
  subjectName: string;
  teacherId: string;
  lessonsPerWeek: number;
  isFixed: boolean;
  fixedDay: string;
  fixedStartTime: string;
}

const initialBreaks: BreakRow[] = [
  { id: 'brk-001', name: 'Morning Break', startTime: '10:30', endTime: '10:50' },
  { id: 'brk-002', name: 'Lunch Break', startTime: '13:00', endTime: '13:45' },
];

const initialSubjects: SubjectRow[] = [];

export default function TimetableSetupContent() {
  const { user, loading } = useCurrentUser();

  const [generalSettings, setGeneralSettings] = useState({
    classroomName: '',
    academicYear: '2025-2026',
    daysPerWeek: '5',
    periodsPerDay: '8',
    periodDuration: '45',
    schoolStartTime: '08:00',
    classTeacher: '',
  });

  const [breaks, setBreaks] = useState<BreakRow[]>(initialBreaks);
  const [subjects, setSubjects] = useState<SubjectRow[]>(initialSubjects);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [conflicts, setConflicts] = useState<string[]>([]);

  // Once user loads, pre-fill classroom name and teacher from Django
  useEffect(() => {
    if (!user) return;
    if (user.authenticated && user.classroom) {
      setGeneralSettings((prev) => ({
        ...prev,
        classroomName: user.classroom!.name,
        classTeacher: user.name || '',
      }));
    }
  }, [user]);

  // --- Loading state ---
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    );
  }

  // --- Not logged in ---
  if (!user || !user.authenticated) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto">
            <AlertTriangle size={24} className="text-red-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">You are not logged in</h2>
          <p className="text-sm text-gray-500">
            Please log in to your school account to access the timetable setup.
          </p>
          
<a href="http://localhost:8000/login/"
            className="block w-full py-2.5 px-4 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Go to Login
          </a>
        </div>
      </div>
    );
  }

  // --- Logged in but no classroom assigned ---
  if (user.authenticated && !user.classroom) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto">
            <AlertTriangle size={24} className="text-amber-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Access Denied</h2>
          <p className="text-sm text-gray-500">
            You are not assigned as a class teacher to any classroom. You have no rights to access this page.
          </p>
        </div>
      </div>
    );
  }

  // --- Conflict detection ---
  const detectConflicts = (subs: SubjectRow[]): string[] => {
    const fixedSlots = subs.filter((s) => s.isFixed && s.fixedDay && s.fixedStartTime);
    const seen = new Map<string, string>();
    const found: string[] = [];
    fixedSlots.forEach((s) => {
      const key = `${s.fixedDay}-${s.fixedStartTime}`;
      if (seen.has(key)) {
        found.push(
          `Time conflict: ${seen.get(key)} and ${s.subjectName} both fixed on ${s.fixedDay} at ${s.fixedStartTime}`
        );
      } else {
        seen.set(key, s.subjectName);
      }
    });
    return found;
  };

  const handleSubjectsChange = (updated: SubjectRow[]) => {
    setSubjects(updated);
    setConflicts(detectConflicts(updated));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    await new Promise((r) => setTimeout(r, 1200));
    setIsSaving(false);
    setSaveSuccess(true);
    toast.success('Timetable setup saved successfully.', {
      description: `${subjects.length} subjects and ${breaks.length} breaks configured.`,
      icon: <CheckCircle2 size={16} />,
    });
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleGenerate = async () => {
    if (conflicts.length > 0) {
      toast.error('Cannot generate — resolve conflicts first.', {
        description: conflicts[0],
        icon: <AlertTriangle size={16} />,
      });
      return;
    }
    setIsGenerating(true);
    await new Promise((r) => setTimeout(r, 2000));
    setIsGenerating(false);
    toast.success('Timetable generated successfully!', {
      description: 'View the result in Timetable Overview.',
      icon: <Zap size={16} />,
      action: {
        label: 'View Now',
        onClick: () => { window.location.href = '/timetable-overview'; },
      },
    });
  };

  const totalLessons = subjects.reduce((sum, s) => sum + s.lessonsPerWeek, 0);
  const unassignedSubjects = subjects.filter((s) => !s.teacherId).length;

  return (
    <div className="space-y-6 fade-in">
      <SetupPageHeader
        classroomName={generalSettings.classroomName}
        academicYear={generalSettings.academicYear}
        totalLessons={totalLessons}
        unassignedSubjects={unassignedSubjects}
        conflictCount={conflicts.length}
        saveSuccess={saveSuccess}
      />

      {conflicts.length > 0 && <ConflictBanner conflicts={conflicts} />}

      <GeneralSettingsForm
        values={generalSettings}
        onChange={setGeneralSettings}
        isClassTeacher={!!user.classroom}
        classTeacherName={user.name || ''}
      />

      <BreakConfigTable breaks={breaks} onChange={setBreaks} />

      <SubjectConfigTable subjects={subjects} onChange={handleSubjectsChange} />

      <SetupActionBar
        onSave={handleSave}
        onGenerate={handleGenerate}
        isSaving={isSaving}
        isGenerating={isGenerating}
        hasConflicts={conflicts.length > 0}
      />
    </div>
  );
}