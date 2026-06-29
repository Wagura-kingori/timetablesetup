'use client';
import React, { useState, useEffect } from 'react';
import OverviewHeader from './OverviewHeader';
import OverviewFilterBar from './OverviewFilterBar';
import TimetableGrid from './TimetableGrid';
import SubjectLegend from './SubjectLegend';
import { classrooms } from './mockTimetableData';
import type { TeacherMeta, TimetableSlot, TimetableCell } from './mockTimetableData';
import { useCurrentUser } from '@/hooks/useCurrentUser';

export type ViewMode = 'class' | 'teacher';

// Assign a color key based on subject name
function getColorKey(subjectName: string): string {
  const name = subjectName.toLowerCase();
  if (name.includes('math')) return 'math';
  if (name.includes('english')) return 'english';
  if (name.includes('science') || name.includes('biology') || name.includes('chemistry')) return 'science';
  if (name.includes('history')) return 'history';
  if (name.includes('geo')) return 'geo';
  if (name.includes('pe') || name.includes('physical')) return 'pe';
  if (name.includes('art')) return 'art';
  if (name.includes('music')) return 'music';
  return 'default';
}

// Transform flat Django master entries into TimetableSlot[] the grid expects
function buildTimetableSlots(entries: any[]): TimetableSlot[] {
  // Collect unique time slots
  const slotMap = new Map<string, { start: string; end: string }>();
  entries.forEach((e) => {
    const key = `${e.start_time}-${e.end_time}`;
    if (!slotMap.has(key)) {
      slotMap.set(key, { start: e.start_time.slice(0, 5), end: e.end_time.slice(0, 5) });
    }
  });

  // Sort slots by start time
  const sortedSlots = Array.from(slotMap.entries()).sort((a, b) =>
    a[1].start.localeCompare(b[1].start)
  );

  // Build TimetableSlot array
  return sortedSlots.map(([key, times], idx) => {
    const cells: Record<string, TimetableCell | null> = {
      Monday: null, Tuesday: null, Wednesday: null, Thursday: null, Friday: null,
    };

    // Fill in cells from entries matching this time slot
    entries.forEach((e) => {
      const entryKey = `${e.start_time}-${e.end_time}`;
      if (entryKey === key) {
        cells[e.day] = {
          subjectName: e.subject_name,
          teacherName: e.teacher_name,
          teacherId: String(e.teacher),
          room: e.room_name || '',
          colorKey: getColorKey(e.subject_name),
          isFixed: false,
        };
      }
    });

    return {
      slotId: `slot-${idx + 1}`,
      label: `Period ${idx + 1}`,
      startTime: times.start,
      endTime: times.end,
      isBreak: false,
      cells,
    };
  });
}

export default function TimetableOverviewContent() {
  const { user, loading: userLoading } = useCurrentUser();
  const [viewMode, setViewMode] = useState<ViewMode>('class');
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [teachers, setTeachers] = useState<TeacherMeta[]>([]);
  const [teachersLoading, setTeachersLoading] = useState(true);
  const [timetableSlots, setTimetableSlots] = useState<TimetableSlot[]>([]);
  const [timetableLoading, setTimetableLoading] = useState(true);

  // Fetch teachers
  useEffect(() => {
    fetch('http://localhost:8000/api/teacher-profiles/')
      .then((res) => res.json())
      .then((data) => {
        const mapped: TeacherMeta[] = data.map((t: any) => ({
          id: String(t.id),
          name: t.name,
          subjects: t.subjects.map((s: any) => s.name),
          totalLessons: 0,
        }));
        setTeachers(mapped);
        if (mapped.length > 0) setSelectedTeacher(mapped[0].id);
      })
      .catch((err) => console.error('Failed to fetch teachers:', err))
      .finally(() => setTeachersLoading(false));
  }, []);

  // Fetch master timetable entries for the logged-in teacher's classroom
  useEffect(() => {
    if (!user || !user.classroom) return;

    setTimetableLoading(true);
    fetch(
      `http://localhost:8000/api/timetable/master-entries/?classroom_id=${user.classroom.id}&academic_year=2025-2026`,
      { credentials: 'include' }
    )
      .then((res) => res.json())
      .then((data) => {
        const slots = buildTimetableSlots(data);
        setTimetableSlots(slots);
      })
      .catch((err) => console.error('Failed to fetch timetable entries:', err))
      .finally(() => setTimetableLoading(false));
  }, [user]);

  const handleFilterChange = (_classId: string, teacherId: string) => {
    setIsLoading(true);
    setSelectedTeacher(teacherId);
    setTimeout(() => setIsLoading(false), 400);
  };

  // Use real classroom from logged-in user, fall back to mock
  const classroom = user?.classroom
    ? {
        id: String(user.classroom.id),
        name: user.classroom.name,
        teacher: user.name || '',
        year: '2025-2026',
        totalLessons: timetableSlots.length,
        status: 'generated' as const,
      }
    : classrooms[0];

  const teacher = teachers.find((t) => t.id === selectedTeacher);

  if (userLoading || timetableLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground text-sm">Loading timetable...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 fade-in">
      <OverviewHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        classroom={classroom}
        teacher={teacher}
      />
      <OverviewFilterBar
        viewMode={viewMode}
        classrooms={user?.classroom ? [classroom] : classrooms}
        teachers={teachersLoading ? [] : teachers}
        selectedClass={user?.classroom ? String(user.classroom.id) : classrooms[0]?.id}
        selectedTeacher={selectedTeacher}
        onFilterChange={handleFilterChange}
      />
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        <div className="xl:col-span-3">
          <TimetableGrid
            data={timetableSlots}
            isLoading={isLoading}
            viewMode={viewMode}
          />
        </div>
        <div className="xl:col-span-1">
          <SubjectLegend data={timetableSlots} />
        </div>
      </div>
    </div>
  );
}