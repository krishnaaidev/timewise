export type ThemeId =
  | 'midnight'
  | 'nord'
  | 'cyberpunk'
  | 'matcha'
  | 'sunset'
  | 'light'
  | 'dark'
  | 'dracula'
  | 'paper'
  | 'ocean'
  | 'custom';

export type ThemeMode = 'dark' | 'light' | 'auto';
export type LayoutDensity = 'compact' | 'comfortable' | 'relaxed';
export type FontStyle = 'system' | 'rounded' | 'mono' | 'serif' | 'dyslexic';
export type MoodType = 'focused' | 'calm' | 'energetic' | 'tired' | 'exam_mode';

export type LiveMotionPreset =
  | 'static'
  | 'drift'
  | 'waves'
  | 'constellation'
  | 'spiderman'
  | 'marvel'
  | 'doraemon'
  | 'sinchan'
  | 'oggy'
  | 'cinderella'
  | 'barbie'
  | 'batman'
  | 'harry_potter'
  | 'wednesday'
  | 'custom_wallpaper';

export interface CustomWallpaperConfig {
  uri: string;
  motion: 'ken_burns' | 'float' | 'static';
  opacity: number; // 0.15 to 0.75
}

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceLight: string;
  card: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryAccent: string;
  accent: string;
  success: string;
  warning: string;
  error: string;
  sand: string;
  highlight: string;
}

export interface AppTheme {
  id: ThemeId;
  name: string;
  mode: 'dark' | 'light';
  fontFamily?: string;
  colors: ThemeColors;
  isSeasonal?: boolean;
}
