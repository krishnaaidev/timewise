import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useThemeStore } from '../src/stores/useThemeStore';
import { useAuthStore } from '../src/stores/useAuthStore';
import { useTimetableStore } from '../src/stores/useTimetableStore';
import { useGamificationStore } from '../src/stores/useGamificationStore';
import { useFocusStore } from '../src/stores/useFocusStore';
import { useLanguageStore } from '../src/stores/useLanguageStore';
import { LiveThemeBackdrop } from '../src/components/common/LiveThemeBackdrop';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();

  const currentTheme = useThemeStore((s) => s.currentTheme);
  const loadSavedTheme = useThemeStore((s) => s.loadSavedTheme);
  const loadSavedLanguage = useLanguageStore((s) => s.loadSavedLanguage);

  const initializeAuth = useAuthStore((s) => s.initializeAuth);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  const loadUserTimetable = useTimetableStore((s) => s.loadUserTimetable);
  const resetWorkspace = useTimetableStore((s) => s.resetWorkspace);
  const loadUserGamification = useGamificationStore((s) => s.loadUserGamification);
  const resetGamification = useGamificationStore((s) => s.resetGamification);
  const loadUserFocus = useFocusStore((s) => s.loadUserFocus);
  const resetFocus = useFocusStore((s) => s.resetFocus);

  useEffect(() => {
    loadSavedTheme();
    loadSavedLanguage();
    initializeAuth();
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    if (isAuthenticated && user?.id) {
      loadUserTimetable(user.id);
      loadUserGamification(user.id, user.fullName);
      loadUserFocus(user.id);
    } else {
      resetWorkspace();
      resetGamification();
      resetFocus();
    }
  }, [isInitialized, isAuthenticated, user?.id]);

  useEffect(() => {
    if (!isInitialized) return;
    const inAuthGroup = (segments[0] as string) === 'auth';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/auth' as any);
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isInitialized, isAuthenticated, segments]);

  if (!isInitialized) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: currentTheme.colors.background,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" color={currentTheme.colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: currentTheme.colors.background }}>
        <LiveThemeBackdrop />
        <StatusBar
          style={currentTheme.mode === 'dark' ? 'light' : 'dark'}
          backgroundColor={currentTheme.colors.background}
        />
        <ThemeProvider
          value={{
            ...DefaultTheme,
            dark: currentTheme.mode === 'dark',
            colors: {
              ...DefaultTheme.colors,
              background: 'transparent',
              card: currentTheme.colors.surface,
              text: currentTheme.colors.text,
              border: currentTheme.colors.border,
              primary: currentTheme.colors.primary,
            },
          }}
        >
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: 'transparent' },
            }}
          >
            <Stack.Screen name="auth" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack>
        </ThemeProvider>
      </View>
    </SafeAreaProvider>
  );
}
