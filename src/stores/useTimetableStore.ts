import { create } from 'zustand';
import {
  Subject,
  RecurringSlot,
  ScheduleException,
  EffectiveSlot,
  DaySchedule,
  TimetableViewMode,
} from '../types/timetable';
import { INITIAL_SUBJECTS } from '../constants/Subjects';
import { storage } from '../services/storage';
import {
  resolveScheduleForDate,
  getNowAndNextSlots,
  autoRearrangeSlots,
} from '../services/scheduleEngine';
import {
  getCurrentMinutesOfDay,
  getTodayDateString,
} from '../utils/time';

interface TimetableStoreState {
  subjects: Subject[];
  recurringSlots: RecurringSlot[];
  exceptions: ScheduleException[];
  selectedDate: string; // 'YYYY-MM-DD'
  viewMode: TimetableViewMode;
  autoRearrangeEnabled: boolean;
  completedSlotIds: Record<string, boolean>; // key: `${slotId}-${date}`

  // Actions
  setSelectedDate: (date: string) => void;
  setViewMode: (mode: TimetableViewMode) => void;
  setAutoRearrangeEnabled: (enabled: boolean) => void;
  restoreBackupData: (subjects: Subject[], recurringSlots: RecurringSlot[], exceptions: ScheduleException[]) => void;
  addSubject: (subject: Omit<Subject, 'id'>) => Subject;
  updateSubject: (id: string, partial: Partial<Subject>) => void;
  addRecurringSlot: (slot: Omit<RecurringSlot, 'id'>) => RecurringSlot;
  updateRecurringSlot: (id: string, partial: Partial<RecurringSlot>) => void;
  deleteRecurringSlot: (id: string) => void;
  createException: (
    exception: Omit<ScheduleException, 'id' | 'createdAt'>
  ) => ScheduleException;
  removeException: (exceptionId: string) => void;
  toggleSlotCompleted: (effectiveSlotId: string) => void;

  // Resolvers & Queries
  getScheduleForDate: (date: string) => DaySchedule;
  getNowAndNext: () => { nowSlot: EffectiveSlot | null; nextSlot: EffectiveSlot | null };
  getSubjectById: (id: string) => Subject | undefined;

  loadInitialData: () => Promise<void>;
}

