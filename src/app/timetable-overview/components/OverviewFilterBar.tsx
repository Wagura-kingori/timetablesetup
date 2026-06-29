'use client';
import React from 'react';
import { Filter } from 'lucide-react';
import { ViewMode } from './TimetableOverviewContent';
import { ClassroomMeta, TeacherMeta } from './mockTimetableData';
import Badge from '@/components/ui/Badge';

interface OverviewFilterBarProps {
  viewMode: ViewMode;
  classrooms: ClassroomMeta[];
  teachers: TeacherMeta[];
  selectedClass: string;
  selectedTeacher: string;
  onFilterChange: (classId: string, teacherId: string) => void;
}

const statusVariant: Record<string, 'active' | 'draft' | 'conflict'> = {
  generated: 'active',
  draft: 'draft',
  conflict: 'conflict',
};

export default function OverviewFilterBar({
  viewMode,
  classrooms,
  teachers,
  selectedClass,
  selectedTeacher,
  onFilterChange,
}: OverviewFilterBarProps) {
  return (
    <div className="section-card p-4">
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2 text-xs font-500 text-muted-foreground">
          <Filter size={13} />
          <span>Filter</span>
        </div>

        {viewMode === 'class' ? (
          <div className="flex items-center gap-2 flex-wrap">
            <label htmlFor="class-filter" className="text-xs font-500 text-muted-foreground sr-only">
              Select Class
            </label>
            <select
              id="class-filter"
              value={selectedClass}
              onChange={(e) => onFilterChange(e.target.value, selectedTeacher)}
              className="input-base text-sm py-1.5 w-auto min-w-[220px]"
            >
              {classrooms.map((c) => (
                <option key={`cls-opt-${c.id}`} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {classrooms.map((c) => (
              <button
                key={`cls-chip-${c.id}`}
                onClick={() => onFilterChange(c.id, selectedTeacher)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-500 border transition-colors ${
                  selectedClass === c.id
                    ? 'bg-secondary border-primary/30 text-primary' :'bg-card border-border text-muted-foreground hover:bg-muted'
                }`}
              >
                {c.name.split('—')[0].trim()}
                <Badge variant={statusVariant[c.status] || 'neutral'} className="text-[10px] px-1 py-0">
                  {c.status === 'generated' ? '✓' : c.status === 'conflict' ? '!' : '~'}
                </Badge>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 flex-wrap">
            <label htmlFor="teacher-filter" className="text-xs font-500 text-muted-foreground sr-only">
              Select Teacher
            </label>
            <select
              id="teacher-filter"
              value={selectedTeacher}
              onChange={(e) => onFilterChange(selectedClass, e.target.value)}
              className="input-base text-sm py-1.5 w-auto min-w-[220px]"
            >
              {teachers.map((t) => (
                <option key={`teach-opt-${t.id}`} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            {teachers.map((t) => (
              <button
                key={`teach-chip-${t.id}`}
                onClick={() => onFilterChange(selectedClass, t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-500 border transition-colors ${
                  selectedTeacher === t.id
                    ? 'bg-secondary border-primary/30 text-primary' :'bg-card border-border text-muted-foreground hover:bg-muted'
                }`}
              >
                {t.name.split(' ').slice(1).join(' ')}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}