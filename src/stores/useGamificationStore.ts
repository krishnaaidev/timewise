import { create } from 'zustand';
import {
  DailyChallenge,
  GamificationProfile,
  LeaderboardEntry,
  ShopItem,
  StudyBuddy,
} from '../types/gamification';
import { FocusSessionLog } from '../types/timetable';
import { storage } from '../services/storage';
import { getTodayDateString } from '../utils/time';
import { upsertUserSubdoc } from '../services/firestoreSync';

export interface DailyUsageEntry {
  minutes: number;
  actions: number;
}

interface GamificationStoreState {
  activeUserId: string | null;
  profile: GamificationProfile;
  challenges: DailyChallenge[];
  leaderboard: LeaderboardEntry[];
  shopItems: ShopItem[];
  studyBuddies: StudyBuddy[];
  focusLogs: FocusSessionLog[];
  dailyActivity: Record<string, DailyUsageEntry>;

  addXp: (amount: number, reason?: string) => void;
  recordFocusSession: (subjectId: string, durationMinutes: number, mode: FocusSessionLog['mode']) => void;
  recordDailyActivity: () => void;
  openLootBox: () => { rewardText: string; coins: number; xp: number } | null;
  purchaseShopItem: (itemId: string) => boolean;
  incrementChallenge: (challengeId: string, amount?: number) => void;
  loadUserGamification: (uid: string, userName?: string) => Promise<void>;
  resetGamification: () => void;
}

const BLANK_PROFILE: GamificationProfile = {
  xp: 0,
  level: 1,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: '',
  coins: 0,
  badges: [],
  selectedAvatar: 'S',
  lootBoxesAvailable: 0,
  totalFocusMinutes: 0,
  screenTimeMinutes: 0,
};

const DEFAULT_CHALLENGES: DailyChallenge[] = [
  {
    id: 'ch-1',
    title: 'First Focus Session',
    description: 'Complete 1 focus timer session today',
    target: 1,
    progress: 0,
    xpReward: 50,
    coinReward: 15,
    completed: false,
  },
  {
    id: 'ch-2',
    title: 'Daily Schedule Check',
    description: 'Complete 3 scheduled classes today',
    target: 3,
    progress: 0,
    xpReward: 75,
    coinReward: 20,
    completed: false,
  },
];

const DEFAULT_SHOP: ShopItem[] = [
  { id: 'shop-1', name: 'Midnight Badge', type: 'badge', cost: 40, icon: '★', description: 'Night-owl study milestone', owned: false },
  { id: 'shop-2', name: 'Deep Focus Crown', type: 'badge', cost: 100, icon: '♛', description: '100+ minutes deep work badge', owned: false },
];

