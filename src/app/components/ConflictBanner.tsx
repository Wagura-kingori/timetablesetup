import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConflictBannerProps {
  conflicts: string[];
}

export default function ConflictBanner({ conflicts }: ConflictBannerProps) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 fade-in">
      <div className="flex items-start gap-3">
        <AlertTriangle
          size={18}
          className="text-red-600 flex-shrink-0 mt-0.5"
        />
        <div className="flex-1">
          <p className="text-sm font-600 text-red-700">
            {conflicts.length} scheduling conflict{conflicts.length > 1 ? 's' : ''} detected
          </p>
          <ul className="mt-1.5 space-y-1">
            {conflicts.map((c, i) => (
              <li
                key={`conflict-${i + 1}`}
                className="text-xs text-red-600"
              >
                · {c}
              </li>
            ))}
          </ul>
          <p className="text-xs text-red-500 mt-2">
            Resolve all conflicts before generating the timetable.
          </p>
        </div>
      </div>
    </div>
  );
}