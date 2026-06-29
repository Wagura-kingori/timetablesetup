'use client';
import React from 'react';
import Link from 'next/link';
import { Save, Zap, Loader2, AlertTriangle, Eye } from 'lucide-react';

interface SetupActionBarProps {
  onSave: () => void;
  onGenerate: () => void;
  isSaving: boolean;
  isGenerating: boolean;
  hasConflicts: boolean;
}

export default function SetupActionBar({
  onSave,
  onGenerate,
  isSaving,
  isGenerating,
  hasConflicts,
}: SetupActionBarProps) {
  return (
    <div className="sticky bottom-0 z-20 bg-card/95 backdrop-blur-sm border-t border-border -mx-6 lg:-mx-8 xl:-mx-10 px-6 lg:px-8 xl:px-10 py-4 shadow-card-md">
      <div className="max-w-screen-2xl mx-auto flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          {hasConflicts && (
            <div className="flex items-center gap-1.5 text-xs text-red-600">
              <AlertTriangle size={13} />
              <span className="font-500">
                Resolve conflicts before generating
              </span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/timetable-overview"
            className="btn-secondary py-2 px-4 text-sm"
          >
            <Eye size={15} />
            Preview Overview
          </Link>
          <button
            onClick={onSave}
            disabled={isSaving || isGenerating}
            className="btn-secondary py-2 px-4 text-sm min-w-[140px] justify-center"
          >
            {isSaving ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save size={15} />
                Save Setup
              </>
            )}
          </button>
          <button
            onClick={onGenerate}
            disabled={isSaving || isGenerating || hasConflicts}
            className="btn-primary py-2 px-5 text-sm min-w-[180px] justify-center"
          >
            {isGenerating ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Zap size={15} />
                Generate Timetable
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}