import React from 'react';
import AppLogo from '@/components/ui/AppLogo';
import { CalendarDays, LayoutGrid, CheckCircle2 } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


const features = [
  { key: 'feat-1', icon: CalendarDays, text: 'Configure classroom schedules with drag-and-drop breaks and subjects' },
  { key: 'feat-2', icon: LayoutGrid, text: 'Visual timetable grid with conflict detection and teacher view' },
  { key: 'feat-3', icon: CheckCircle2, text: 'Export to PDF or print for distribution to staff and students' },
];

export default function LoginBrandPanel() {
  return (
    <div className="hidden lg:flex lg:w-[480px] xl:w-[560px] flex-col justify-between bg-primary px-12 py-14 relative overflow-hidden flex-shrink-0">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 -translate-y-1/3 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-white/5 translate-y-1/3 -translate-x-1/4" />
      <div className="absolute top-1/2 left-1/2 w-48 h-48 rounded-full bg-white/5 -translate-x-1/2 -translate-y-1/2" />
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-12">
          <AppLogo size={36} />
          <span className="text-xl font-700 text-white tracking-tight">
            TimetableSetup
          </span>
        </div>

        <h2 className="text-3xl font-700 text-white leading-tight mb-4">
          School scheduling,
          <br />
          done properly.
        </h2>
        <p className="text-blue-200 text-sm leading-relaxed mb-10">
          Configure classroom timetables, assign teachers, manage breaks, and generate conflict-free weekly schedules — all in one place.
        </p>

        <div className="space-y-5">
          {features?.map((f) => {
            const Icon = f?.icon;
            return (
              <div key={f?.key} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                  <Icon size={16} className="text-white" />
                </div>
                <p className="text-sm text-blue-100 leading-relaxed">{f?.text}</p>
              </div>
            );
          })}
        </div>
      </div>
      <div className="relative z-10">
        <div className="flex items-center gap-3 pt-8 border-t border-white/20">
          <div className="flex -space-x-2">
            {['AD', 'PO', 'AS', 'JW']?.map((init) => (
              <div
                key={`avatar-${init}`}
                className="w-7 h-7 rounded-full bg-white/20 border-2 border-primary flex items-center justify-center"
              >
                <span className="text-[9px] font-700 text-white">{init}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-blue-200">
            Used by <span className="text-white font-600">24 staff members</span> at Oakridge Academy
          </p>
        </div>
      </div>
    </div>
  );
}