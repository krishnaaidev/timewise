import { create } from 'zustand';
import { ExamCountdown } from '../types/timetable';

interface FocusStoreState {
  isRunning: boolean;
  timeLeftSeconds: number;
  totalDurationSeconds: number;
  selectedSubjectId: string;
  pomodoroCycle: number; // 1..4
  isBreakMode: boolean;
  activeSoundscape: 'none' | 'rain' | 'white_noise' | 'lofi' | 'library';
  exams: ExamCountdown[];

  startTimer: (durationSeconds?: number, subjectId?: string) => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  tick: () => boolean; // returns true if completed this tick
  setSubjectId: (id: string) => void;
  setDurationMinutes: (mins: number) => void;
  setSoundscape: (sound: FocusStoreState['activeSoundscape']) => void;
  addExam: (exam: Omit<ExamCountdown, 'id'>) => void;
  removeExam: (id: string) => void;
}

const SEED_EXAMS: ExamCountdown[] = [
  {
    id: 'exam-1',
    title: 'Computer Networks Viva',
    subjectId: 'sub-cs',
    date: '2026-12-05',
    time: '10:00',
    type: 'viva',
    room: 'Lab 301',
  },
  {
    id: 'exam-2',
    title: 'DAA Mid-Sem Exam',
    subjectId: 'sub-algo',
    date: '2026-12-10',
    time: '09:30',
    type: 'exam',
    room: 'Exam Hall A',
  },
];

export const useFocusStore = create<FocusStoreState>((set, get) => ({
  isRunning: false,
  timeLeftSeconds: 25 * 60,
  totalDurationSeconds: 25 * 60,
  selectedSubjectId: 'sub-cs',
  pomodoroCycle: 1,
  isBreakMode: false,
  activeSoundscape: 'none',
  exams: SEED_EXAMS,

  startTimer: (durationSeconds, subjectId) => {
    const state = get();
    set({
      isRunning: true,
      totalDurationSeconds: durationSeconds ?? state.totalDurationSeconds,
      timeLeftSeconds: durationSeconds ?? (state.timeLeftSeconds > 0 ? state.timeLeftSeconds : state.totalDurationSeconds),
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

  addExam: (exam) =>
    set({
      exams: [...get().exams, { ...exam, id: `exam-${Date.now()}` }],
    }),

  removeExam: (id) =>
    set({
      exams: get().exams.filter((e) => e.id !== id),
    }),
}));
