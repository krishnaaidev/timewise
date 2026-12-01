import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/stores/useThemeStore';
import { useLanguageStore } from '../../src/stores/useLanguageStore';
import { useResponsive } from '../../src/utils/responsive';
import { MiniHourglass } from '../../src/components/focus/MiniHourglass';
import { CommandPaletteModal } from '../../src/components/modals/CommandPaletteModal';

export default function TabsLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const t = useLanguageStore((s) => s.t);
  const isRTL = useLanguageStore((s) => s.isRTL);
  const { isDesktop, isTablet } = useResponsive();
  const { colors } = currentTheme;

  const [paletteVisible, setPaletteVisible] = useState(false);

  // Global Ctrl+K / Cmd+K Command Palette Shortcut (#70, #71)
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteVisible((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const showSidebar = isDesktop || isTablet;

  const navItems = [
    { name: 'index', route: '/(tabs)', title: t.home, icon: 'home' },
    { name: 'timetable', route: '/(tabs)/timetable', title: t.timetable, icon: 'calendar' },
    { name: 'focus', route: '/(tabs)/focus', title: t.hourglass, icon: 'hourglass' },
    { name: 'assistant', route: '/(tabs)/assistant', title: t.aiAssistant, icon: 'sparkles' },
    { name: 'insights', route: '/(tabs)/insights', title: t.insights, icon: 'bar-chart' },
    { name: 'profile', route: '/(tabs)/profile', title: t.profile, icon: 'person' },
  ];

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: 'transparent',
          flexDirection: showSidebar ? (isRTL ? 'row-reverse' : 'row') : 'column',
        },
      ]}
    >
      {/* Desktop / Tablet Navigation Sidebar (#66, #67) */}
      {showSidebar && (
        <View style={[styles.sidebar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.brandRow}>
            <View style={[styles.brandIcon, { backgroundColor: colors.primary }]}>
              <Ionicons name="hourglass" size={18} color="#FFFFFF" />
            </View>
            <Text style={[styles.brandName, { color: colors.text }]}>TimeWise</Text>
          </View>

          <TouchableOpacity
            onPress={() => setPaletteVisible(true)}
            style={[styles.cmdTrigger, { backgroundColor: colors.surfaceLight, borderColor: colors.border }]}
          >
            <Ionicons name="search" size={14} color={colors.textSecondary} />
            <Text style={[styles.cmdText, { color: colors.textSecondary }]}>Search (Ctrl+K)</Text>
          </TouchableOpacity>

          <View style={styles.navList}>
            {navItems.map((item) => {
              const active =
                item.name === 'index'
                  ? pathname === '/' || pathname === '/index'
                  : pathname.includes(item.name);
              return (
                <TouchableOpacity
                  key={item.name}
                  onPress={() => router.push(item.route as any)}
                  style={[
                    styles.navItem,
                    active && { backgroundColor: `${colors.primary}20` },
                  ]}
                >
                  <Ionicons
                    name={(active ? item.icon : `${item.icon}-outline`) as any}
                    size={19}
                    color={active ? colors.primary : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.navLabel,
                      {
                        color: active ? colors.primary : colors.textSecondary,
                        fontWeight: active ? '800' : '600',
                      },
                    ]}
                  >
                    {item.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* Main Content + Persistent Mini Hourglass */}
      <View style={styles.mainArea}>
        <View style={{ flex: 1, backgroundColor: 'transparent' }}>
          <ThemeProvider
            value={{
              ...DefaultTheme,
              dark: currentTheme.mode === 'dark',
              colors: {
                ...DefaultTheme.colors,
                background: 'transparent',
                card: colors.surface,
                text: colors.text,
                border: colors.border,
                primary: colors.primary,
              },
            }}
          >
            <Tabs
              sceneContainerStyle={{ backgroundColor: 'transparent' }}
              screenOptions={{
                headerShown: false,
                tabBarStyle: showSidebar
                  ? { display: 'none' }
                  : {
                      backgroundColor: colors.surface,
                      borderTopColor: colors.border,
                      borderTopWidth: 1,
                      height: 62,
                      paddingBottom: 8,
                      paddingTop: 6,
                    },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSecondary,
                tabBarLabelStyle: {
                  fontSize: 10,
                  fontWeight: '600',
                },
              }}
            >
            <Tabs.Screen
              name="index"
              options={{
                title: t.home,
                tabBarIcon: ({ color, focused }) => (
                  <Ionicons name={focused ? 'home' : 'home-outline'} size={20} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="timetable"
              options={{
                title: t.timetable,
                tabBarIcon: ({ color, focused }) => (
                  <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={20} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="focus"
              options={{
                title: t.hourglass,
                tabBarIcon: ({ color, focused }) => (
                  <Ionicons name={focused ? 'hourglass' : 'hourglass-outline'} size={20} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="assistant"
              options={{
                title: t.aiAssistant,
                tabBarIcon: ({ color, focused }) => (
                  <Ionicons name={focused ? 'sparkles' : 'sparkles-outline'} size={20} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="insights"
              options={{
                title: t.insights,
                tabBarIcon: ({ color, focused }) => (
                  <Ionicons name={focused ? 'bar-chart' : 'bar-chart-outline'} size={20} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="profile"
              options={{
                title: t.profile,
                tabBarIcon: ({ color, focused }) => (
                  <Ionicons name={focused ? 'person' : 'person-outline'} size={20} color={color} />
                ),
              }}
            />
            </Tabs>
          </ThemeProvider>
        </View>

        <MiniHourglass />
      </View>

      <CommandPaletteModal
        visible={paletteVisible}
        onClose={() => setPaletteVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  sidebar: {
    width: 220,
    borderRightWidth: 1,
    padding: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  brandIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandName: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  cmdTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  cmdText: {
    fontSize: 12,
    fontWeight: '600',
  },
  navList: {
    gap: 6,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  navLabel: {
    fontSize: 14,
  },
  mainArea: {
    flex: 1,
  },
});
