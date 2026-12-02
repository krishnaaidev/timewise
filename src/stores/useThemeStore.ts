import { create } from 'zustand';
import {
  AppTheme,
  CustomWallpaperConfig,
  FontStyle,
  LayoutDensity,
  LiveMotionPreset,
  MoodType,
  ThemeColors,
  ThemeId,
  ThemeMode,
} from '../types/theme';
import { DEFAULT_THEME_ID, THEMES } from '../constants/Colors';
import { storage } from '../services/storage';

export interface CharacterThemeMeta {
  id: LiveMotionPreset;
  name: string;
  subtitle: string;
  primary: string;
  accent: string;
  bgTint: string;
  surfaceTint: string;
  borderTint: string;
  textTint: string;
  textSecondaryTint: string;
  fontFamily: string;
  mode: 'dark' | 'light';
}

export const CHARACTER_LIVE_THEMES: CharacterThemeMeta[] = [
  { id: 'spiderman', name: 'Spider-Man NYC', subtitle: 'Web-Swinging Across Apartments', primary: '#E11D48', accent: '#3B82F6', bgTint: '#090E1A', surfaceTint: '#11192E', borderTint: '#263459', textTint: '#F8FAFC', textSecondaryTint: '#93C5FD', fontFamily: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif', mode: 'dark' },
  { id: 'marvel', name: 'Marvel Heroes', subtitle: 'Stark Tower, Shield & Repulsors', primary: '#DC2626', accent: '#F59E0B', bgTint: '#120A12', surfaceTint: '#1D111E', borderTint: '#3D223B', textTint: '#FFF1F2', textSecondaryTint: '#FCA5A5', fontFamily: '"Arial Black", "Segoe UI", system-ui, sans-serif', mode: 'dark' },
  { id: 'doraemon', name: 'Doraemon World', subtitle: 'Sky Clouds & Flying Copter', primary: '#0284C7', accent: '#FACC15', bgTint: '#EBF8FF', surfaceTint: '#FFFFFF', borderTint: '#BAE6FD', textTint: '#0C4A6E', textSecondaryTint: '#0369A1', fontFamily: '"Avenir Next", "Trebuchet MS", system-ui, sans-serif', mode: 'light' },
  { id: 'sinchan', name: 'Shinchan Vibes', subtitle: 'Neighborhood Rooftops & Stars', primary: '#EF4444', accent: '#F59E0B', bgTint: '#FFFBEB', surfaceTint: '#FFFFFF', borderTint: '#FDE68A', textTint: '#451A03', textSecondaryTint: '#B45309', fontFamily: '"Chalkboard SE", "Comic Sans MS", system-ui, sans-serif', mode: 'light' },
  { id: 'oggy', name: 'Oggy & Roaches', subtitle: 'Zany House & Bouncing Chaos', primary: '#2563EB', accent: '#84CC16', bgTint: '#0B132B', surfaceTint: '#142142', borderTint: '#263B6E', textTint: '#F0F9FF', textSecondaryTint: '#BEF264', fontFamily: '"Trebuchet MS", "Comic Sans MS", system-ui, sans-serif', mode: 'dark' },
  { id: 'cinderella', name: 'Cinderella Royal', subtitle: 'Castle Spires & Fairy Dust', primary: '#38BDF8', accent: '#C084FC', bgTint: '#0F172A', surfaceTint: '#182440', borderTint: '#2E436E', textTint: '#F0F9FF', textSecondaryTint: '#BAE6FD', fontFamily: 'Palatino, Georgia, serif', mode: 'dark' },
  { id: 'barbie', name: 'Barbie Dream', subtitle: 'Dreamhouse Pink & Sparkles', primary: '#DB2777', accent: '#F472B6', bgTint: '#FFF0F6', surfaceTint: '#FFFFFF', borderTint: '#FBCFE8', textTint: '#831843', textSecondaryTint: '#BE185D', fontFamily: '"Avenir Next", "Segoe UI", system-ui, sans-serif', mode: 'light' },
  { id: 'batman', name: 'Batman Gotham', subtitle: 'Gotham Skyline & Bat-Signal', primary: '#F59E0B', accent: '#64748B', bgTint: '#08090D', surfaceTint: '#12151E', borderTint: '#262C3D', textTint: '#FEF3C7', textSecondaryTint: '#94A3B8', fontFamily: '"Courier New", monospace', mode: 'dark' },
  { id: 'harry_potter', name: 'Harry Potter', subtitle: 'Hogwarts Towers & Golden Snitch', primary: '#B91C1C', accent: '#FBBF24', bgTint: '#140B0D', surfaceTint: '#211216', borderTint: '#45242B', textTint: '#FEF3C7', textSecondaryTint: '#FCD34D', fontFamily: 'Georgia, "Times New Roman", serif', mode: 'dark' },
  { id: 'wednesday', name: 'Wednesday', subtitle: 'Nevermore Moon & Ravens', primary: '#8B5CF6', accent: '#A1A1AA', bgTint: '#09090B', surfaceTint: '#141418', borderTint: '#2B2B36', textTint: '#F4F4F5', textSecondaryTint: '#C4B5FD', fontFamily: '"Palatino Linotype", Georgia, serif', mode: 'dark' },
];

interface ThemeStoreState {
  activeUserId: string | null;
  themeId: ThemeId;
  mode: ThemeMode;
  density: LayoutDensity;
  fontStyle: FontStyle;
  mood: MoodType;
  liveMotion: LiveMotionPreset;
  customWallpaper: CustomWallpaperConfig;
  autoSwitchEnabled: boolean;
  subjectSyncEnabled: boolean;
  activeSubjectColor: string | null;
  savedCustomThemes: AppTheme[];
  currentTheme: AppTheme;

  setThemeId: (id: ThemeId) => void;
  setMode: (mode: ThemeMode) => void;
  setDensity: (density: LayoutDensity) => void;
  setFontStyle: (font: FontStyle) => void;
  setMood: (mood: MoodType) => void;
  setLiveMotion: (preset: LiveMotionPreset) => void;
  applyCharacterLiveTheme: (presetId: LiveMotionPreset) => void;
  setCustomWallpaper: (cfg: Partial<CustomWallpaperConfig>) => void;
  setAutoSwitchEnabled: (enabled: boolean) => void;
  setSubjectSyncEnabled: (enabled: boolean) => void;
  setActiveSubjectColor: (color: string | null) => void;
  saveCustomTheme: (name: string, colors: Partial<ThemeColors>) => AppTheme;
  applyCustomTheme: (theme: AppTheme) => void;
  importThemeJson: (jsonStr: string) => { success: boolean; error?: string };
  exportCurrentThemeJson: () => string;
  loadSavedTheme: (uid?: string) => Promise<void>;
}

const MOOD_TINTS: Record<MoodType, string> = {
  focused: '#6366F1',
  calm: '#10B981',
  energetic: '#F97316',
  tired: '#8B5CF6',
  exam_mode: '#EF4444',
};

export const useThemeStore = create<ThemeStoreState>((set, get) => ({
  activeUserId: null,
  themeId: DEFAULT_THEME_ID,
  mode: 'light',
  density: 'comfortable',
  fontStyle: 'system',
  mood: 'focused',
  liveMotion: 'drift',
  customWallpaper: {
    uri: '',
    motion: 'ken_burns',
    opacity: 0.45,
  },
  autoSwitchEnabled: false,
  subjectSyncEnabled: false,
  activeSubjectColor: null,
  savedCustomThemes: [],
  currentTheme: THEMES[DEFAULT_THEME_ID],

  setThemeId: (id: ThemeId) => {
    const uid = get().activeUserId;
    const selected =
      id === 'custom'
        ? get().savedCustomThemes[0] || THEMES[DEFAULT_THEME_ID]
        : THEMES[id as Exclude<ThemeId, 'custom'>] || THEMES[DEFAULT_THEME_ID];
    set({ themeId: id, currentTheme: selected });
    storage.setItem('timewise_theme_id', id);
    if (uid) storage.setItem(`timewise_${uid}_theme_id`, id);
  },

  setMode: (mode: ThemeMode) => {
    set({ mode });
    if (mode === 'light' && get().currentTheme.mode === 'dark') {
      get().setThemeId('light');
    } else if (mode === 'dark' && get().currentTheme.mode === 'light') {
      get().setThemeId('midnight');
    }
    storage.setItem('timewise_theme_mode', mode);
  },

  setDensity: (density: LayoutDensity) => {
    set({ density });
    storage.setItem('timewise_density', density);
  },

  setFontStyle: (fontStyle: FontStyle) => {
    set({ fontStyle });
    storage.setItem('timewise_font_style', fontStyle);
  },

  setMood: (mood: MoodType) => {
    const current = get().currentTheme;
    const moodPrimary = MOOD_TINTS[mood];
    set({
      mood,
      currentTheme: {
        ...current,
        colors: {
          ...current.colors,
          highlight: moodPrimary,
        },
      },
    });
  },

  setLiveMotion: (liveMotion: LiveMotionPreset) => {
    const uid = get().activeUserId;
    set({ liveMotion });
    storage.setItem('timewise_live_motion', liveMotion);
    if (uid) storage.setItem(`timewise_${uid}_live_motion`, liveMotion);
  },

  applyCharacterLiveTheme: (presetId: LiveMotionPreset) => {
    const uid = get().activeUserId;
    const meta = CHARACTER_LIVE_THEMES.find((c) => c.id === presetId);
    if (!meta) {
      get().setLiveMotion(presetId);
      return;
    }
    const base = meta.mode === 'dark' ? THEMES.midnight : THEMES.light;
    const themed: AppTheme = {
      id: 'custom',
      name: meta.name,
      mode: meta.mode,
      fontFamily: meta.fontFamily,
      colors: {
        ...base.colors,
        background: meta.bgTint,
        surface: meta.surfaceTint,
        card: meta.surfaceTint,
        border: meta.borderTint,
        text: meta.textTint,
        textSecondary: meta.textSecondaryTint,
        primary: meta.primary,
        primaryAccent: meta.accent,
        accent: meta.accent,
        highlight: meta.primary,
      },
    };
    const nextSaved = [themed, ...get().savedCustomThemes.slice(0, 4)];
    set({
      liveMotion: presetId,
      themeId: 'custom',
      currentTheme: themed,
      savedCustomThemes: nextSaved,
    });
    storage.setItem('timewise_live_motion', presetId);
    storage.setItem('timewise_theme_id', 'custom');
    storage.setItem('timewise_custom_themes', JSON.stringify(nextSaved));
    if (uid) {
      storage.setItem(`timewise_${uid}_live_motion`, presetId);
      storage.setItem(`timewise_${uid}_theme_id`, 'custom');
      storage.setItem(`timewise_${uid}_custom_themes`, JSON.stringify(nextSaved));
    }
  },

  setCustomWallpaper: (cfg: Partial<CustomWallpaperConfig>) => {
    const next = { ...get().customWallpaper, ...cfg };
    set({
      customWallpaper: next,
      liveMotion: next.uri ? 'custom_wallpaper' : get().liveMotion,
    });
    storage.setItem('timewise_custom_wallpaper', JSON.stringify(next));
    if (next.uri) {
      storage.setItem('timewise_live_motion', 'custom_wallpaper');
    }
  },

  setAutoSwitchEnabled: (enabled: boolean) => {
    set({ autoSwitchEnabled: enabled });
    if (enabled) {
      const hour = new Date().getHours();
      const isNight = hour >= 19 || hour < 6;
      get().setThemeId(isNight ? 'midnight' : 'light');
    }
    storage.setItem('timewise_auto_switch', JSON.stringify(enabled));
  },

  setSubjectSyncEnabled: (enabled: boolean) => {
    set({ subjectSyncEnabled: enabled });
  },

  setActiveSubjectColor: (color: string | null) => {
    const { subjectSyncEnabled, currentTheme } = get();
    set({ activeSubjectColor: color });
    if (subjectSyncEnabled && color) {
      set({
        currentTheme: {
          ...currentTheme,
          colors: { ...currentTheme.colors, primary: color },
        },
      });
    }
  },

  saveCustomTheme: (name: string, overrides: Partial<ThemeColors>) => {
    const base = get().currentTheme;
    const custom: AppTheme = {
      id: 'custom',
      name: name || 'My Custom Theme',
      mode: base.mode,
      colors: {
        ...base.colors,
        ...overrides,
      },
    };
    const updated = [custom, ...get().savedCustomThemes.slice(0, 4)];
    set({
      themeId: 'custom',
      currentTheme: custom,
      savedCustomThemes: updated,
    });
    storage.setItem('timewise_custom_themes', JSON.stringify(updated));
    return custom;
  },

  applyCustomTheme: (theme: AppTheme) => {
    set({ themeId: 'custom', currentTheme: theme });
  },

  importThemeJson: (jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr) as AppTheme;
      if (!parsed.colors || !parsed.colors.background || !parsed.colors.primary) {
        return { success: false, error: 'Invalid TimeWise theme JSON format.' };
      }
      const imported: AppTheme = {
        ...parsed,
        id: 'custom',
        name: parsed.name || 'Imported Theme',
      };
      const updated = [imported, ...get().savedCustomThemes.slice(0, 4)];
      set({
        themeId: 'custom',
        currentTheme: imported,
        savedCustomThemes: updated,
      });
      storage.setItem('timewise_custom_themes', JSON.stringify(updated));
      return { success: true };
    } catch {
      return { success: false, error: 'Could not parse JSON string.' };
    }
  },

  exportCurrentThemeJson: () => {
    return JSON.stringify(get().currentTheme, null, 2);
  },

  loadSavedTheme: async (uid?: string) => {
    if (uid) set({ activeUserId: uid });
    const prefix = uid ? `timewise_${uid}_` : 'timewise_';
    try {
      const savedTheme = (await storage.getItem(`${prefix}theme_id`)) as ThemeId | null;
      const savedMode = (await storage.getItem('timewise_theme_mode')) as ThemeMode | null;
      const savedDensity = (await storage.getItem('timewise_density')) as LayoutDensity | null;
      const savedFont = (await storage.getItem('timewise_font_style')) as FontStyle | null;
      const savedMotion = (await storage.getItem(`${prefix}live_motion`)) as LiveMotionPreset | null;
      const savedCustoms = await storage.getItem(`${prefix}custom_themes`);
      const savedWallpaper = await storage.getItem('timewise_custom_wallpaper');

      if (savedCustoms) {
        const parsedCustoms = JSON.parse(savedCustoms) as AppTheme[];
        set({ savedCustomThemes: parsedCustoms });
      }
      if (savedWallpaper) {
        set({ customWallpaper: JSON.parse(savedWallpaper) });
      }
      if (savedTheme && savedTheme !== 'custom' && THEMES[savedTheme]) {
        set({ themeId: savedTheme, currentTheme: THEMES[savedTheme] });
      } else if (savedTheme === 'custom' && savedCustoms) {
        const parsed = JSON.parse(savedCustoms) as AppTheme[];
        if (parsed[0]) set({ themeId: 'custom', currentTheme: parsed[0] });
      }
      if (savedMode) set({ mode: savedMode });
      if (savedDensity) set({ density: savedDensity });
      if (savedFont) set({ fontStyle: savedFont });
      if (savedMotion) set({ liveMotion: savedMotion });
    } catch (e) {
      console.warn('Failed loading theme preferences:', e);
    }
  },
}));
