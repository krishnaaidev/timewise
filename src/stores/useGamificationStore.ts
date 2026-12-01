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

interface GamificationStoreState {
  profile: GamificationProfile;
  challenges: DailyChallenge[];
  leaderboard: LeaderboardEntry[];
  shopItems: ShopItem[];
  studyBuddies: StudyBuddy[];
  focusLogs: FocusSessionLog[];

  addXp: (amount: number, reason?: string) => void;
  recordFocusSession: (subjectId: string, durationMinutes: number, mode: FocusSessionLog['mode']) => void;
  recordDailyActivity: () => void;
  openLootBox: () => { rewardText: string; coins: number; xp: number } | null;
  purchaseShopItem: (itemId: string) => boolean;
  incrementChallenge: (challengeId: string, amount?: number) => void;
  loadGamification: () => Promise<void>;
}

const INITIAL_PROFILE: GamificationProfile = {
  xp: 1250,
  level: 3,
  currentStreak: 5,
  longestStreak: 14,
  lastActiveDate: getTodayDateString(),
  coins: 180,
  badges: ['Early Bird', 'First Focus', 'Consistency Master', 'Zero-Miss Week'],
  selectedAvatar: '🎓',
  lootBoxesAvailable: 2,
  totalFocusMinutes: 420,
  screenTimeMinutes: 135,
};

const INITIAL_CHALLENGES: DailyChallenge[] = [
  {
    id: 'ch-1',
    title: 'Deep Focus Explorer',
    description: 'Complete 2 Hourglass focus sessions today',
    target: 2,
    progress: 1,
    xpReward: 100,
    coinReward: 25,
    completed: false,
  },
  {
    id: 'ch-2',
    title: 'Timetable Pro',
    description: 'Mark 3 scheduled classes as completed',
    target: 3,
    progress: 2,
    xpReward: 75,
    coinReward: 15,
    completed: false,
  },
  {
    id: 'ch-3',
    title: 'Wellness Balance',
    description: 'Complete a Break or Exercise slot',
    target: 1,
    progress: 0,
    xpReward: 50,
    coinReward: 10,
    completed: false,
  },
];

const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'lb-1', name: 'Aarav Sharma', avatar: '🚀', xp: 1680, streak: 11, level: 4 },
  { id: 'lb-2', name: 'Suman Krishna (You)', avatar: '🎓', xp: 1250, streak: 5, level: 3, isCurrentUser: true },
  { id: 'lb-3', name: 'Priya Patel', avatar: '⚡', xp: 1120, streak: 7, level: 3 },
  { id: 'lb-4', name: 'Rohan Verma', avatar: '🦉', xp: 890, streak: 4, level: 2 },
];

const INITIAL_SHOP: ShopItem[] = [
  { id: 'shop-1', name: 'Cyber Owl Avatar', type: 'avatar', cost: 80, icon: '🦉', description: 'Wise night-owl study mascot', owned: false },
  { id: 'shop-2', name: 'Rocket Scholar', type: 'avatar', cost: 120, icon: '🚀', description: 'High-velocity exam prep avatar', owned: false },
  { id: 'shop-3', name: 'Zen Lotus Badge', type: 'badge', cost: 60, icon: '🪷', description: 'Calm & mindful study badge', owned: false },
  { id: 'shop-4', name: 'Lo-Fi Rain Pack', type: 'sound', cost: 100, icon: '🌧️', description: 'Unlocks deep rain ambient chimes', owned: true },
];

const INITIAL_BUDDIES: StudyBuddy[] = [
  { id: 'b-1', name: 'Aarav Sharma', avatar: '🚀', status: 'focusing', currentSubject: 'DAA', streak: 11 },
  { id: 'b-2', name: 'Priya Patel', avatar: '⚡', status: 'in_class', currentSubject: 'DBMS', streak: 7 },
  { id: 'b-3', name: 'Rohan Verma', avatar: '🦉', status: 'break', streak: 4 },
];

