'use client';
import React, { useState } from 'react';
import { Coffee, Plus, Trash2, GripVertical } from 'lucide-react';
import { BreakRow } from './TimetableSetupContent';

interface BreakConfigTableProps {
  breaks: BreakRow[];
  onChange: (breaks: BreakRow[]) => void;
}

let breakCounter = 100;

function newBreakId() {
  breakCounter += 1;
  return `brk-${breakCounter}`;
}

export default function BreakConfigTable({
  breaks,
  onChange,
}: BreakConfigTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const addBreak = () => {
    const newRow: BreakRow = {
      id: newBreakId(),
      name: '',
      startTime: '10:30',
      endTime: '10:50',
    };
    onChange([...breaks, newRow]);
  };

  const updateBreak = (id: string, field: keyof BreakRow, value: string) => {
    onChange(
      breaks.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    );
  };

  const deleteBreak = (id: string) => {
    setDeletingId(id);
    setTimeout(() => {
      onChange(breaks.filter((b) => b.id !== id));
      setDeletingId(null);
    }, 200);
  };

  const calcDuration = (start: string, end: string): string => {
    if (!start || !end) return '—';
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const diff = eh * 60 + em - (sh * 60 + sm);
    if (diff <= 0) return 'Invalid';
    return `${diff} min`;
  };

  return (
    <div className="section-card">
      <div className="section-header">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center">
            <Coffee size={15} className="text-amber-600" />
          </div>
          <div>
            <h2 className="text-base font-600 text-foreground">
              Break Configuration
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {breaks.length} break{breaks.length !== 1 ? 's' : ''} configured
          </span>
          <button
            onClick={addBreak}
            className="btn-primary py-1.5 px-3 text-xs"
          >
            <Plus size={14} />
            Add Break
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        {breaks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <Coffee size={32} className="text-muted-foreground mb-3 opacity-50" />
            <p className="text-sm font-600 text-foreground mb-1">
              No breaks configured yet
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              Add break periods to separate teaching blocks in the daily schedule.
            </p>
            <button onClick={addBreak} className="btn-primary py-1.5 px-3 text-xs">
              <Plus size={14} />
              Add First Break
            </button>
          </div>
        ) : (
          <table className="w-full min-w-[560px]">
            <thead>
              <tr className="bg-muted/40 border-b border-border">
                <th className="table-header-cell w-8"></th>
                <th className="table-header-cell">Break Name</th>
                <th className="table-header-cell">Start Time</th>
                <th className="table-header-cell">End Time</th>
                <th className="table-header-cell">Duration</th>
                <th className="table-header-cell w-16 text-center">Remove</th>
              </tr>
            </thead>
            <tbody>
              {breaks.map((brk, idx) => (
                <tr
                  key={brk.id}
                  className={`border-b border-border last:border-0 transition-all duration-200
                    ${deletingId === brk.id ? 'opacity-0' : 'opacity-100'}
                    ${idx % 2 === 0 ? 'bg-card' : 'bg-muted/20'}
                    hover:bg-secondary/30
                  `}
                >
                  <td className="table-cell w-8">
                    <GripVertical
                      size={14}
                      className="text-muted-foreground cursor-grab"
                    />
                  </td>
                  <td className="table-cell">
                    <input
                      type="text"
                      value={brk.name}
                      onChange={(e) =>
                        updateBreak(brk.id, 'name', e.target.value)
                      }
                      placeholder="e.g. Morning Break"
                      className="input-base text-sm py-1.5"
                      aria-label={`Break ${idx + 1} name`}
                    />
                  </td>
                  <td className="table-cell">
                    <input
                      type="time"
                      value={brk.startTime}
                      onChange={(e) =>
                        updateBreak(brk.id, 'startTime', e.target.value)
                      }
                      className="input-base text-sm py-1.5 w-32 font-tabular"
                      aria-label={`Break ${idx + 1} start time`}
                    />
                  </td>
                  <td className="table-cell">
                    <input
                      type="time"
                      value={brk.endTime}
                      onChange={(e) =>
                        updateBreak(brk.id, 'endTime', e.target.value)
                      }
                      className="input-base text-sm py-1.5 w-32 font-tabular"
                      aria-label={`Break ${idx + 1} end time`}
                    />
                  </td>
                  <td className="table-cell">
                    <span
                      className={`text-sm font-tabular font-600 ${
                        calcDuration(brk.startTime, brk.endTime) === 'Invalid' ?'text-red-600' :'text-muted-foreground'
                      }`}
                    >
                      {calcDuration(brk.startTime, brk.endTime)}
                    </span>
                  </td>
                  <td className="table-cell text-center">
                    <button
                      onClick={() => deleteBreak(brk.id)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors mx-auto"
                      aria-label={`Delete break ${brk.name || idx + 1}`}
                      title="Remove this break period"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}