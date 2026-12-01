export type SlotType = 'lecture' | 'lab' | 'tutorial' | 'break' | 'exercise' | 'self_study';

export type TimetableViewMode = 'day' | 'week' | 'month' | 'hourly' | 'heatmap';

export interface Subject {
  id: string;
  name: string;
  shortCode: string;
  color: string;
  icon?: string;
}

export interface RecurringSlot {
  id: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  startTime: string; // '09:00' (24-hour format)
  endTime: string;   // '10:00'
  subjectId: string;
  slotType: SlotType;
  room?: string;
  building?: string;
  notes?: string;
}

export type OverrideType = 'cancel' | 'reschedule' | 'substitute' | 'adhoc';

export interface ScheduleException {
  id: string;
  date: string; // 'YYYY-MM-DD'
  recurringSlotId?: string;
  overrideType: OverrideType;
  newStartTime?: string;
  newEndTime?: string;
  newSubjectId?: string;
  reason?: string;
  createdAt: string;
}

export interface EffectiveSlot {
  id: string;
  date: string; // 'YYYY-MM-DD'
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  subjectId: string;
  slotType: SlotType;
  room?: string;
  building?: string;
  notes?: string;
  isException: boolean;
  overrideType?: OverrideType;
  originalSlotId?: string;
  exceptionReason?: string;
  isCompleted?: boolean;
}

export interface DaySchedule {
  date: string; // 'YYYY-MM-DD'
  dayOfWeek: number;
  slots: EffectiveSlot[];
}

export interface ExamCountdown {
  id: string;
  title: string;
  subjectId: string;
  date: string; // 'YYYY-MM-DD'
  time: string; // 'HH:mm'
  type: 'viva' | 'exam' | 'assignment';
  room?: string;
}

export interface FocusSessionLog {
  id: string;
  date: string; // 'YYYY-MM-DD'
  subjectId: string;
  durationMinutes: number;
  mode: 'pomodoro' | 'deep' | 'viva_prep' | 'custom';
  xpEarned: number;
  completedAt: string;
}
