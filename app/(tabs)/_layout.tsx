import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, ScrollView } from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/stores/useThemeStore';
import { useLanguageStore } from '../../src/stores/useLanguageStore';
import { useTimetableStore } from '../../src/stores/useTimetableStore';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { getRoleLabels } from '../../src/utils/roleLabels';
import { useResponsive } from '../../src/utils/responsive';
import { MiniHourglass } from '../../src/components/focus/MiniHourglass';
import { CommandPaletteModal } from '../../src/components/modals/CommandPaletteModal';
import { AddSubjectModal } from '../../src/components/modals/AddSubjectModal';
import { YouTubeAudioPlayer } from '../../src/components/common/YouTubeAudioPlayer';
import { WakeWordListener } from '../../src/components/common/WakeWordListener';
import { Subject } from '../../src/types/timetable';

export default function TabsLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const t = useLanguageStore((s) => s.t);
  const isRTL = useLanguageStore((s) => s.isRTL);
  const subjects = useTimetableStore((s) => s.subjects);
  const deleteSubject = useTimetableStore((s) => s.deleteSubject);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const roleLabels = getRoleLabels(user?.workspaceMode);
  const { isDesktop, isTablet } = useResponsive();
  const { colors } = currentTheme;

  const [paletteVisible, setPaletteVisible] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [subjectModalVisible, setSubjectModalVisible] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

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
      {/* Desktop / Tablet Navigation Sidebar (Collapsible) */}
      {showSidebar && !sidebarCollapsed && (
        <View style={[styles.sidebar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.brandRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={[styles.brandIcon, { backgroundColor: colors.primary }]}>
                <Ionicons name="hourglass" size={18} color="#FFFFFF" />
              </View>
              <Text style={[styles.brandName, { color: colors.text }]}>TimeWise</Text>
            </View>
            <TouchableOpacity
              onPress={() => setSidebarCollapsed(true)}
              style={[styles.collapseBtn, { backgroundColor: colors.surfaceLight, borderColor: colors.border }]}
              accessibilityLabel="Close sidebar"
            >
              <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={15} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => setPaletteVisible(true)}
            style={[styles.cmdTrigger, { backgroundColor: colors.surfaceLight, borderColor: colors.border }]}
          >
            <Ionicons name="search" size={14} color={colors.textSecondary} />
            <Text style={[styles.cmdText, { color: colors.textSecondary }]}>Search (Ctrl+K)</Text>
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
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

              {/* Settings Dropdown (Profile, Customize & Sign Out) */}
              <TouchableOpacity
                onPress={() => setSettingsOpen((v) => !v)}
                style={[
                  styles.navItem,
                  (pathname.includes('profile') || pathname.includes('customization')) && {
                    backgroundColor: `${colors.primary}20`,
                  },
                ]}
              >
                <Ionicons
                  name={settingsOpen ? 'settings' : 'settings-outline'}
                  size={19}
                  color={
                    pathname.includes('profile') || pathname.includes('customization')
                      ? colors.primary
                      : colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.navLabel,
                    {
                      flex: 1,
                      color:
                        pathname.includes('profile') || pathname.includes('customization')
                          ? colors.primary
                          : colors.textSecondary,
                      fontWeight:
                        pathname.includes('profile') || pathname.includes('customization')
                          ? '800'
                          : '600',
                    },
                  ]}
                >
                  Settings
                </Text>
                <Ionicons
                  name={settingsOpen ? 'chevron-up' : 'chevron-down'}
                  size={14}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>

              {settingsOpen && (
                <View style={styles.settingsSubmenu}>
                  <TouchableOpacity
                    onPress={() => router.push('/(tabs)/profile' as any)}
                    style={[
                      styles.subNavItem,
                      pathname.includes('profile') && { backgroundColor: `${colors.primary}18` },
                    ]}
                  >
                    <Ionicons
                      name={pathname.includes('profile') ? 'person' : 'person-outline'}
                      size={16}
                      color={pathname.includes('profile') ? colors.primary : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.subNavLabel,
                        { color: pathname.includes('profile') ? colors.primary : colors.textSecondary },
                      ]}
                    >
                      Profile
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => router.push('/(tabs)/customization' as any)}
                    style={[
                      styles.subNavItem,
                      pathname.includes('customization') && { backgroundColor: `${colors.primary}18` },
                    ]}
                  >
                    <Ionicons
                      name={pathname.includes('customization') ? 'color-palette' : 'color-palette-outline'}
                      size={16}
                      color={pathname.includes('customization') ? colors.primary : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.subNavLabel,
                        { color: pathname.includes('customization') ? colors.primary : colors.textSecondary },
                      ]}
                    >
                      Customize
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={logout}
                    style={[styles.subNavItem, { backgroundColor: `${colors.error}12` }]}
                  >
                    <Ionicons name="log-out-outline" size={16} color={colors.error} />
                    <Text style={[styles.subNavLabel, { color: colors.error }]}>Sign out</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Navbar All Subjects / Projects List (Add / Edit / Delete) */}
            <View style={[styles.subjectSection, { borderTopColor: colors.border }]}>
              <View style={styles.subjectSectionHeader}>
                <Text style={[styles.subjectSectionTitle, { color: colors.textMuted }]}>
                  {roleLabels.entityPlural.toUpperCase()} ({subjects.length})
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setEditingSubject(null);
                    setSubjectModalVisible(true);
                  }}
                  style={[styles.subjectAddBtn, { backgroundColor: `${colors.primary}20` }]}
                >
                  <Ionicons name="add" size={14} color={colors.primary} />
                </TouchableOpacity>
              </View>

              {subjects.length === 0 ? (
                <Text style={{ fontSize: 11, color: colors.textMuted, paddingVertical: 6 }}>
                  No {roleLabels.entityPlural.toLowerCase()} yet. Tap + to add.
                </Text>
              ) : (
                <View style={{ gap: 4 }}>
                  {subjects.map((sub) => (
                    <View
                      key={sub.id}
                      style={[styles.subjectRow, { backgroundColor: colors.background, borderColor: colors.border }]}
                    >
                      <TouchableOpacity
                        style={styles.subjectInfo}
                        onPress={() => {
                          setEditingSubject(sub);
                          setSubjectModalVisible(true);
                        }}
                      >
                        <View style={[styles.subjectDot, { backgroundColor: sub.color }]} />
                        <Text style={[styles.subjectName, { color: colors.text }]} numberOfLines={1}>
                          {sub.shortCode} · {sub.name}
                        </Text>
                      </TouchableOpacity>
                      <View style={styles.subjectActions}>
                        <TouchableOpacity
                          onPress={() => {
                            setEditingSubject(sub);
                            setSubjectModalVisible(true);
                          }}
                          style={styles.subjectActionIcon}
                        >
                          <Ionicons name="create-outline" size={13} color={colors.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => deleteSubject(sub.id)}
                          style={styles.subjectActionIcon}
                        >
                          <Ionicons name="trash-outline" size={13} color={colors.error} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>

          {/* Footer inside Navbar / Sidebar */}
          <View style={[styles.sidebarFooter, { borderTopColor: colors.border }]}>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>
              Made with ❤️ by Suman Krishna
            </Text>
            <Text style={[styles.footerVersion, { color: colors.textMuted }]}>
              TimeWise v0.1.0
            </Text>
          </View>
        </View>
      )}

      {/* Main Content + Persistent Mini Hourglass */}
      <View style={styles.mainArea}>
        {showSidebar && sidebarCollapsed && (
          <TouchableOpacity
            onPress={() => setSidebarCollapsed(false)}
            style={[
              styles.openSidebarBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
            accessibilityLabel="Open sidebar"
          >
            <Ionicons name="menu-outline" size={18} color={colors.text} />
          </TouchableOpacity>
        )}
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
              name="customization"
              options={{
                title: 'Customize',
                tabBarIcon: ({ color, focused }) => (
                  <Ionicons name={focused ? 'color-palette' : 'color-palette-outline'} size={20} color={color} />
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
        <YouTubeAudioPlayer />
        <WakeWordListener />
      </View>

      <CommandPaletteModal
        visible={paletteVisible}
        onClose={() => setPaletteVisible(false)}
      />

      <AddSubjectModal
        visible={subjectModalVisible}
        editingSubject={editingSubject}
        onClose={() => {
          setSubjectModalVisible(false);
          setEditingSubject(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  sidebar: {
    width: 235,
    borderRightWidth: 1,
    padding: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  collapseBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  openSidebarBtn: {
    position: 'absolute',
    top: 12,
    left: 12,
    zIndex: 50,
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectSection: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  subjectSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  subjectSectionTitle: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  subjectAddBtn: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  subjectInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginRight: 4,
  },
  subjectDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  subjectName: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  subjectActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  subjectActionIcon: {
    padding: 3,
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
  settingsSubmenu: {
    paddingLeft: 14,
    gap: 4,
    marginTop: 2,
  },
  subNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  subNavLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  sidebarFooter: {
    borderTopWidth: 1,
    paddingTop: 10,
    marginTop: 8,
    alignItems: 'center',
    gap: 2,
  },
  footerText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  footerVersion: {
    fontSize: 10,
    fontWeight: '500',
  },
});
