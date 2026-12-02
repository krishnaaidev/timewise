import React, { useEffect } from 'react';
import { View, ActivityIndicator, Platform } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useThemeStore } from '../src/stores/useThemeStore';
import { THEMES } from '../src/constants/Colors';
import { useAuthStore } from '../src/stores/useAuthStore';
import { useTimetableStore } from '../src/stores/useTimetableStore';
import { useGamificationStore } from '../src/stores/useGamificationStore';
import { useFocusStore } from '../src/stores/useFocusStore';
import { useLanguageStore } from '../src/stores/useLanguageStore';
import { InteractiveSpiderOverlay, LiveThemeBackdrop } from '../src/components/common/LiveThemeBackdrop';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();

  const currentTheme = useThemeStore((s) => s.currentTheme);
  const fontStyle = useThemeStore((s) => s.fontStyle);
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

  const inAuthGroup = (segments[0] as string) === 'auth';
  const showLiveTheme = isAuthenticated && !inAuthGroup;
  const effectiveTheme = showLiveTheme ? currentTheme : THEMES.paper;
  const effectiveFontStyle = showLiveTheme ? fontStyle : 'system';

  // Sync theme background, text color, and font family on Web globally
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.style.backgroundColor = effectiveTheme.colors.background;
    document.body.style.backgroundColor = effectiveTheme.colors.background;
    document.body.style.color = effectiveTheme.colors.text;

    const fontMap: Record<string, string> = {
      system: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      rounded: '"Avenir Next", "Nunito", "Trebuchet MS", system-ui, sans-serif',
      mono: '"JetBrains Mono", "SFMono-Regular", Menlo, Monaco, Consolas, monospace',
      serif: 'Georgia, "Times New Roman", serif',
      dyslexic: '"OpenDyslexic", "Comic Sans MS", Verdana, sans-serif',
    };
    const resolvedFont = effectiveTheme.fontFamily || fontMap[effectiveFontStyle] || fontMap.system;

    let styleEl = document.getElementById('timewise-theme-font') as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'timewise-theme-font';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `
      html, body, #root, #root > div {
        background-color: ${effectiveTheme.colors.background};
      }
      body, div, span, p, input, textarea, button {
        font-family: ${resolvedFont};
      }
    `;
  }, [effectiveTheme, effectiveFontStyle]);

  useEffect(() => {
    if (!isInitialized) return;

    if (isAuthenticated && user?.id) {
      loadSavedTheme(user.id);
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
          backgroundColor: effectiveTheme.colors.background,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" color={effectiveTheme.colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: effectiveTheme.colors.background }}>
        {showLiveTheme && <LiveThemeBackdrop />}
        <StatusBar
          style={effectiveTheme.mode === 'dark' ? 'light' : 'dark'}
          backgroundColor={effectiveTheme.colors.background}
        />
        <ThemeProvider
          value={{
            ...DefaultTheme,
            dark: effectiveTheme.mode === 'dark',
            colors: {
              ...DefaultTheme.colors,
              background: 'transparent',
              card: effectiveTheme.colors.surface,
              text: effectiveTheme.colors.text,
              border: effectiveTheme.colors.border,
              primary: effectiveTheme.colors.primary,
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
        {showLiveTheme && <InteractiveSpiderOverlay />}
      </View>
    </SafeAreaProvider>
  );
}