// Initial realistic University Timetable for CS Engineering student
const SEED_RECURRING_SLOTS: RecurringSlot[] = [
  // Monday (dayOfWeek: 1)
  {
    id: 'slot-mon-1',
    dayOfWeek: 1,
    startTime: '09:00',
    endTime: '10:00',
    subjectId: 'sub-cs',
    slotType: 'lecture',
    room: 'Lab 301',
    building: 'CS Block',
  },
  {
    id: 'slot-mon-2',
    dayOfWeek: 1,
    startTime: '10:15',
    endTime: '11:15',
    subjectId: 'sub-algo',
    slotType: 'lecture',
    room: 'Hall B',
    building: 'Main Block',
  },
  {
    id: 'slot-mon-break',
    dayOfWeek: 1,
    startTime: '11:15',
    endTime: '11:45',
    subjectId: 'sub-break',
    slotType: 'break',
    room: 'Cafeteria',
  },
  {
    id: 'slot-mon-3',
    dayOfWeek: 1,
    startTime: '11:45',
    endTime: '13:15',
    subjectId: 'sub-db',
    slotType: 'lab',
    room: 'Database Lab 2',
    building: 'Tech Annex',
  },
  {
    id: 'slot-mon-4',
    dayOfWeek: 1,
    startTime: '14:00',
    endTime: '15:00',
    subjectId: 'sub-ai',
    slotType: 'lecture',
    room: 'Hall A',
  },
  {
    id: 'slot-mon-fit',
    dayOfWeek: 1,
    startTime: '17:30',
    endTime: '18:30',
    subjectId: 'sub-exercise',
    slotType: 'exercise',
    room: 'Campus Gym',
  },

  // Tuesday (dayOfWeek: 2)
  {
    id: 'slot-tue-1',
    dayOfWeek: 2,
    startTime: '09:30',
    endTime: '10:30',
    subjectId: 'sub-math',
    slotType: 'lecture',
    room: 'Hall C',
  },
  {
    id: 'slot-tue-2',
    dayOfWeek: 2,
    startTime: '10:45',
    endTime: '12:15',
    subjectId: 'sub-cs',
    slotType: 'lab',
    room: 'Networking Lab',
  },
  {
    id: 'slot-tue-3',
    dayOfWeek: 2,
    startTime: '13:30',
    endTime: '14:30',
    subjectId: 'sub-algo',
    slotType: 'tutorial',
    room: 'Room 104',
  },

  // Wednesday (dayOfWeek: 3)
  {
    id: 'slot-wed-1',
    dayOfWeek: 3,
    startTime: '09:00',
    endTime: '10:00',
    subjectId: 'sub-ai',
    slotType: 'lecture',
    room: 'Hall A',
  },
  {
    id: 'slot-wed-2',
    dayOfWeek: 3,
    startTime: '10:15',
    endTime: '11:15',
    subjectId: 'sub-db',
    slotType: 'lecture',
    room: 'Hall B',
  },
  {
    id: 'slot-wed-3',
    dayOfWeek: 3,
    startTime: '14:00',
    endTime: '16:00',
    subjectId: 'sub-self',
    slotType: 'self_study',
    room: 'Central Library',
  },

  // Thursday (dayOfWeek: 4)
  {
    id: 'slot-thu-1',
    dayOfWeek: 4,
    startTime: '09:00',
    endTime: '10:30',
    subjectId: 'sub-algo',
    slotType: 'lecture',
    room: 'Hall B',
  },
  {
    id: 'slot-thu-2',
    dayOfWeek: 4,
    startTime: '11:00',
    endTime: '12:30',
    subjectId: 'sub-math',
    slotType: 'lecture',
    room: 'Hall C',
  },
  {
    id: 'slot-thu-fit',
    dayOfWeek: 4,
    startTime: '17:30',
    endTime: '18:30',
    subjectId: 'sub-exercise',
    slotType: 'exercise',
    room: 'Campus Gym',
  },

  // Friday (dayOfWeek: 5)
  {
    id: 'slot-fri-1',
    dayOfWeek: 5,
    startTime: '09:30',
    endTime: '11:00',
    subjectId: 'sub-cs',
    slotType: 'lecture',
    room: 'Lab 301',
  },
  {
    id: 'slot-fri-2',
    dayOfWeek: 5,
    startTime: '11:30',
    endTime: '13:00',
    subjectId: 'sub-ai',
    slotType: 'lab',
    room: 'AI Studio',
  },
  {
    id: 'slot-fri-3',
    dayOfWeek: 5,
    startTime: '14:30',
    endTime: '16:00',
    subjectId: 'sub-self',
    slotType: 'self_study',
    room: 'Open Study Hall',
  },
];

