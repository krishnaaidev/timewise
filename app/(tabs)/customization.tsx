import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Switch,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CHARACTER_LIVE_THEMES, useThemeStore } from '../../src/stores/useThemeStore';
import { THEMES } from '../../src/constants/Colors';
import { FontStyle, LayoutDensity, LiveMotionPreset, ThemeId } from '../../src/types/theme';
import { CustomThemeModal } from '../../src/components/modals/CustomThemeModal';
import { CharacterThemeBadge } from '../../src/components/common/CharacterThemeBadge';
import { useResponsive } from '../../src/utils/responsive';

export default function CustomizationScreen() {
  const { isDesktop, isTablet } = useResponsive();
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const themeId = useThemeStore((s) => s.themeId);
  const setThemeId = useThemeStore((s) => s.setThemeId);
  const density = useThemeStore((s) => s.density);
  const setDensity = useThemeStore((s) => s.setDensity);
  const fontStyle = useThemeStore((s) => s.fontStyle);
  const setFontStyle = useThemeStore((s) => s.setFontStyle);
  const liveMotion = useThemeStore((s) => s.liveMotion);
  const setLiveMotion = useThemeStore((s) => s.setLiveMotion);
  const applyCharacterLiveTheme = useThemeStore((s) => s.applyCharacterLiveTheme);
  const customWallpaper = useThemeStore((s) => s.customWallpaper);
  const setCustomWallpaper = useThemeStore((s) => s.setCustomWallpaper);
  const autoSwitchEnabled = useThemeStore((s) => s.autoSwitchEnabled);
  const setAutoSwitchEnabled = useThemeStore((s) => s.setAutoSwitchEnabled);
  const subjectSyncEnabled = useThemeStore((s) => s.subjectSyncEnabled);
  const setSubjectSyncEnabled = useThemeStore((s) => s.setSubjectSyncEnabled);

  const [wallpaperUrl, setWallpaperUrl] = useState(customWallpaper.uri || '');
  const [customThemeVisible, setCustomThemeVisible] = useState(false);

  const handlePickWallpaperFile = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => {
      const file = e.target?.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUri = reader.result as string;
        if (dataUri) {
          setWallpaperUrl(dataUri);
          setCustomWallpaper({ uri: dataUri, opacity: 0.55, motion: 'ken_burns' });
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleApplyWallpaperUrl = () => {
    if (!wallpaperUrl.trim()) return;
    setCustomWallpaper({ uri: wallpaperUrl.trim() });
  };

  const themesList = Object.values(THEMES);
  const tileWidth = isDesktop ? '31.5%' : isTablet ? '31.5%' : '48%';

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: 'transparent' }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.responsiveContainer}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: currentTheme.colors.text }]}>
              Customization Studio
            </Text>
            <Text style={[styles.subtitle, { color: currentTheme.colors.textSecondary }]}>
              3D character worlds, custom live wallpapers, color themes & typography
            </Text>
          </View>

          {/* Animated Character & Universe Live Themes */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
              Animated Character Live Themes
            </Text>
            <Text style={[styles.sectionSubtitle, { color: currentTheme.colors.textSecondary }]}>
              Interactive 3D character worlds with matching color palettes
            </Text>

            <View style={styles.themeGrid}>
              {CHARACTER_LIVE_THEMES.map((ct) => {
                const active = liveMotion === ct.id;
                return (
                  <TouchableOpacity
                    key={ct.id}
                    activeOpacity={0.8}
                    onPress={() => applyCharacterLiveTheme(ct.id)}
                    style={[
                      styles.themeTile,
                      {
                        width: tileWidth as any,
                        backgroundColor: ct.bgTint,
                        borderColor: active ? ct.primary : currentTheme.colors.border,
                        borderWidth: active ? 2 : 1,
                      },
                    ]}
                  >
                    <View style={styles.charTileHeader}>
                      <CharacterThemeBadge id={ct.id} />
                      <View style={styles.themePreviewRow}>
                        <View style={[styles.colorBlock, { backgroundColor: ct.primary }]} />
                        <View style={[styles.colorBlock, { backgroundColor: ct.accent }]} />
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.themeName,
                        { color: ct.mode === 'dark' ? '#F8FAFC' : '#18181B', fontWeight: active ? '800' : '600' },
                      ]}
                      numberOfLines={1}
                    >
                      {ct.name}
                    </Text>
                    <Text
                      style={{ fontSize: 10, color: ct.mode === 'dark' ? '#94A3B8' : '#64748B', marginTop: 2 }}
                      numberOfLines={1}
                    >
                      {ct.subtitle}
                    </Text>
                    {active && (
                      <View style={[styles.selectedCheck, { backgroundColor: ct.primary }]}>
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Custom Live Wallpaper Uploader & URL */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
              Custom Live Wallpaper (Image / GIF / URL)
            </Text>
            <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border, gap: 10 }]}>
              <View style={styles.btnRow}>
                {Platform.OS === 'web' && (
                  <TouchableOpacity
                    onPress={handlePickWallpaperFile}
                    style={[styles.secBtn, { backgroundColor: currentTheme.colors.primary }]}
                  >
                    <Text style={styles.smallBtnText}>Upload Image / GIF</Text>
                  </TouchableOpacity>
                )}
                {Boolean(customWallpaper.uri) && (
                  <TouchableOpacity
                    onPress={() => {
                      setWallpaperUrl('');
                      setCustomWallpaper({ uri: '' });
                      setLiveMotion('drift');
                    }}
                    style={[styles.secBtn, { backgroundColor: currentTheme.colors.surfaceLight, borderColor: currentTheme.colors.border, borderWidth: 1 }]}
                  >
                    <Text style={[styles.secBtnText, { color: currentTheme.colors.error }]}>Clear Wallpaper</Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.urlRow}>
                <TextInput
                  value={wallpaperUrl}
                  onChangeText={setWallpaperUrl}
                  placeholder="Or paste Image / GIF URL (https://...)"
                  placeholderTextColor={currentTheme.colors.textMuted}
                  style={[styles.input, { flex: 1, color: currentTheme.colors.text, borderColor: currentTheme.colors.border }]}
                />
                <TouchableOpacity
                  onPress={handleApplyWallpaperUrl}
                  style={[styles.smallBtn, { backgroundColor: currentTheme.colors.primary, justifyContent: 'center' }]}
                >
                  <Text style={styles.smallBtnText}>Apply</Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.settingDesc, { color: currentTheme.colors.textSecondary }]}>
                Motion & Opacity
              </Text>
              <View style={styles.chipRow}>
                {(
                  [
                    { id: 'ken_burns', label: 'Pan & Zoom' },
                    { id: 'float', label: 'Float' },
                    { id: 'static', label: 'Still' },
                  ] as const
                ).map((m) => (
                  <TouchableOpacity
                    key={m.id}
                    onPress={() => setCustomWallpaper({ motion: m.id })}
                    style={[
                      styles.optionChip,
                      {
                        backgroundColor:
                          customWallpaper.motion === m.id
                            ? currentTheme.colors.primary
                            : currentTheme.colors.surfaceLight,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionChipText,
                        { color: customWallpaper.motion === m.id ? '#FFFFFF' : currentTheme.colors.text },
                      ]}
                    >
                      {m.label}
                    </Text>
                  </TouchableOpacity>
                ))}

                {[0.35, 0.55, 0.75].map((op) => (
                  <TouchableOpacity
                    key={op}
                    onPress={() => setCustomWallpaper({ opacity: op })}
                    style={[
                      styles.optionChip,
                      {
                        backgroundColor:
                          Math.abs(customWallpaper.opacity - op) < 0.05
                            ? currentTheme.colors.primary
                            : currentTheme.colors.surfaceLight,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionChipText,
                        {
                          color:
                            Math.abs(customWallpaper.opacity - op) < 0.05
                              ? '#FFFFFF'
                              : currentTheme.colors.text,
                        },
                      ]}
                    >
                      {Math.round(op * 100)}%
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Base Color Themes & Builder */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
                  Base Color Themes & Builder
                </Text>
                <Text style={[styles.sectionSubtitle, { color: currentTheme.colors.textSecondary }]}>
                  One-tap switch or build & share your own
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setCustomThemeVisible(true)}
                style={[styles.smallBtn, { backgroundColor: currentTheme.colors.primary }]}
              >
                <Text style={styles.smallBtnText}>+ Custom</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.themeGrid}>
              {themesList.map((t) => {
                const isSelected = themeId === t.id;
                return (
                  <TouchableOpacity
                    key={t.id}
                    activeOpacity={0.8}
                    onPress={() => setThemeId(t.id as ThemeId)}
                    style={[
                      styles.themeTile,
                      {
                        width: tileWidth as any,
                        backgroundColor: t.colors.background,
                        borderColor: isSelected ? currentTheme.colors.primary : t.colors.border,
                        borderWidth: isSelected ? 2 : 1,
                      },
                    ]}
                  >
                    <View style={styles.themePreviewRow}>
                      <View style={[styles.colorBlock, { backgroundColor: t.colors.primary }]} />
                      <View style={[styles.colorBlock, { backgroundColor: t.colors.accent }]} />
                      <View style={[styles.colorBlock, { backgroundColor: t.colors.sand }]} />
                    </View>
                    <Text style={[styles.themeName, { color: t.colors.text, fontWeight: isSelected ? '800' : '600' }]} numberOfLines={1}>
                      {t.name}
                    </Text>
                    {isSelected && (
                      <View style={[styles.selectedCheck, { backgroundColor: currentTheme.colors.primary }]}>
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Ambient Motion & Typography */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
              Ambient Motion, Typography & Density
            </Text>
            <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border, gap: 12 }]}>
              <Text style={[styles.settingTitle, { color: currentTheme.colors.text }]}>
                Ambient Backdrop Style
              </Text>
              <View style={styles.chipRow}>
                {(
                  [
                    { id: 'drift', label: 'Soft Drift' },
                    { id: 'waves', label: 'Flowing Waves' },
                    { id: 'constellation', label: 'Constellation' },
                    { id: 'static', label: 'Static' },
                  ] as { id: LiveMotionPreset; label: string }[]
                ).map((m) => (
                  <TouchableOpacity
                    key={m.id}
                    onPress={() => setLiveMotion(m.id)}
                    style={[
                      styles.optionChip,
                      {
                        backgroundColor:
                          liveMotion === m.id
                            ? currentTheme.colors.primary
                            : currentTheme.colors.surfaceLight,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionChipText,
                        { color: liveMotion === m.id ? '#FFFFFF' : currentTheme.colors.text },
                      ]}
                    >
                      {m.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.chipRow}>
                {(['compact', 'comfortable', 'relaxed'] as LayoutDensity[]).map((d) => (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setDensity(d)}
                    style={[
                      styles.optionChip,
                      { backgroundColor: density === d ? currentTheme.colors.primary : currentTheme.colors.surfaceLight },
                    ]}
                  >
                    <Text style={[styles.optionChipText, { color: density === d ? '#FFFFFF' : currentTheme.colors.text }]}>
                      {d.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.chipRow}>
                {(['system', 'rounded', 'mono', 'dyslexic'] as FontStyle[]).map((f) => (
                  <TouchableOpacity
                    key={f}
                    onPress={() => setFontStyle(f)}
                    style={[
                      styles.optionChip,
                      { backgroundColor: fontStyle === f ? currentTheme.colors.primary : currentTheme.colors.surfaceLight },
                    ]}
                  >
                    <Text style={[styles.optionChipText, { color: fontStyle === f ? '#FFFFFF' : currentTheme.colors.text }]}>
                      {f}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.switchRow}>
                <Text style={[styles.settingTitle, { color: currentTheme.colors.text }]}>Scheduled Auto Dark/Light</Text>
                <Switch value={autoSwitchEnabled} onValueChange={setAutoSwitchEnabled} />
              </View>

              <View style={styles.switchRow}>
                <Text style={[styles.settingTitle, { color: currentTheme.colors.text }]}>Subject-Synced App Colors</Text>
                <Switch value={subjectSyncEnabled} onValueChange={setSubjectSyncEnabled} />
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      <CustomThemeModal visible={customThemeVisible} onClose={() => setCustomThemeVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { paddingBottom: 40 },
  responsiveContainer: { width: '100%', maxWidth: 920, alignSelf: 'center' },
  header: { padding: 18, paddingBottom: 8 },
  title: { fontSize: 22, fontWeight: '700', letterSpacing: -0.4 },
  subtitle: { fontSize: 13, marginTop: 2 },
  card: { marginHorizontal: 16, borderRadius: 12, borderWidth: 1, padding: 14 },
  section: { marginTop: 20 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginHorizontal: 16, marginBottom: 4 },
  sectionSubtitle: { fontSize: 12, marginHorizontal: 16, marginBottom: 12 },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 10 },
  themeTile: { padding: 12, borderRadius: 12, position: 'relative' },
  charTileHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  themePreviewRow: { flexDirection: 'row', gap: 5, marginBottom: 6 },
  colorBlock: { width: 14, height: 14, borderRadius: 4 },
  themeName: { fontSize: 13 },
  selectedCheck: { position: 'absolute', top: 8, right: 8, width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  optionChipText: { fontSize: 11, fontWeight: '700' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingTitle: { fontSize: 14, fontWeight: '600' },
  settingDesc: { fontSize: 12, marginTop: 2 },
  smallBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  smallBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  secBtn: { flex: 1, minWidth: 90, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  secBtnText: { fontSize: 12, fontWeight: '700' },
  urlRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, fontSize: 13 },
});
