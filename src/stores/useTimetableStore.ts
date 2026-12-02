import { create } from 'zustand';
import {
  Subject,
  RecurringSlot,
  ScheduleException,
  EffectiveSlot,
  DaySchedule,
  TimetableViewMode,
} from '../types/timetable';
import { WorkspaceMode } from '../types/auth';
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
  activeWorkspaceMode: WorkspaceMode;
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

  loadUserTimetable: (uid: string, mode?: WorkspaceMode) => Promise<void>;
  resetWorkspace: () => void;
}

function getScopeKey(uid: string, mode: WorkspaceMode): string {
  return mode === 'college' ? uid : `${uid}_${mode}`;
}

export const useTimetableStore = create<TimetableStoreState>((set, get) => ({
  activeUserId: null,
  activeWorkspaceMode: 'college',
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
    const mode = get().activeWorkspaceMode;
    const created: Subject = { ...newSub, id: `sub-${Date.now()}` };
    const subjects = [...get().subjects, created];
    set({ subjects });
    if (uid) {
      const scope = getScopeKey(uid, mode);
      storage.setItem(`timewise_${scope}_subjects`, JSON.stringify(subjects));
      if (mode === 'college') upsertUserSubdoc(uid, 'subjects', created.id, created);
    }
    return created;
  },

  updateSubject: (id, partial) => {
    const uid = get().activeUserId;
    const mode = get().activeWorkspaceMode;
    const subjects = get().subjects.map((s) => (s.id === id ? { ...s, ...partial } : s));
    set({ subjects });
    if (uid) {
      const scope = getScopeKey(uid, mode);
      storage.setItem(`timewise_${scope}_subjects`, JSON.stringify(subjects));
      const updated = subjects.find((s) => s.id === id);
      if (updated && mode === 'college') upsertUserSubdoc(uid, 'subjects', id, updated);
    }
  },

  deleteSubject: (id) => {
    const uid = get().activeUserId;
    const mode = get().activeWorkspaceMode;
    const subjects = get().subjects.filter((s) => s.id !== id);
    const recurringSlots = get().recurringSlots.filter((sl) => sl.subjectId !== id);
    set({ subjects, recurringSlots });
    if (uid) {
      const scope = getScopeKey(uid, mode);
      storage.setItem(`timewise_${scope}_subjects`, JSON.stringify(subjects));
      storage.setItem(`timewise_${scope}_slots`, JSON.stringify(recurringSlots));
      if (mode === 'college') deleteUserSubdoc(uid, 'subjects', id);
    }
  },

  addRecurringSlot: (newSlot) => {
    const uid = get().activeUserId;
    const mode = get().activeWorkspaceMode;
    const created: RecurringSlot = { ...newSlot, id: `slot-${Date.now()}` };
    const recurringSlots = [...get().recurringSlots, created];
    set({ recurringSlots });
    if (uid) {
      const scope = getScopeKey(uid, mode);
      storage.setItem(`timewise_${scope}_slots`, JSON.stringify(recurringSlots));
      if (mode === 'college') upsertUserSubdoc(uid, 'recurring_slots', created.id, created);
    }
    return created;
  },

  updateRecurringSlot: (id, partial) => {
    const uid = get().activeUserId;
    const mode = get().activeWorkspaceMode;
    const recurringSlots = get().recurringSlots.map((s) =>
      s.id === id ? { ...s, ...partial } : s
    );
    set({ recurringSlots });
    if (uid) {
      const scope = getScopeKey(uid, mode);
      storage.setItem(`timewise_${scope}_slots`, JSON.stringify(recurringSlots));
      const updated = recurringSlots.find((s) => s.id === id);
      if (updated && mode === 'college') upsertUserSubdoc(uid, 'recurring_slots', id, updated);
    }
  },

  deleteRecurringSlot: (id) => {
    const uid = get().activeUserId;
    const mode = get().activeWorkspaceMode;
    const recurringSlots = get().recurringSlots.filter((s) => s.id !== id);
    set({ recurringSlots });
    if (uid) {
      const scope = getScopeKey(uid, mode);
      storage.setItem(`timewise_${scope}_slots`, JSON.stringify(recurringSlots));
      if (mode === 'college') deleteUserSubdoc(uid, 'recurring_slots', id);
    }
  },

  createException: (excData) => {
    const uid = get().activeUserId;
    const mode = get().activeWorkspaceMode;
    const created: ScheduleException = {
      ...excData,
      id: `exc-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const exceptions = [...get().exceptions, created];
    set({ exceptions });
    if (uid) {
      const scope = getScopeKey(uid, mode);
      storage.setItem(`timewise_${scope}_exceptions`, JSON.stringify(exceptions));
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
    const uid = get().activeUserId;
    const current = { ...get().completedSlotIds };
    current[effectiveSlotId] = !current[effectiveSlotId];
    set({ completedSlotIds: current });
    if (uid) {
      storage.setItem(`timewise_${uid}_completed`, JSON.stringify(current));
    }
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

  loadUserTimetable: async (uid: string, mode: WorkspaceMode = 'college') => {
    const scope = getScopeKey(uid, mode);
    set({
      activeUserId: uid,
      activeWorkspaceMode: mode,
      subjects: [],
      recurringSlots: [],
      exceptions: [],
      completedSlotIds: {},
    });
    try {
      const [storedSubjects, storedSlots, storedExceptions, storedCompleted] = await Promise.all([
        storage.getItem(`timewise_${scope}_subjects`),
        storage.getItem(`timewise_${scope}_slots`),
        storage.getItem(`timewise_${scope}_exceptions`),
        storage.getItem(`timewise_${scope}_completed`),
      ]);

      const localSubjects: Subject[] = storedSubjects ? JSON.parse(storedSubjects) : [];
      const localSlots: RecurringSlot[] = storedSlots ? JSON.parse(storedSlots) : [];
      const localExceptions: ScheduleException[] = storedExceptions ? JSON.parse(storedExceptions) : [];
      const localCompleted: Record<string, boolean> = storedCompleted ? JSON.parse(storedCompleted) : {};

      set({
        subjects: localSubjects,
        recurringSlots: localSlots,
        exceptions: localExceptions,
        completedSlotIds: localCompleted,
      });

      if (mode === 'college') {
        // Merge remote Firestore data with local data by ID so neither side ever overwrites/loses items
        fetchUserTimetableFromFirestore(uid).then((remote) => {
          if (!remote || get().activeWorkspaceMode !== mode) return;
          const mergeById = <T extends { id: string }>(localArr: T[], remoteArr: T[]): T[] => {
            const map = new Map<string, T>();
            for (const item of localArr) map.set(item.id, item);
            for (const item of remoteArr) map.set(item.id, item);
            return Array.from(map.values());
          };

          const mergedSubjects = mergeById(localSubjects, remote.subjects);
          const mergedSlots = mergeById(localSlots, remote.recurringSlots);
          const mergedExceptions = mergeById(localExceptions, remote.exceptions);

          set({
            subjects: mergedSubjects,
            recurringSlots: mergedSlots,
            exceptions: mergedExceptions,
          });

          storage.setItem(`timewise_${scope}_subjects`, JSON.stringify(mergedSubjects));
          storage.setItem(`timewise_${scope}_slots`, JSON.stringify(mergedSlots));
          storage.setItem(`timewise_${scope}_exceptions`, JSON.stringify(mergedExceptions));
        });
      }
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
