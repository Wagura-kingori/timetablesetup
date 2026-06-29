import React from 'react';
import { TimetableSlot } from './mockTimetableData';

interface SubjectLegendProps {
  data: TimetableSlot[];
}

const colorDotMap: Record<string, string> = {
  math: 'bg-indigo-400',
  english: 'bg-cyan-400',
  science: 'bg-green-400',
  history: 'bg-amber-400',
  geo: 'bg-violet-400',
  pe: 'bg-red-400',
  art: 'bg-pink-400',
  music: 'bg-teal-400',
  default: 'bg-slate-400',
};

export default function SubjectLegend({ data }: SubjectLegendProps) {
  const subjectMap = new Map<string, { colorKey: string; count: number; teacher: string }>();

  data.forEach((slot) => {
    if (slot.isBreak) return;
    Object.values(slot.cells).forEach((cell) => {
      if (!cell) return;
      const existing = subjectMap.get(cell.subjectName);
      if (existing) {
        existing.count += 1;
      } else {
        subjectMap.set(cell.subjectName, {
          colorKey: cell.colorKey,
          count: 1,
          teacher: cell.teacherName,
        });
      }
    });
  });

  const subjects = Array.from(subjectMap.entries());

  return (
    <div className="section-card h-full">
      <div className="section-header">
        <h3 className="text-sm font-600 text-foreground">Subject Legend</h3>
        <span className="text-xs text-muted-foreground">{subjects.length} subjects</span>
      </div>
      <div className="p-4 space-y-2">
        {subjects.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            No subjects to display.
          </p>
        ) : (
          subjects.map(([name, meta]) => (
            <div
              key={`legend-${name}`}
              className="flex items-start gap-2.5 py-2 px-2 rounded-lg hover:bg-muted/40 transition-colors"
            >
              <div
                className={`w-2.5 h-2.5 rounded-sm flex-shrink-0 mt-0.5 ${
                  colorDotMap[meta.colorKey] || colorDotMap.default
                }`}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-600 text-foreground truncate">{name}</p>
                <p className="text-[10px] text-muted-foreground truncate">
                  {meta.teacher.split(' ').slice(0, 3).join(' ')}
                </p>
              </div>
              <span className="text-[10px] font-600 text-muted-foreground font-tabular flex-shrink-0">
                {meta.count}×
              </span>
            </div>
          ))
        )}

        {/* Break legend */}
        <div className="pt-2 mt-2 border-t border-border">
          <div className="flex items-center gap-2.5 py-1.5 px-2">
            <div className="w-2.5 h-2.5 rounded-sm bg-muted flex-shrink-0" />
            <p className="text-xs text-muted-foreground">Break / Free period</p>
          </div>
        </div>
      </div>

      {/* Stats summary */}
      <div className="px-4 pb-4">
        <div className="rounded-lg bg-muted/40 p-3 space-y-2">
          <p className="text-[10px] font-600 uppercase tracking-wider text-muted-foreground">
            Weekly Summary
          </p>
          {subjects.slice(0, 6).map(([name, meta]) => (
            <div key={`stat-${name}`} className="flex items-center justify-between">
              <span className="text-xs text-foreground truncate max-w-[120px]">{name}</span>
              <div className="flex items-center gap-1">
                <div className="flex gap-0.5">
                  {Array.from({ length: Math.min(meta.count, 6) }).map((_, i) => (
                    <div
                      key={`dot-${name}-${i + 1}`}
                      className={`w-1.5 h-1.5 rounded-full ${
                        colorDotMap[meta.colorKey] || colorDotMap.default
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[10px] font-600 text-muted-foreground font-tabular w-4 text-right">
                  {meta.count}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}