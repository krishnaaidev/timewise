import { create } from 'zustand';
import { I18nManager } from 'react-native';
import {
  LanguageCode,
  LANGUAGES,
  TRANSLATIONS,
  TranslationKeys,
} from '../i18n/translations';
import { storage } from '../services/storage';

interface LanguageStoreState {
  language: LanguageCode;
  isRTL: boolean;
  t: TranslationKeys;
  setLanguage: (code: LanguageCode) => void;
  loadSavedLanguage: () => Promise<void>;
}

export const useLanguageStore = create<LanguageStoreState>((set) => ({
  language: 'en',
  isRTL: false,
  t: TRANSLATIONS.en,

  setLanguage: (code: LanguageCode) => {
    const meta = LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
    const t = TRANSLATIONS[code] || TRANSLATIONS.en;
    if (I18nManager.isRTL !== meta.isRTL) {
      try {
        I18nManager.allowRTL(meta.isRTL);
        I18nManager.forceRTL(meta.isRTL);
      } catch {
        // Web fallback handled via direction style
      }
    }
    set({ language: code, isRTL: meta.isRTL, t });
    storage.setItem('timewise_language', code);
  },

  loadSavedLanguage: async () => {
    try {
      const saved = (await storage.getItem('timewise_language')) as LanguageCode | null;
      if (saved && TRANSLATIONS[saved]) {
        const meta = LANGUAGES.find((l) => l.code === saved) || LANGUAGES[0];
        set({ language: saved, isRTL: meta.isRTL, t: TRANSLATIONS[saved] });
      }
    } catch (e) {
      console.warn('Failed loading language:', e);
    }
  },
}));
