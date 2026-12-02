import { create } from 'zustand';
import { ExamCountdown } from '../types/timetable';
import { storage } from '../services/storage';
import { deleteUserSubdoc, upsertUserSubdoc } from '../services/firestoreSync';
import { AmbientSoundType } from '../services/soundService';

interface FocusStoreState {
  activeUserId: string | null;
  isRunning: boolean;
  timeLeftSeconds: number;
  totalDurationSeconds: number;
  selectedSubjectId: string;
  pomodoroCycle: number;
  isBreakMode: boolean;
  activeSoundscape: AmbientSoundType;
  exams: ExamCountdown[];

  startTimer: (durationSeconds?: number, subjectId?: string) => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  tick: () => boolean;
  setSubjectId: (id: string) => void;
  setDurationMinutes: (mins: number) => void;
  setSoundscape: (sound: FocusStoreState['activeSoundscape']) => void;
  addExam: (exam: Omit<ExamCountdown, 'id'>) => void;
  removeExam: (id: string) => void;
  loadUserFocus: (uid: string) => Promise<void>;
  resetFocus: () => void;
}

export const useFocusStore = create<FocusStoreState>((set, get) => ({
  activeUserId: null,
  isRunning: false,
  timeLeftSeconds: 25 * 60,
  totalDurationSeconds: 25 * 60,
  selectedSubjectId: '',
  pomodoroCycle: 1,
  isBreakMode: false,
  activeSoundscape: 'none',
  exams: [],

  startTimer: (durationSeconds, subjectId) => {
    const state = get();
    set({
      isRunning: true,
      totalDurationSeconds: durationSeconds ?? state.totalDurationSeconds,
      timeLeftSeconds:
        durationSeconds ??
        (state.timeLeftSeconds > 0 ? state.timeLeftSeconds : state.totalDurationSeconds),
      selectedSubjectId: subjectId ?? state.selectedSubjectId,
    });
  },

  pauseTimer: () => set({ isRunning: false }),

  resetTimer: () => {
    const total = get().totalDurationSeconds;
    set({ isRunning: false, timeLeftSeconds: total });
  },

  tick: () => {
    const { isRunning, timeLeftSeconds } = get();
    if (!isRunning) return false;
    if (timeLeftSeconds <= 1) {
      set({ isRunning: false, timeLeftSeconds: 0 });
      return true;
    }
    set({ timeLeftSeconds: timeLeftSeconds - 1 });
    return false;
  },

  setSubjectId: (id) => set({ selectedSubjectId: id }),

  setDurationMinutes: (mins) =>
    set({
      isRunning: false,
      totalDurationSeconds: mins * 60,
      timeLeftSeconds: mins * 60,
    }),

  setSoundscape: (activeSoundscape) => set({ activeSoundscape }),

  addExam: (exam) => {
    const uid = get().activeUserId;
    const created: ExamCountdown = { ...exam, id: `exam-${Date.now()}` };
    const exams = [...get().exams, created];
    set({ exams });
    if (uid) {
      storage.setItem(`timewise_${uid}_exams`, JSON.stringify(exams));
      upsertUserSubdoc(uid, 'exams', created.id, created);
    }
  },

  removeExam: (id) => {
    const uid = get().activeUserId;
    const exams = get().exams.filter((e) => e.id !== id);
    set({ exams });
    if (uid) {
      storage.setItem(`timewise_${uid}_exams`, JSON.stringify(exams));
      deleteUserSubdoc(uid, 'exams', id);
    }
  },

  loadUserFocus: async (uid: string) => {
    set({ activeUserId: uid, exams: [], isRunning: false });
    try {
      const stored = await storage.getItem(`timewise_${uid}_exams`);
      if (stored) set({ exams: JSON.parse(stored) });
    } catch {
      // Ignore
    }
  },

  resetFocus: () => {
    set({ activeUserId: null, isRunning: false, exams: [], selectedSubjectId: '' });
  },
}));
