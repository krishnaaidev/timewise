import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useThemeStore } from '../src/stores/useThemeStore';
import { useAuthStore } from '../src/stores/useAuthStore';
import { useTimetableStore } from '../src/stores/useTimetableStore';
import { useGamificationStore } from '../src/stores/useGamificationStore';
import { useLanguageStore } from '../src/stores/useLanguageStore';

export default function RootLayout() {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const loadSavedTheme = useThemeStore((s) => s.loadSavedTheme);
  const initializeAuth = useAuthStore((s) => s.initializeAuth);
  const loadInitialData = useTimetableStore((s) => s.loadInitialData);
  const loadGamification = useGamificationStore((s) => s.loadGamification);
  const loadSavedLanguage = useLanguageStore((s) => s.loadSavedLanguage);

  useEffect(() => {
    loadSavedTheme();
    loadSavedLanguage();
    initializeAuth();
    loadInitialData();
    loadGamification();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar
        style={currentTheme.mode === 'dark' ? 'light' : 'dark'}
        backgroundColor={currentTheme.colors.background}
      />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: currentTheme.colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </SafeAreaProvider>
  );
}
