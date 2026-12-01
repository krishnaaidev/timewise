import { create } from 'zustand';
import {
  Subject,
  RecurringSlot,
  ScheduleException,
  EffectiveSlot,
  DaySchedule,
  TimetableViewMode,
} from '../types/timetable';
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
import {
  deleteUserSubdoc,
  fetchUserTimetableFromFirestore,
  upsertUserSubdoc,
} from '../services/firestoreSync';

interface TimetableStoreState {
  activeUserId: string | null;
  subjects: Subject[];
  recurringSlots: RecurringSlot[];
  exceptions: ScheduleException[];
  selectedDate: string;
  viewMode: TimetableViewMode;
  autoRearrangeEnabled: boolean;
  completedSlotIds: Record<string, boolean>;

  setSelectedDate: (date: string) => void;
  setViewMode: (mode: TimetableViewMode) => void;
  setAutoRearrangeEnabled: (enabled: boolean) => void;
  addSubject: (subject: Omit<Subject, 'id'>) => Subject;
  updateSubject: (id: string, partial: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;
  addRecurringSlot: (slot: Omit<RecurringSlot, 'id'>) => RecurringSlot;
  updateRecurringSlot: (id: string, partial: Partial<RecurringSlot>) => void;
  deleteRecurringSlot: (id: string) => void;
  createException: (
    exception: Omit<ScheduleException, 'id' | 'createdAt'>
  ) => ScheduleException;
  removeException: (exceptionId: string) => void;
  toggleSlotCompleted: (effectiveSlotId: string) => void;
  restoreBackupData: (
    subjects: Subject[],
    recurringSlots: RecurringSlot[],
    exceptions: ScheduleException[]
  ) => void;

  getScheduleForDate: (date: string) => DaySchedule;
  getNowAndNext: () => { nowSlot: EffectiveSlot | null; nextSlot: EffectiveSlot | null };
  getSubjectById: (id: string) => Subject | undefined;

  loadUserTimetable: (uid: string) => Promise<void>;
  resetWorkspace: () => void;
}

export const useTimetableStore = create<TimetableStoreState>((set, get) => ({
  activeUserId: null,
  subjects: [],
  recurringSlots: [],
  exceptions: [],
  selectedDate: getTodayDateString(),
  viewMode: 'day',
  autoRearrangeEnabled: true,
  completedSlotIds: {},

  setSelectedDate: (date) => set({ selectedDate: date }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setAutoRearrangeEnabled: (enabled) => set({ autoRearrangeEnabled: enabled }),

  getSubjectById: (id) => get().subjects.find((s) => s.id === id),

  addSubject: (newSub) => {
    const uid = get().activeUserId;
    const created: Subject = { ...newSub, id: `sub-${Date.now()}` };
    const subjects = [...get().subjects, created];
    set({ subjects });
    if (uid) {
      storage.setItem(`timewise_${uid}_subjects`, JSON.stringify(subjects));
      upsertUserSubdoc(uid, 'subjects', created.id, created);
    }
    return created;
  },

  updateSubject: (id, partial) => {
    const uid = get().activeUserId;
    const subjects = get().subjects.map((s) => (s.id === id ? { ...s, ...partial } : s));
    set({ subjects });
    if (uid) {
      storage.setItem(`timewise_${uid}_subjects`, JSON.stringify(subjects));
      const updated = subjects.find((s) => s.id === id);
      if (updated) upsertUserSubdoc(uid, 'subjects', id, updated);
    }
  },

  deleteSubject: (id) => {
    const uid = get().activeUserId;
    const subjects = get().subjects.filter((s) => s.id !== id);
    const recurringSlots = get().recurringSlots.filter((sl) => sl.subjectId !== id);
    set({ subjects, recurringSlots });
    if (uid) {
      storage.setItem(`timewise_${uid}_subjects`, JSON.stringify(subjects));
      storage.setItem(`timewise_${uid}_slots`, JSON.stringify(recurringSlots));
      deleteUserSubdoc(uid, 'subjects', id);
    }
  },

  addRecurringSlot: (newSlot) => {
    const uid = get().activeUserId;
    const created: RecurringSlot = { ...newSlot, id: `slot-${Date.now()}` };
    const recurringSlots = [...get().recurringSlots, created];
    set({ recurringSlots });
    if (uid) {
      storage.setItem(`timewise_${uid}_slots`, JSON.stringify(recurringSlots));
      upsertUserSubdoc(uid, 'recurring_slots', created.id, created);
    }
    return created;
  },

  updateRecurringSlot: (id, partial) => {
    const uid = get().activeUserId;
    const recurringSlots = get().recurringSlots.map((s) =>
      s.id === id ? { ...s, ...partial } : s
    );
    set({ recurringSlots });
    if (uid) {
      storage.setItem(`timewise_${uid}_slots`, JSON.stringify(recurringSlots));
      const updated = recurringSlots.find((s) => s.id === id);
      if (updated) upsertUserSubdoc(uid, 'recurring_slots', id, updated);
    }
  },

  deleteRecurringSlot: (id) => {
    const uid = get().activeUserId;
    const recurringSlots = get().recurringSlots.filter((s) => s.id !== id);
    set({ recurringSlots });
    if (uid) {
      storage.setItem(`timewise_${uid}_slots`, JSON.stringify(recurringSlots));
      deleteUserSubdoc(uid, 'recurring_slots', id);
    }
  },

  createException: (excData) => {
    const uid = get().activeUserId;
    const created: ScheduleException = {
      ...excData,
      id: `exc-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const exceptions = [...get().exceptions, created];
    set({ exceptions });
    if (uid) {
      storage.setItem(`timewise_${uid}_exceptions`, JSON.stringify(exceptions));
      upsertUserSubdoc(uid, 'schedule_exceptions', created.id, created);
    }
    return created;
  },

  removeException: (exceptionId) => {
    const uid = get().activeUserId;
    const exceptions = get().exceptions.filter((e) => e.id !== exceptionId);
    set({ exceptions });
    if (uid) {
      storage.setItem(`timewise_${uid}_exceptions`, JSON.stringify(exceptions));
      deleteUserSubdoc(uid, 'schedule_exceptions', exceptionId);
    }
  },

  toggleSlotCompleted: (effectiveSlotId) => {
    const current = { ...get().completedSlotIds };
    current[effectiveSlotId] = !current[effectiveSlotId];
    set({ completedSlotIds: current });
  },

  restoreBackupData: (subjects, recurringSlots, exceptions) => {
    const uid = get().activeUserId;
    set({ subjects, recurringSlots, exceptions });
    if (uid) {
      storage.setItem(`timewise_${uid}_subjects`, JSON.stringify(subjects));
      storage.setItem(`timewise_${uid}_slots`, JSON.stringify(recurringSlots));
      storage.setItem(`timewise_${uid}_exceptions`, JSON.stringify(exceptions));
    }
  },

  getScheduleForDate: (date) => {
    const { recurringSlots, exceptions, completedSlotIds, autoRearrangeEnabled } = get();
    const daySchedule = resolveScheduleForDate(date, recurringSlots, exceptions);
    const resolvedSlots = autoRearrangeEnabled
      ? autoRearrangeSlots(daySchedule.slots)
      : daySchedule.slots;
    const slots = resolvedSlots.map((slot) => ({
      ...slot,
      isCompleted: Boolean(completedSlotIds[slot.id]),
    }));
    return { ...daySchedule, slots };
  },

  getNowAndNext: () => {
    const today = getTodayDateString();
    const schedule = get().getScheduleForDate(today);
    return getNowAndNextSlots(schedule.slots, getCurrentMinutesOfDay());
  },

  loadUserTimetable: async (uid: string) => {
    set({ activeUserId: uid, subjects: [], recurringSlots: [], exceptions: [], completedSlotIds: {} });
    try {
      // Load local storage immediately (0ms) so UI renders without waiting on Firestore
      const [storedSubjects, storedSlots, storedExceptions] = await Promise.all([
        storage.getItem(`timewise_${uid}_subjects`),
        storage.getItem(`timewise_${uid}_slots`),
        storage.getItem(`timewise_${uid}_exceptions`),
      ]);

      set({
        subjects: storedSubjects ? JSON.parse(storedSubjects) : [],
        recurringSlots: storedSlots ? JSON.parse(storedSlots) : [],
        exceptions: storedExceptions ? JSON.parse(storedExceptions) : [],
      });

      // Hydrate from Firestore in background if available
      fetchUserTimetableFromFirestore(uid).then((remote) => {
        if (!remote) return;
        const hasRemoteData =
          remote.subjects.length > 0 ||
          remote.recurringSlots.length > 0 ||
          remote.exceptions.length > 0;
        if (hasRemoteData) {
          set({
            subjects: remote.subjects,
            recurringSlots: remote.recurringSlots,
            exceptions: remote.exceptions,
          });
        }
      });
    } catch (e) {
      console.warn('Error loading user timetable:', e);
    }
  },

  resetWorkspace: () => {
    set({
      activeUserId: null,
      subjects: [],
      recurringSlots: [],
      exceptions: [],
      completedSlotIds: {},
    });
  },
}));
