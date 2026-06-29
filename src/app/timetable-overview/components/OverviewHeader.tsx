'use client';
import React from 'react';
import Link from 'next/link';
import { LayoutGrid, Printer, Download, Settings, Users, GraduationCap } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { ViewMode } from './TimetableOverviewContent';
import { ClassroomMeta, TeacherMeta } from './mockTimetableData';

interface OverviewHeaderProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  classroom?: ClassroomMeta;
  teacher?: TeacherMeta;
}

const statusVariant: Record<string, 'active' | 'draft' | 'conflict'> = {
  generated: 'active',
  draft: 'draft',
  conflict: 'conflict',
};

const statusLabel: Record<string, string> = {
  generated: 'Generated',
  draft: 'Draft',
  conflict: 'Conflicts Detected',
};

export default function OverviewHeader({
  viewMode,
  onViewModeChange,
  classroom,
  teacher,
}: OverviewHeaderProps) {
  const handlePrint = () => {
    window.print();
  };

  // Backend integration point: GET /api/timetable/export?format=pdf&classId={id}
  const handleExportPDF = () => {
    alert('PDF export — connect to backend PDF generation endpoint.');
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0 border border-blue-200">
          <LayoutGrid size={22} className="text-primary" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-700 text-foreground tracking-tight">
              Timetable Overview
            </h1>
            {classroom && (
              <Badge variant={statusVariant[classroom.status] || 'neutral'}>
                {statusLabel[classroom.status] || classroom.status}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            {viewMode === 'class'
              ? classroom
                ? `${classroom.name} · ${classroom.year}`
                : 'Select a classroom to view'
              : teacher
              ? `${teacher.name} — ${teacher.subjects.join(', ')}`
              : 'Select a teacher to view'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap no-print">
        {/* View mode toggle */}
        <div className="flex items-center rounded-lg border border-border bg-card overflow-hidden">
          <button
            onClick={() => onViewModeChange('class')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-500 transition-colors ${
              viewMode === 'class' ?'bg-secondary text-primary' :'text-muted-foreground hover:bg-muted'
            }`}
          >
            <Users size={13} />
            Class View
          </button>
          <button
            onClick={() => onViewModeChange('teacher')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-500 transition-colors ${
              viewMode === 'teacher' ?'bg-secondary text-primary' :'text-muted-foreground hover:bg-muted'
            }`}
          >
            <GraduationCap size={13} />
            Teacher View
          </button>
        </div>

        <Link
          href="/"
          className="btn-secondary py-1.5 px-3 text-xs"
        >
          <Settings size={13} />
          Edit Setup
        </Link>

        <button
          onClick={handlePrint}
          className="btn-secondary py-1.5 px-3 text-xs"
        >
          <Printer size={13} />
          Print
        </button>

        <button
          onClick={handleExportPDF}
          className="btn-primary py-1.5 px-3 text-xs"
        >
          <Download size={13} />
          Export PDF
        </button>
      </div>
    </div>
  );
}