export const useGamificationStore = create<GamificationStoreState>((set, get) => ({
  activeUserId: null,
  profile: BLANK_PROFILE,
  challenges: DEFAULT_CHALLENGES,
  leaderboard: [],
  shopItems: DEFAULT_SHOP,
  studyBuddies: [],
  focusLogs: [],
  dailyActivity: {},

  addXp: (amount: number, reason?: string) => {
    const uid = get().activeUserId;
    const current = get().profile;
    const newXp = current.xp + amount;
    const newLevel = Math.floor(newXp / 500) + 1;
    const updated: GamificationProfile = {
      ...current,
      xp: newXp,
      level: newLevel,
      coins: current.coins + Math.floor(amount / 5),
    };
    const today = getTodayDateString();
    const prevDay = get().dailyActivity[today] || { minutes: 0, actions: 0 };
    const nextActivity: Record<string, DailyUsageEntry> = {
      ...get().dailyActivity,
      [today]: {
        minutes: prevDay.minutes + (reason === 'Slot Completed' ? 15 : 0),
        actions: prevDay.actions + 1,
      },
    };
    set({ profile: updated, dailyActivity: nextActivity });
    if (uid) {
      storage.setItem(`timewise_${uid}_gamification`, JSON.stringify(updated));
      storage.setItem(`timewise_${uid}_activity`, JSON.stringify(nextActivity));
    }
    get().recordDailyActivity();
  },

  recordFocusSession: (subjectId, durationMinutes, mode) => {
    const uid = get().activeUserId;
    const xpEarned = Math.max(15, durationMinutes * 2);
    const log: FocusSessionLog = {
      id: `flog-${Date.now()}`,
      date: getTodayDateString(),
      subjectId: subjectId || 'general',
      durationMinutes,
      mode,
      xpEarned,
      completedAt: new Date().toISOString(),
    };
    const current = get().profile;
    const today = getTodayDateString();
    const prevDay = get().dailyActivity[today] || { minutes: 0, actions: 0 };
    const nextActivity: Record<string, DailyUsageEntry> = {
      ...get().dailyActivity,
      [today]: {
        minutes: prevDay.minutes + durationMinutes,
        actions: prevDay.actions + 1,
      },
    };
    set({
      focusLogs: [log, ...get().focusLogs],
      dailyActivity: nextActivity,
      profile: {
        ...current,
        totalFocusMinutes: current.totalFocusMinutes + durationMinutes,
      },
    });
    if (uid) {
      storage.setItem(`timewise_${uid}_activity`, JSON.stringify(nextActivity));
      upsertUserSubdoc(uid, 'focus_sessions', log.id, log);
    }
    get().recordDailyActivity();
    get().addXp(xpEarned, 'Focus Session');
    get().incrementChallenge('ch-1', 1);
  },

  recordDailyActivity: () => {
    const uid = get().activeUserId;
    const today = getTodayDateString();
    const current = get().profile;
    if (current.lastActiveDate === today) return;

    const updated: GamificationProfile = {
      ...current,
      currentStreak: current.currentStreak + 1,
      longestStreak: Math.max(current.longestStreak, current.currentStreak + 1),
      lastActiveDate: today,
    };
    set({ profile: updated });
    if (uid) {
      storage.setItem(`timewise_${uid}_gamification`, JSON.stringify(updated));
    }
  },

  openLootBox: () => {
    const uid = get().activeUserId;
    const current = get().profile;
    if (current.lootBoxesAvailable <= 0) return null;

    const bonusCoins = 25;
    const bonusXp = 50;
    const updated: GamificationProfile = {
      ...current,
      lootBoxesAvailable: current.lootBoxesAvailable - 1,
      coins: current.coins + bonusCoins,
      xp: current.xp + bonusXp,
      level: Math.floor((current.xp + bonusXp) / 500) + 1,
    };
    set({ profile: updated });
    if (uid) {
      storage.setItem(`timewise_${uid}_gamification`, JSON.stringify(updated));
    }
    return {
      rewardText: `Unlocked +${bonusXp} XP & +${bonusCoins} Coins`,
      coins: bonusCoins,
      xp: bonusXp,
    };
  },

  purchaseShopItem: (itemId: string) => {
    const uid = get().activeUserId;
    const current = get().profile;
    const item = get().shopItems.find((i) => i.id === itemId);
    if (!item || item.owned || current.coins < item.cost) return false;

    const updatedShop = get().shopItems.map((i) =>
      i.id === itemId ? { ...i, owned: true } : i
    );
    const updatedProfile: GamificationProfile = {
      ...current,
      coins: current.coins - item.cost,
      badges: item.type === 'badge' ? [...current.badges, item.name] : current.badges,
    };

    set({ profile: updatedProfile, shopItems: updatedShop });
    if (uid) {
      storage.setItem(`timewise_${uid}_gamification`, JSON.stringify(updatedProfile));
    }
    return true;
  },

  incrementChallenge: (challengeId: string, amount = 1) => {
    const updated = get().challenges.map((ch) => {
      if (ch.id !== challengeId || ch.completed) return ch;
      const nextProg = Math.min(ch.target, ch.progress + amount);
      const isDone = nextProg >= ch.target;
      if (isDone) get().addXp(ch.xpReward);
      return { ...ch, progress: nextProg, completed: isDone };
    });
    set({ challenges: updated });
  },

  loadUserGamification: async (uid: string, userName = 'You') => {
    set({
      activeUserId: uid,
      profile: { ...BLANK_PROFILE, selectedAvatar: userName[0]?.toUpperCase() || 'U' },
      dailyActivity: {},
    });
    try {
      const [data, activityRaw] = await Promise.all([
        storage.getItem(`timewise_${uid}_gamification`),
        storage.getItem(`timewise_${uid}_activity`),
      ]);
      if (data) {
        set({ profile: { ...BLANK_PROFILE, ...JSON.parse(data) } });
      }
      if (activityRaw) {
        set({ dailyActivity: JSON.parse(activityRaw) });
      }
    } catch (e) {
      console.warn('Failed loading user gamification:', e);
    }
  },

  resetGamification: () => {
    set({
      activeUserId: null,
      profile: BLANK_PROFILE,
      challenges: DEFAULT_CHALLENGES,
      focusLogs: [],
      dailyActivity: {},
    });
  },
}));
