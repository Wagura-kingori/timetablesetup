'use client';
import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Trash2, GripVertical, Lock, Unlock } from 'lucide-react';
import { SubjectRow } from './TimetableSetupContent';
import Toggle from '@/components/ui/Toggle';

interface SubjectConfigTableProps {
  subjects: SubjectRow[];
  onChange: (subjects: SubjectRow[]) => void;
}

interface TeacherOption {
  id: string;
  name: string;
  subjects: string[];
}

interface SubjectOption {
  id: number;
  name: string;
  code: string;
}

const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

let subjectCounter = 100;
function newSubjectId() {
  subjectCounter += 1;
  return `sub-${subjectCounter}`;
}

export default function SubjectConfigTable({
  subjects,
  onChange,
}: SubjectConfigTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [allTeachers, setAllTeachers] = useState<TeacherOption[]>([]);
  const [allSubjects, setAllSubjects] = useState<SubjectOption[]>([]);

  useEffect(() => {
    // Fetch teachers from Django
    fetch('http://localhost:8000/api/teacher-profiles/')
      .then((res) => res.json())
      .then((data) => {
        const mapped: TeacherOption[] = data.map((t: any) => ({
          id: String(t.id),
          name: t.name,
          subjects: t.subjects.map((s: any) => s.name),
        }));
        setAllTeachers(mapped);
      })
      .catch((err) => console.error('Failed to fetch teachers:', err));

    // Fetch subjects from Django
    fetch('http://localhost:8000/api/subjects/')
      .then((res) => res.json())
      .then((data) => {
        setAllSubjects(data);
      })
      .catch((err) => console.error('Failed to fetch subjects:', err));
  }, []);

  const getTeachersForSubject = (subjectName: string) => {
    if (!subjectName) return allTeachers;
    return allTeachers.filter((t) =>
      t.subjects.some((s) =>
        s.toLowerCase().includes(subjectName.toLowerCase())
      )
    );
  };

  const addSubject = () => {
    const newRow: SubjectRow = {
      id: newSubjectId(),
      subjectName: '',
      teacherId: '',
      lessonsPerWeek: 2,
      isFixed: false,
      fixedDay: '',
      fixedStartTime: '',
    };
    onChange([...subjects, newRow]);
  };

  const updateSubject = <K extends keyof SubjectRow>(
    id: string,
    field: K,
    value: SubjectRow[K]
  ) => {
    onChange(
      subjects.map((s) => {
        if (s.id !== id) return s;
        const updated = { ...s, [field]: value };
        if (field === 'subjectName') updated.teacherId = '';
        if (field === 'isFixed' && !value) {
          updated.fixedDay = '';
          updated.fixedStartTime = '';
        }
        return updated;
      })
    );
  };

  const deleteSubject = (id: string) => {
    setDeletingId(id);
    setTimeout(() => {
      onChange(subjects.filter((s) => s.id !== id));
      setDeletingId(null);
    }, 200);
  };

  const totalLessons = subjects.reduce((acc, s) => acc + s.lessonsPerWeek, 0);

  return (
    <div className="section-card">
      <div className="section-header">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center">
            <BookOpen size={15} className="text-primary" />
          </div>
          <div>
            <h2 className="text-base font-600 text-foreground">
              Subject Configuration
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {subjects.length} subjects · {totalLessons} lessons/week
          </span>
          <button onClick={addSubject} className="btn-primary py-1.5 px-3 text-xs">
            <Plus size={14} />
            Add Subject
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        {subjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <BookOpen size={32} className="text-muted-foreground mb-3 opacity-50" />
            <p className="text-sm font-600 text-foreground mb-1">No subjects added yet</p>
            <p className="text-xs text-muted-foreground mb-4">
              Add subjects to define the curriculum taught in this classroom.
            </p>
            <button onClick={addSubject} className="btn-primary py-1.5 px-3 text-xs">
              <Plus size={14} />
              Add First Subject
            </button>
          </div>
        ) : (
          <table className="w-full min-w-[960px]">
            <thead>
              <tr className="bg-muted/40 border-b border-border">
                <th className="table-header-cell w-8"></th>
                <th className="table-header-cell min-w-[180px]">Subject</th>
                <th className="table-header-cell min-w-[200px]">Assigned Teacher</th>
                <th className="table-header-cell w-36">Lessons / Week</th>
                <th className="table-header-cell w-28 text-center">Fixed Slot</th>
                <th className="table-header-cell w-36">Fixed Day</th>
                <th className="table-header-cell w-36">Fixed Start</th>
                <th className="table-header-cell w-16 text-center">Remove</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((sub, idx) => {
                const availableTeachers = getTeachersForSubject(sub.subjectName);
                const hasTeacher = !!sub.teacherId;
                return (
                  <tr
                    key={sub.id}
                    className={`border-b border-border last:border-0 transition-all duration-200
                      ${deletingId === sub.id ? 'opacity-0' : 'opacity-100'}
                      ${idx % 2 === 0 ? 'bg-card' : 'bg-muted/20'}
                      hover:bg-secondary/30
                    `}
                  >
                    <td className="table-cell w-8">
                      <GripVertical size={14} className="text-muted-foreground cursor-grab" />
                    </td>

                    {/* Subject Name */}
                    <td className="table-cell">
                      <select
                        value={sub.subjectName}
                        onChange={(e) => updateSubject(sub.id, 'subjectName', e.target.value)}
                        className={`input-base text-sm py-1.5 ${!sub.subjectName ? 'border-amber-300 bg-amber-50' : ''}`}
                        aria-label={`Subject ${idx + 1} name`}
                      >
                        <option value="">— Select subject —</option>
                        {allSubjects.map((s) => (
                          <option key={`subj-opt-${s.id}`} value={s.name}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Teacher */}
                    <td className="table-cell">
                      <select
                        value={sub.teacherId}
                        onChange={(e) => updateSubject(sub.id, 'teacherId', e.target.value)}
                        disabled={!sub.subjectName}
                        className={`input-base text-sm py-1.5 ${sub.subjectName && !hasTeacher ? 'border-amber-300 bg-amber-50' : ''}`}
                        aria-label={`Teacher for ${sub.subjectName || `subject ${idx + 1}`}`}
                      >
                        <option value="">— Assign teacher —</option>
                        {availableTeachers.map((t) => (
                          <option key={`teach-${sub.id}-${t.id}`} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                      {sub.subjectName && !hasTeacher && (
                        <p className="text-[10px] text-amber-600 mt-0.5">Teacher required</p>
                      )}
                    </td>

                    {/* Lessons per week */}
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateSubject(sub.id, 'lessonsPerWeek', Math.max(1, sub.lessonsPerWeek - 1))}
                          className="w-6 h-6 rounded-md border border-border flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors text-sm font-600 flex-shrink-0"
                        >−</button>
                        <span className="text-sm font-600 font-tabular w-6 text-center text-foreground">
                          {sub.lessonsPerWeek}
                        </span>
                        <button
                          onClick={() => updateSubject(sub.id, 'lessonsPerWeek', Math.min(10, sub.lessonsPerWeek + 1))}
                          className="w-6 h-6 rounded-md border border-border flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors text-sm font-600 flex-shrink-0"
                        >+</button>
                      </div>
                    </td>

                    {/* Fixed toggle */}
                    <td className="table-cell text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {sub.isFixed ? (
                          <Lock size={12} className="text-primary" />
                        ) : (
                          <Unlock size={12} className="text-muted-foreground" />
                        )}
                        <Toggle
                          checked={sub.isFixed}
                          onChange={(v) => updateSubject(sub.id, 'isFixed', v)}
                          id={`fixed-${sub.id}`}
                        />
                      </div>
                    </td>

                    {/* Fixed Day */}
                    <td className="table-cell">
                      <select
                        value={sub.fixedDay}
                        onChange={(e) => updateSubject(sub.id, 'fixedDay', e.target.value)}
                        disabled={!sub.isFixed}
                        className="input-base text-sm py-1.5 disabled:opacity-40"
                      >
                        <option value="">— Any day —</option>
                        {weekDays.map((d) => (
                          <option key={`day-${sub.id}-${d}`} value={d}>{d}</option>
                        ))}
                      </select>
                    </td>

                    {/* Fixed Start Time */}
                    <td className="table-cell">
                      <input
                        type="time"
                        value={sub.fixedStartTime}
                        onChange={(e) => updateSubject(sub.id, 'fixedStartTime', e.target.value)}
                        disabled={!sub.isFixed}
                        className="input-base text-sm py-1.5 w-32 font-tabular disabled:opacity-40"
                      />
                    </td>

                    {/* Delete */}
                    <td className="table-cell text-center">
                      <button
                        onClick={() => deleteSubject(sub.id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors mx-auto"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-muted/30 border-t border-border">
                <td colSpan={3} className="px-4 py-2.5 text-xs font-600 text-muted-foreground">
                  Total across {subjects.length} subjects
                </td>
                <td className="px-4 py-2.5">
                  <span className="text-sm font-700 text-foreground font-tabular">
                    {subjects.reduce((a, s) => a + s.lessonsPerWeek, 0)}
                  </span>
                  <span className="text-xs text-muted-foreground ml-1">lessons/week</span>
                </td>
                <td colSpan={4} className="px-4 py-2.5 text-xs text-muted-foreground">
                  {subjects.filter((s) => s.isFixed).length} fixed slot
                  {subjects.filter((s) => s.isFixed).length !== 1 ? 's' : ''}
                </td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
}