export interface TimetableCell {
  subjectName: string;
  teacherName: string;
  teacherId: string;
  room: string;
  colorKey: string;
  isFixed: boolean;
  isConflict?: boolean;
}

export interface TimetableSlot {
  slotId: string;
  label: string;
  startTime: string;
  endTime: string;
  isBreak: boolean;
  breakName?: string;
  cells: Record<string, TimetableCell | null>; // key = day
}

export interface ClassroomMeta {
  id: string;
  name: string;
  teacher: string;
  year: string;
  totalLessons: number;
  status: 'generated' | 'draft' | 'conflict';
}

export interface TeacherMeta {
  id: string;
  name: string;
  subjects: string[];
  totalLessons: number;
}

export const classrooms: ClassroomMeta[] = [
  { id: 'class-10a', name: 'Grade 10 — Section A', teacher: 'Ms. Patricia Okonkwo', year: '2025–2026', totalLessons: 21, status: 'generated' },
  { id: 'class-10b', name: 'Grade 10 — Section B', teacher: 'Mr. David Osei', year: '2025–2026', totalLessons: 19, status: 'generated' },
  { id: 'class-9a', name: 'Grade 9 — Section A', teacher: 'Dr. Amara Singh', year: '2025–2026', totalLessons: 20, status: 'draft' },
  { id: 'class-9b', name: 'Grade 9 — Section B', teacher: 'Mr. James Whitfield', year: '2025–2026', totalLessons: 18, status: 'conflict' },
  { id: 'class-8a', name: 'Grade 8 — Section A', teacher: 'Ms. Nadia Petrov', year: '2025–2026', totalLessons: 20, status: 'generated' },
];

