'use client';
import React from 'react';
import { Lock, AlertTriangle } from 'lucide-react';
import { TimetableSlot } from './mockTimetableData';
import { TimetableGridSkeleton } from '@/components/ui/LoadingSkeleton';
import { ViewMode } from './TimetableOverviewContent';

interface TimetableGridProps {
  data: TimetableSlot[];
  isLoading: boolean;
  viewMode: ViewMode;
}

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const dayShort: Record<string, string> = {
  Monday: 'Mon',
  Tuesday: 'Tue',
  Wednesday: 'Wed',
  Thursday: 'Thu',
  Friday: 'Fri',
};

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
  math: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-l-indigo-400' },
  english: { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-l-cyan-400' },
  science: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-l-green-400' },
  history: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-l-amber-400' },
  geo: { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-l-violet-400' },
  pe: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-l-red-400' },
  art: { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-l-pink-400' },
  music: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-l-teal-400' },
  default: { bg: 'bg-muted', text: 'text-muted-foreground', border: 'border-l-border' },
};

export default function TimetableGrid({
  data,
  isLoading,
  viewMode,
}: TimetableGridProps) {
  if (isLoading) {
    return (
      <div className="section-card p-5">
        <TimetableGridSkeleton />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="section-card flex flex-col items-center justify-center py-16 text-center px-6">
        <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center mb-4">
          <AlertTriangle size={24} className="text-muted-foreground" />
        </div>
        <p className="text-sm font-600 text-foreground mb-1">
          No timetable generated yet
        </p>
        <p className="text-xs text-muted-foreground">
          Complete the timetable setup and click Generate Timetable to see the weekly schedule here.
        </p>
      </div>
    );
  }

  return (
    <div className="section-card overflow-hidden print-area">
      {/* Header row */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="bg-muted/40 border-b border-border">
              <th className="table-header-cell w-28 text-left">
                <span className="text-xs font-600 text-muted-foreground">Time</span>
              </th>
              {days.map((day) => (
                <th key={`day-head-${day}`} className="table-header-cell text-center">
                  <span className="hidden sm:inline">{day}</span>
                  <span className="sm:hidden">{dayShort[day]}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((slot, slotIdx) => {
              if (slot.isBreak) {
                return (
                  <tr
                    key={slot.slotId}
                    className="border-b border-border"
                  >
                    <td className="px-3 py-2 text-xs text-muted-foreground font-500 font-tabular">
                      <div className="text-[11px] font-600 text-amber-600">
                        {slot.startTime}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {slot.endTime}
                      </div>
                    </td>
                    <td
                      colSpan={5}
                      className="px-4 py-2 timetable-break-row border-l border-border"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-600 text-muted-foreground">
                          ☕ {slot.breakName || 'Break'}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {slot.startTime} – {slot.endTime}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              }

              return (
                <tr
                  key={slot.slotId}
                  className={`border-b border-border last:border-0 group ${
                    slotIdx % 2 === 0 ? '' : 'bg-muted/10'
                  }`}
                >
                  {/* Time column */}
                  <td className="px-3 py-1.5 align-top border-r border-border">
                    <div className="text-[11px] font-600 text-foreground">
                      {slot.label}
                    </div>
                    <div className="text-[10px] text-muted-foreground font-tabular">
                      {slot.startTime}
                    </div>
                    <div className="text-[10px] text-muted-foreground font-tabular">
                      {slot.endTime}
                    </div>
                  </td>

                  {/* Day cells */}
                  {days.map((day) => {
                    const cell = slot.cells[day];
                    const colors = cell
                      ? colorMap[cell.colorKey] || colorMap.default
                      : colorMap.default;

                    if (!cell) {
                      return (
                        <td
                          key={`cell-${slot.slotId}-${day}`}
                          className="px-2 py-1.5 border-r border-border last:border-0"
                        >
                          <div className="h-12 rounded-md bg-muted/30 flex items-center justify-center">
                            <span className="text-[10px] text-muted-foreground opacity-40">—</span>
                          </div>
                        </td>
                      );
                    }

                    return (
                      <td
                        key={`cell-${slot.slotId}-${day}`}
                        className="px-2 py-1.5 border-r border-border last:border-0"
                      >
                        <div
                          className={`relative h-full min-h-[52px] rounded-md px-2.5 py-2 border-l-2 cell-hover
                            ${colors.bg} ${colors.border}
                            ${cell.isConflict ? 'ring-1 ring-red-400 bg-red-50' : ''}
                            hover:shadow-sm hover:brightness-95 transition-all
                          `}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <p className={`text-[11px] font-700 leading-tight ${colors.text} truncate`}>
                              {cell.subjectName}
                            </p>
                            <div className="flex items-center gap-0.5 flex-shrink-0">
                              {cell.isFixed && (
                                <Lock size={9} className={`${colors.text} opacity-70`} />
                              )}
                              {cell.isConflict && (
                                <AlertTriangle size={9} className="text-red-600" />
                              )}
                            </div>
                          </div>
                          {viewMode === 'class' && (
                            <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                              {cell.teacherName.split(' ').slice(0, 2).join(' ')}
                            </p>
                          )}
                          <p className="text-[10px] text-muted-foreground truncate">
                            {cell.room}
                          </p>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}