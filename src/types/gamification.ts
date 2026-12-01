export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  xpReward: number;
  coinReward: number;
  completed: boolean;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatar: string;
  xp: number;
  streak: number;
  level: number;
  isCurrentUser?: boolean;
}

export interface ShopItem {
  id: string;
  name: string;
  type: 'avatar' | 'badge' | 'sound' | 'theme_pack';
  cost: number;
  icon: string;
  description: string;
  owned: boolean;
}

export interface StudyBuddy {
  id: string;
  name: string;
  avatar: string;
  status: 'focusing' | 'in_class' | 'break' | 'offline';
  currentSubject?: string;
  streak: number;
}

export interface GamificationProfile {
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string; // 'YYYY-MM-DD'
  coins: number;
  badges: string[];
  selectedAvatar: string;
  lootBoxesAvailable: number;
  totalFocusMinutes: number;
  screenTimeMinutes: number;
}