export const teachers: TeacherMeta[] = [
  { id: 'teacher-001', name: 'Mr. David Osei', subjects: ['Mathematics', 'Physics'], totalLessons: 18 },
  { id: 'teacher-002', name: 'Ms. Patricia Okonkwo', subjects: ['English Language'], totalLessons: 15 },
  { id: 'teacher-003', name: 'Dr. Amara Singh', subjects: ['Biology', 'Chemistry'], totalLessons: 14 },
  { id: 'teacher-004', name: 'Mr. James Whitfield', subjects: ['History'], totalLessons: 10 },
  { id: 'teacher-005', name: 'Ms. Nadia Petrov', subjects: ['Geography'], totalLessons: 10 },
  { id: 'teacher-006', name: 'Mr. Kofi Mensah', subjects: ['Physical Education'], totalLessons: 12 },
  { id: 'teacher-007', name: 'Ms. Sophia Adler', subjects: ['Art & Design'], totalLessons: 6 },
  { id: 'teacher-008', name: 'Mr. Liam Torres', subjects: ['Music'], totalLessons: 6 },
];

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export const timetableData: Record<string, TimetableSlot[]> = {
  'class-10a': [
    {
      slotId: 'slot-1',
      label: 'Period 1',
      startTime: '08:00',
      endTime: '08:45',
      isBreak: false,
      cells: {
        Monday: { subjectName: 'Mathematics', teacherName: 'Mr. David Osei', teacherId: 'teacher-001', room: 'Room 201', colorKey: 'math', isFixed: true },
        Tuesday: { subjectName: 'English Language', teacherName: 'Ms. Patricia Okonkwo', teacherId: 'teacher-002', room: 'Room 104', colorKey: 'english', isFixed: false },
        Wednesday: { subjectName: 'Biology', teacherName: 'Dr. Amara Singh', teacherId: 'teacher-003', room: 'Lab 1', colorKey: 'science', isFixed: false },
        Thursday: { subjectName: 'Mathematics', teacherName: 'Mr. David Osei', teacherId: 'teacher-001', room: 'Room 201', colorKey: 'math', isFixed: false },
        Friday: { subjectName: 'Geography', teacherName: 'Ms. Nadia Petrov', teacherId: 'teacher-005', room: 'Room 305', colorKey: 'geo', isFixed: false },
      },
    },
    {
      slotId: 'slot-2',
      label: 'Period 2',
      startTime: '08:45',
      endTime: '09:30',
      isBreak: false,
      cells: {
        Monday: { subjectName: 'English Language', teacherName: 'Ms. Patricia Okonkwo', teacherId: 'teacher-002', room: 'Room 104', colorKey: 'english', isFixed: false },
        Tuesday: { subjectName: 'Mathematics', teacherName: 'Mr. David Osei', teacherId: 'teacher-001', room: 'Room 201', colorKey: 'math', isFixed: false },
        Wednesday: { subjectName: 'History', teacherName: 'Mr. James Whitfield', teacherId: 'teacher-004', room: 'Room 208', colorKey: 'history', isFixed: false },
        Thursday: { subjectName: 'English Language', teacherName: 'Ms. Patricia Okonkwo', teacherId: 'teacher-002', room: 'Room 104', colorKey: 'english', isFixed: false },
        Friday: { subjectName: 'Music', teacherName: 'Mr. Liam Torres', teacherId: 'teacher-008', room: 'Music Hall', colorKey: 'music', isFixed: false },
      },
    },
    {
      slotId: 'slot-3',
      label: 'Period 3',
      startTime: '09:30',
      endTime: '10:15',
      isBreak: false,
      cells: {
        Monday: { subjectName: 'Biology', teacherName: 'Dr. Amara Singh', teacherId: 'teacher-003', room: 'Lab 1', colorKey: 'science', isFixed: false },
        Tuesday: { subjectName: 'Geography', teacherName: 'Ms. Nadia Petrov', teacherId: 'teacher-005', room: 'Room 305', colorKey: 'geo', isFixed: false },
        Wednesday: { subjectName: 'Mathematics', teacherName: 'Mr. David Osei', teacherId: 'teacher-001', room: 'Room 201', colorKey: 'math', isFixed: false },
        Thursday: { subjectName: 'Art & Design', teacherName: 'Ms. Sophia Adler', teacherId: 'teacher-007', room: 'Art Studio', colorKey: 'art', isFixed: false },
        Friday: { subjectName: 'English Language', teacherName: 'Ms. Patricia Okonkwo', teacherId: 'teacher-002', room: 'Room 104', colorKey: 'english', isFixed: false },
      },
    },
    {
      slotId: 'break-1',
      label: 'Morning Break',
      startTime: '10:15',
      endTime: '10:35',
      isBreak: true,
      breakName: 'Morning Break',
      cells: { Monday: null, Tuesday: null, Wednesday: null, Thursday: null, Friday: null },
    },
    {
      slotId: 'slot-4',
      label: 'Period 4',
      startTime: '10:35',
      endTime: '11:20',
      isBreak: false,
      cells: {
        Monday: { subjectName: 'History', teacherName: 'Mr. James Whitfield', teacherId: 'teacher-004', room: 'Room 208', colorKey: 'history', isFixed: false },
        Tuesday: { subjectName: 'Biology', teacherName: 'Dr. Amara Singh', teacherId: 'teacher-003', room: 'Lab 1', colorKey: 'science', isFixed: false },
        Wednesday: { subjectName: 'English Language', teacherName: 'Ms. Patricia Okonkwo', teacherId: 'teacher-002', room: 'Room 104', colorKey: 'english', isFixed: false },
        Thursday: { subjectName: 'Mathematics', teacherName: 'Mr. David Osei', teacherId: 'teacher-001', room: 'Room 201', colorKey: 'math', isFixed: false },
        Friday: { subjectName: 'History', teacherName: 'Mr. James Whitfield', teacherId: 'teacher-004', room: 'Room 208', colorKey: 'history', isFixed: false },
      },
    },
    {
      slotId: 'slot-5',
      label: 'Period 5',
      startTime: '11:20',
      endTime: '12:05',
      isBreak: false,
      cells: {
        Monday: { subjectName: 'Geography', teacherName: 'Ms. Nadia Petrov', teacherId: 'teacher-005', room: 'Room 305', colorKey: 'geo', isFixed: false },
        Tuesday: { subjectName: 'Mathematics', teacherName: 'Mr. David Osei', teacherId: 'teacher-001', room: 'Room 201', colorKey: 'math', isFixed: false },
        Wednesday: { subjectName: 'Geography', teacherName: 'Ms. Nadia Petrov', teacherId: 'teacher-005', room: 'Room 305', colorKey: 'geo', isFixed: false },
        Thursday: { subjectName: 'Biology', teacherName: 'Dr. Amara Singh', teacherId: 'teacher-003', room: 'Lab 1', colorKey: 'science', isFixed: false },
        Friday: { subjectName: 'Mathematics', teacherName: 'Mr. David Osei', teacherId: 'teacher-001', room: 'Room 201', colorKey: 'math', isFixed: false },
      },
    },
    {
      slotId: 'break-2',
      label: 'Lunch Break',
      startTime: '12:05',
      endTime: '12:50',
      isBreak: true,
      breakName: 'Lunch Break',
      cells: { Monday: null, Tuesday: null, Wednesday: null, Thursday: null, Friday: null },
    },
    {
      slotId: 'slot-6',
      label: 'Period 6',
      startTime: '12:50',
      endTime: '13:35',
      isBreak: false,
      cells: {
        Monday: { subjectName: 'Music', teacherName: 'Mr. Liam Torres', teacherId: 'teacher-008', room: 'Music Hall', colorKey: 'music', isFixed: false },
        Tuesday: { subjectName: 'Art & Design', teacherName: 'Ms. Sophia Adler', teacherId: 'teacher-007', room: 'Art Studio', colorKey: 'art', isFixed: false },
        Wednesday: { subjectName: 'Biology', teacherName: 'Dr. Amara Singh', teacherId: 'teacher-003', room: 'Lab 1', colorKey: 'science', isFixed: false },
        Thursday: { subjectName: 'History', teacherName: 'Mr. James Whitfield', teacherId: 'teacher-004', room: 'Room 208', colorKey: 'history', isFixed: false },
        Friday: { subjectName: 'English Language', teacherName: 'Ms. Patricia Okonkwo', teacherId: 'teacher-002', room: 'Room 104', colorKey: 'english', isFixed: false },
      },
    },
    {
      slotId: 'slot-7',
      label: 'Period 7',
      startTime: '13:35',
      endTime: '14:20',
      isBreak: false,
      cells: {
        Monday: { subjectName: 'English Language', teacherName: 'Ms. Patricia Okonkwo', teacherId: 'teacher-002', room: 'Room 104', colorKey: 'english', isFixed: false },
        Tuesday: { subjectName: 'History', teacherName: 'Mr. James Whitfield', teacherId: 'teacher-004', room: 'Room 208', colorKey: 'history', isFixed: false },
        Wednesday: { subjectName: 'Art & Design', teacherName: 'Ms. Sophia Adler', teacherId: 'teacher-007', room: 'Art Studio', colorKey: 'art', isFixed: false },
        Thursday: { subjectName: 'English Language', teacherName: 'Ms. Patricia Okonkwo', teacherId: 'teacher-002', room: 'Room 104', colorKey: 'english', isFixed: false },
        Friday: { subjectName: 'Biology', teacherName: 'Dr. Amara Singh', teacherId: 'teacher-003', room: 'Lab 1', colorKey: 'science', isFixed: false },
      },
    },
    {
      slotId: 'slot-8',
      label: 'Period 8',
      startTime: '14:20',
      endTime: '15:05',
      isBreak: false,
      cells: {
        Monday: { subjectName: 'Mathematics', teacherName: 'Mr. David Osei', teacherId: 'teacher-001', room: 'Room 201', colorKey: 'math', isFixed: false },
        Tuesday: { subjectName: 'English Language', teacherName: 'Ms. Patricia Okonkwo', teacherId: 'teacher-002', room: 'Room 104', colorKey: 'english', isFixed: false },
        Wednesday: { subjectName: 'Mathematics', teacherName: 'Mr. David Osei', teacherId: 'teacher-001', room: 'Room 201', colorKey: 'math', isFixed: false },
        Thursday: { subjectName: 'Geography', teacherName: 'Ms. Nadia Petrov', teacherId: 'teacher-005', room: 'Room 305', colorKey: 'geo', isFixed: false },
        Friday: { subjectName: 'Physical Education', teacherName: 'Mr. Kofi Mensah', teacherId: 'teacher-006', room: 'Sports Hall', colorKey: 'pe', isFixed: true },
      },
    },
  ],
};