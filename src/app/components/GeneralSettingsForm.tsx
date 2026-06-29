'use client';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Settings2 } from 'lucide-react';

interface GeneralSettings {
  classroomName: string;
  academicYear: string;
  daysPerWeek: string;
  periodsPerDay: string;
  periodDuration: string;
  schoolStartTime: string;
  classTeacher: string;
}

interface GeneralSettingsFormProps {
  values: GeneralSettings;
  onChange: (values: GeneralSettings) => void;
  isClassTeacher?: boolean;
  classTeacherName?: string;
}

export default function GeneralSettingsForm({
  values,
  onChange,
  isClassTeacher = false,
  classTeacherName = '',
}: GeneralSettingsFormProps) {
  const {
    register,
    formState: { errors },
    getValues,
    reset,
  } = useForm<GeneralSettings>({
    defaultValues: values,
  });

  // Sync form when values change from parent (e.g. after API load)
  useEffect(() => {
    reset(values);
  }, [values.classroomName, values.classTeacher]);

  const handleChange = () => {
    const updated = getValues();
    onChange(updated);
  };

  return (
    <div className="section-card">
      <div className="section-header">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center">
            <Settings2 size={15} className="text-primary" />
          </div>
          <h2 className="text-base font-600 text-foreground">General Settings</h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Core configuration for this classroom timetable
        </p>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-5">

          {/* Classroom Name */}
          <div>
            <label htmlFor="classroomName" className="label-base">
              Classroom Name <span className="text-red-500">*</span>
            </label>
            <p className="text-[11px] text-muted-foreground mb-1.5">
              Official class identifier used across all reports
            </p>
            <input
              id="classroomName"
              type="text"
              className="input-base disabled:opacity-70 disabled:cursor-not-allowed"
              placeholder="e.g. Grade 10 — Section A"
              disabled={isClassTeacher}
              {...register('classroomName', {
                required: 'Classroom name is required',
                onChange: handleChange,
              })}
            />
            {isClassTeacher && (
              <p className="text-[10px] text-muted-foreground mt-0.5">Auto-filled from your assigned classroom</p>
            )}
            {errors.classroomName && (
              <p className="mt-1 text-xs text-red-600">{errors.classroomName.message}</p>
            )}
          </div>

          {/* Academic Year */}
          <div>
            <label htmlFor="academicYear" className="label-base">
              Academic Year <span className="text-red-500">*</span>
            </label>
            <p className="text-[11px] text-muted-foreground mb-1.5">
              Format: YYYY-YYYY (e.g. 2025-2026)
            </p>
            <input
              id="academicYear"
              type="text"
              className="input-base"
              placeholder="2025-2026"
              {...register('academicYear', {
                required: 'Academic year is required',
                onChange: handleChange,
              })}
            />
            {errors.academicYear && (
              <p className="mt-1 text-xs text-red-600">{errors.academicYear.message}</p>
            )}
          </div>

          {/* Class Teacher */}
          <div>
            <label htmlFor="classTeacher" className="label-base">
              Class Teacher
            </label>
            <p className="text-[11px] text-muted-foreground mb-1.5">
              Primary teacher responsible for this class
            </p>
            {isClassTeacher ? (
              <input
                id="classTeacher"
                type="text"
                className="input-base disabled:opacity-70 disabled:cursor-not-allowed"
                value={classTeacherName}
                disabled
                readOnly
              />
            ) : (
              <input
                id="classTeacher"
                type="text"
                className="input-base"
                placeholder="Enter class teacher name"
                {...register('classTeacher', { onChange: handleChange })}
              />
            )}
            {isClassTeacher && (
              <p className="text-[10px] text-muted-foreground mt-0.5">Your name as the assigned class teacher</p>
            )}
          </div>

          {/* Days Per Week */}
          <div>
            <label htmlFor="daysPerWeek" className="label-base">
              School Days / Week <span className="text-red-500">*</span>
            </label>
            <p className="text-[11px] text-muted-foreground mb-1.5">
              Number of teaching days in a standard week
            </p>
            <select
              id="daysPerWeek"
              className="input-base"
              {...register('daysPerWeek', { onChange: handleChange })}
            >
              {['3', '4', '5', '6'].map((d) => (
                <option key={`days-${d}`} value={d}>{d} days</option>
              ))}
            </select>
          </div>

          {/* Periods Per Day */}
          <div>
            <label htmlFor="periodsPerDay" className="label-base">
              Periods / Day <span className="text-red-500">*</span>
            </label>
            <p className="text-[11px] text-muted-foreground mb-1.5">
              Teaching periods per day (excluding breaks)
            </p>
            <select
              id="periodsPerDay"
              className="input-base"
              {...register('periodsPerDay', { onChange: handleChange })}
            >
              {['4', '5', '6', '7', '8', '9', '10'].map((p) => (
                <option key={`periods-${p}`} value={p}>{p} periods</option>
              ))}
            </select>
          </div>

          {/* Period Duration */}
          <div>
            <label htmlFor="periodDuration" className="label-base">
              Period Duration (min) <span className="text-red-500">*</span>
            </label>
            <p className="text-[11px] text-muted-foreground mb-1.5">
              Length of each teaching period in minutes
            </p>
            <select
              id="periodDuration"
              className="input-base"
              {...register('periodDuration', { onChange: handleChange })}
            >
              {['30', '35', '40', '45', '50', '55', '60'].map((d) => (
                <option key={`dur-${d}`} value={d}>{d} minutes</option>
              ))}
            </select>
          </div>

          {/* School Start Time */}
          <div>
            <label htmlFor="schoolStartTime" className="label-base">
              School Start Time <span className="text-red-500">*</span>
            </label>
            <p className="text-[11px] text-muted-foreground mb-1.5">
              Time the first period begins each day
            </p>
            <input
              id="schoolStartTime"
              type="time"
              className="input-base"
              {...register('schoolStartTime', {
                required: 'Start time is required',
                onChange: handleChange,
              })}
            />
            {errors.schoolStartTime && (
              <p className="mt-1 text-xs text-red-600">{errors.schoolStartTime.message}</p>
            )}
          </div>
        </div>

        <p className="mt-5 text-xs text-muted-foreground">
          Fields marked <span className="text-red-500">*</span> are required before generating a timetable.
        </p>
      </div>
    </div>
  );
}