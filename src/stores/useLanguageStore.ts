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

  setLanguage: (_code: LanguageCode) => {
    set({ language: 'en', isRTL: false, t: TRANSLATIONS.en });
    storage.setItem('timewise_language', 'en');
  },

  loadSavedLanguage: async () => {
    set({ language: 'en', isRTL: false, t: TRANSLATIONS.en });
  },
}));