export const useGamificationStore = create<GamificationStoreState>((set, get) => ({
  profile: INITIAL_PROFILE,
  challenges: INITIAL_CHALLENGES,
  leaderboard: INITIAL_LEADERBOARD,
  shopItems: INITIAL_SHOP,
  studyBuddies: INITIAL_BUDDIES,
  focusLogs: [
    {
      id: 'log-seed-1',
      date: getTodayDateString(),
      subjectId: 'sub-cs',
      durationMinutes: 50,
      mode: 'deep',
      xpEarned: 100,
      completedAt: new Date().toISOString(),
    },
    {
      id: 'log-seed-2',
      date: getTodayDateString(),
      subjectId: 'sub-algo',
      durationMinutes: 25,
      mode: 'pomodoro',
      xpEarned: 50,
      completedAt: new Date().toISOString(),
    },
  ],

  addXp: (amount: number) => {
    const current = get().profile;
    const newXp = current.xp + amount;
    const newLevel = Math.floor(newXp / 500) + 1;
    const updated: GamificationProfile = {
      ...current,
      xp: newXp,
      level: newLevel,
      coins: current.coins + Math.floor(amount / 5),
    };
    const updatedLeaderboard = get()
      .leaderboard.map((entry) =>
        entry.isCurrentUser ? { ...entry, xp: newXp, level: newLevel } : entry
      )
      .sort((a, b) => b.xp - a.xp);

    set({ profile: updated, leaderboard: updatedLeaderboard });
    storage.setItem('timewise_gamification', JSON.stringify(updated));
  },

  recordFocusSession: (subjectId, durationMinutes, mode) => {
    const xpEarned = Math.max(15, durationMinutes * 2);
    const log: FocusSessionLog = {
      id: `flog-${Date.now()}`,
      date: getTodayDateString(),
      subjectId,
      durationMinutes,
      mode,
      xpEarned,
      completedAt: new Date().toISOString(),
    };
    const current = get().profile;
    set({
      focusLogs: [log, ...get().focusLogs],
      profile: {
        ...current,
        totalFocusMinutes: current.totalFocusMinutes + durationMinutes,
      },
    });
    get().addXp(xpEarned, 'Focus Session');
    get().incrementChallenge('ch-1', 1);
  },

  recordDailyActivity: () => {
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
    storage.setItem('timewise_gamification', JSON.stringify(updated));
  },

  openLootBox: () => {
    const current = get().profile;
    if (current.lootBoxesAvailable <= 0) return null;

    const bonusCoins = 30 + Math.floor(Math.random() * 40);
    const bonusXp = 50 + Math.floor(Math.random() * 50);
    const updated: GamificationProfile = {
      ...current,
      lootBoxesAvailable: current.lootBoxesAvailable - 1,
      coins: current.coins + bonusCoins,
      xp: current.xp + bonusXp,
      level: Math.floor((current.xp + bonusXp) / 500) + 1,
    };
    set({ profile: updated });
    storage.setItem('timewise_gamification', JSON.stringify(updated));
    return {
      rewardText: `Mystery Box Unlocked! +${bonusXp} XP & +${bonusCoins} Coins`,
      coins: bonusCoins,
      xp: bonusXp,
    };
  },

  purchaseShopItem: (itemId: string) => {
    const current = get().profile;
    const item = get().shopItems.find((i) => i.id === itemId);
    if (!item || item.owned || current.coins < item.cost) return false;

    const updatedShop = get().shopItems.map((i) =>
      i.id === itemId ? { ...i, owned: true } : i
    );
    const updatedProfile: GamificationProfile = {
      ...current,
      coins: current.coins - item.cost,
      selectedAvatar: item.type === 'avatar' ? item.icon : current.selectedAvatar,
      badges: item.type === 'badge' ? [...current.badges, item.name] : current.badges,
    };

    set({ profile: updatedProfile, shopItems: updatedShop });
    storage.setItem('timewise_gamification', JSON.stringify(updatedProfile));
    return true;
  },

  incrementChallenge: (challengeId: string, amount = 1) => {
    const updated = get().challenges.map((ch) => {
      if (ch.id !== challengeId || ch.completed) return ch;
      const nextProg = Math.min(ch.target, ch.progress + amount);
      const isDone = nextProg >= ch.target;
      if (isDone) {
        get().addXp(ch.xpReward);
      }
      return { ...ch, progress: nextProg, completed: isDone };
    });
    set({ challenges: updated });
  },

  loadGamification: async () => {
    try {
      const data = await storage.getItem('timewise_gamification');
      if (data) {
        const parsed = JSON.parse(data);
        set({ profile: { ...INITIAL_PROFILE, ...parsed } });
      }
    } catch (e) {
      console.warn('Failed to load gamification profile:', e);
    }
  },
}));
