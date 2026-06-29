import React from 'react';
import { BookOpen, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import Badge from '@/components/ui/Badge';

interface SetupPageHeaderProps {
  classroomName: string;
  academicYear: string;
  totalLessons: number;
  unassignedSubjects: number;
  conflictCount: number;
  saveSuccess: boolean;
}

export default function SetupPageHeader({
  classroomName,
  academicYear,
  totalLessons,
  unassignedSubjects,
  conflictCount,
  saveSuccess,
}: SetupPageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0 border border-blue-200">
          <BookOpen size={22} className="text-primary" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-700 text-foreground tracking-tight">
              {classroomName}
            </h1>
            {saveSuccess ? (
              <Badge variant="active">
                <CheckCircle2 size={11} />
                Saved
              </Badge>
            ) : (
              <Badge variant="draft">Draft</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Timetable Setup · Academic Year {academicYear}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border">
          <Clock size={14} className="text-muted-foreground" />
          <span className="text-xs font-500 text-muted-foreground">
            {totalLessons} lessons/week
          </span>
        </div>
        {unassignedSubjects > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200">
            <AlertTriangle size={14} className="text-amber-600" />
            <span className="text-xs font-600 text-amber-700">
              {unassignedSubjects} unassigned
            </span>
          </div>
        )}
        {conflictCount > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200">
            <AlertTriangle size={14} className="text-red-600" />
            <span className="text-xs font-600 text-red-700">
              {conflictCount} conflict{conflictCount > 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}