export const useTimetableStore = create<TimetableStoreState>((set, get) => ({
  subjects: INITIAL_SUBJECTS,
  recurringSlots: SEED_RECURRING_SLOTS,
  exceptions: [],
  selectedDate: getTodayDateString(),
  viewMode: 'day',
  autoRearrangeEnabled: true,
  completedSlotIds: {},

  setSelectedDate: (date: string) => set({ selectedDate: date }),
  setViewMode: (mode: TimetableViewMode) => set({ viewMode: mode }),
  setAutoRearrangeEnabled: (enabled: boolean) => set({ autoRearrangeEnabled: enabled }),

  restoreBackupData: (subjects, recurringSlots, exceptions) => {
    set({ subjects, recurringSlots, exceptions });
    storage.setItem('timewise_subjects', JSON.stringify(subjects));
    storage.setItem('timewise_recurring_slots', JSON.stringify(recurringSlots));
    storage.setItem('timewise_exceptions', JSON.stringify(exceptions));
  },

  getSubjectById: (id: string) => {
    return get().subjects.find((s) => s.id === id);
  },

  addSubject: (newSub) => {
    const created: Subject = {
      ...newSub,
      id: `sub-${Date.now()}`,
    };
    const subjects = [...get().subjects, created];
    set({ subjects });
    storage.setItem('timewise_subjects', JSON.stringify(subjects));
    return created;
  },

  updateSubject: (id, partial) => {
    const subjects = get().subjects.map((s) => (s.id === id ? { ...s, ...partial } : s));
    set({ subjects });
    storage.setItem('timewise_subjects', JSON.stringify(subjects));
  },

  addRecurringSlot: (newSlot) => {
    const created: RecurringSlot = {
      ...newSlot,
      id: `slot-${Date.now()}`,
    };
    const recurringSlots = [...get().recurringSlots, created];
    set({ recurringSlots });
    storage.setItem('timewise_recurring_slots', JSON.stringify(recurringSlots));
    return created;
  },

  updateRecurringSlot: (id, partial) => {
    const recurringSlots = get().recurringSlots.map((s) =>
      s.id === id ? { ...s, ...partial } : s
    );
    set({ recurringSlots });
    storage.setItem('timewise_recurring_slots', JSON.stringify(recurringSlots));
  },

  deleteRecurringSlot: (id) => {
    const recurringSlots = get().recurringSlots.filter((s) => s.id !== id);
    set({ recurringSlots });
    storage.setItem('timewise_recurring_slots', JSON.stringify(recurringSlots));
  },

  createException: (excData) => {
    const created: ScheduleException = {
      ...excData,
      id: `exc-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const exceptions = [...get().exceptions, created];
    set({ exceptions });
    storage.setItem('timewise_exceptions', JSON.stringify(exceptions));
    return created;
  },

  removeException: (exceptionId: string) => {
    const exceptions = get().exceptions.filter((e) => e.id !== exceptionId);
    set({ exceptions });
    storage.setItem('timewise_exceptions', JSON.stringify(exceptions));
  },

  toggleSlotCompleted: (effectiveSlotId: string) => {
    const current = { ...get().completedSlotIds };
    current[effectiveSlotId] = !current[effectiveSlotId];
    set({ completedSlotIds: current });
  },

  getScheduleForDate: (date: string) => {
    const { recurringSlots, exceptions, completedSlotIds, autoRearrangeEnabled } = get();
    const daySchedule = resolveScheduleForDate(date, recurringSlots, exceptions);
    const resolvedSlots = autoRearrangeEnabled
      ? autoRearrangeSlots(daySchedule.slots)
      : daySchedule.slots;
    // Annotate completion
    const slots = resolvedSlots.map((slot) => ({
      ...slot,
      isCompleted: Boolean(completedSlotIds[slot.id]),
    }));
    return { ...daySchedule, slots };
  },

  getNowAndNext: () => {
    const today = getTodayDateString();
    const schedule = get().getScheduleForDate(today);
    const currentMinutes = getCurrentMinutesOfDay();
    return getNowAndNextSlots(schedule.slots, currentMinutes);
  },

  loadInitialData: async () => {
    try {
      const storedSubjects = await storage.getItem('timewise_subjects');
      const storedSlots = await storage.getItem('timewise_recurring_slots');
      const storedExceptions = await storage.getItem('timewise_exceptions');

      if (storedSubjects) {
        set({ subjects: JSON.parse(storedSubjects) });
      }
      if (storedSlots) {
        set({ recurringSlots: JSON.parse(storedSlots) });
      }
      if (storedExceptions) {
        set({ exceptions: JSON.parse(storedExceptions) });
      }
    } catch (e) {
      console.warn('Error loading stored timetable:', e);
    }
  },
}));
