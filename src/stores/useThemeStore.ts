import { create } from 'zustand';
import {
  AppTheme,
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

interface ThemeStoreState {
  themeId: ThemeId;
  mode: ThemeMode;
  density: LayoutDensity;
  fontStyle: FontStyle;
  mood: MoodType;
  liveMotion: LiveMotionPreset;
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
  setAutoSwitchEnabled: (enabled: boolean) => void;
  setSubjectSyncEnabled: (enabled: boolean) => void;
  setActiveSubjectColor: (color: string | null) => void;
  saveCustomTheme: (name: string, colors: Partial<ThemeColors>) => AppTheme;
  applyCustomTheme: (theme: AppTheme) => void;
  importThemeJson: (jsonStr: string) => { success: boolean; error?: string };
  exportCurrentThemeJson: () => string;
  loadSavedTheme: () => Promise<void>;
}

const MOOD_TINTS: Record<MoodType, string> = {
  focused: '#6366F1',
  calm: '#10B981',
  energetic: '#F97316',
  tired: '#8B5CF6',
  exam_mode: '#EF4444',
};

export const useThemeStore = create<ThemeStoreState>((set, get) => ({
  themeId: DEFAULT_THEME_ID,
  mode: 'dark',
  density: 'comfortable',
  fontStyle: 'system',
  mood: 'focused',
  liveMotion: 'drift',
  autoSwitchEnabled: false,
  subjectSyncEnabled: false,
  activeSubjectColor: null,
  savedCustomThemes: [],
  currentTheme: THEMES[DEFAULT_THEME_ID],

  setThemeId: (id: ThemeId) => {
    const selected =
      id === 'custom'
        ? get().savedCustomThemes[0] || THEMES[DEFAULT_THEME_ID]
        : THEMES[id as Exclude<ThemeId, 'custom'>] || THEMES[DEFAULT_THEME_ID];
    set({ themeId: id, currentTheme: selected });
    storage.setItem('timewise_theme_id', id);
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

  setLiveMotion: (liveMotion: LiveMotionPreset) => {
    set({ liveMotion });
    storage.setItem('timewise_live_motion', liveMotion);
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

  loadSavedTheme: async () => {
    try {
      const savedTheme = (await storage.getItem('timewise_theme_id')) as ThemeId | null;
      const savedMode = (await storage.getItem('timewise_theme_mode')) as ThemeMode | null;
      const savedDensity = (await storage.getItem('timewise_density')) as LayoutDensity | null;
      const savedFont = (await storage.getItem('timewise_font_style')) as FontStyle | null;
      const savedMotion = (await storage.getItem('timewise_live_motion')) as LiveMotionPreset | null;
      const savedCustoms = await storage.getItem('timewise_custom_themes');

      if (savedCustoms) {
        const parsedCustoms = JSON.parse(savedCustoms) as AppTheme[];
        set({ savedCustomThemes: parsedCustoms });
      }
      if (savedTheme && savedTheme !== 'custom' && THEMES[savedTheme]) {
        set({ themeId: savedTheme, currentTheme: THEMES[savedTheme] });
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
