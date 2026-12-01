import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { CHARACTER_LIVE_THEMES, useThemeStore } from '../../stores/useThemeStore';
import { useTimetableStore } from '../../stores/useTimetableStore';
import { useFocusStore } from '../../stores/useFocusStore';

interface CommandPaletteModalProps {
  visible: boolean;
  onClose: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({ visible, onClose }) => {
  const router = useRouter();
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const setThemeId = useThemeStore((s) => s.setThemeId);
  const applyCharacterLiveTheme = useThemeStore((s) => s.applyCharacterLiveTheme);
  const setViewMode = useTimetableStore((s) => s.setViewMode);
  const startTimer = useFocusStore((s) => s.startTimer);

  const [query, setQuery] = useState('');

  const commands = [
    { id: 'cmd-home', label: 'Go to Home Dashboard', icon: 'home-outline', action: () => router.push('/(tabs)') },
    { id: 'cmd-tt-day', label: 'Timetable: Day View', icon: 'today-outline', action: () => { setViewMode('day'); router.push('/(tabs)/timetable'); } },
    { id: 'cmd-tt-week', label: 'Timetable: Week View', icon: 'calendar-outline', action: () => { setViewMode('week'); router.push('/(tabs)/timetable'); } },
    { id: 'cmd-tt-month', label: 'Timetable: Month View', icon: 'grid-outline', action: () => { setViewMode('month'); router.push('/(tabs)/timetable'); } },
    { id: 'cmd-tt-heat', label: 'Timetable: Year Heatmap', icon: 'flame-outline', action: () => { setViewMode('heatmap'); router.push('/(tabs)/timetable'); } },
    { id: 'cmd-focus', label: 'Start 25m Hourglass Focus', icon: 'hourglass-outline', action: () => { startTimer(25 * 60); router.push('/(tabs)/focus'); } },
    { id: 'cmd-ai', label: 'Open AI & Voice Assistant', icon: 'sparkles-outline', action: () => router.push('/(tabs)/assistant' as any) },
    { id: 'cmd-ins', label: 'Open Insights & Gamification', icon: 'bar-chart-outline', action: () => router.push('/(tabs)/insights' as any) },
    { id: 'cmd-th-mid', label: 'Theme: Midnight OLED', icon: 'color-palette-outline', action: () => setThemeId('midnight') },
    { id: 'cmd-th-mat', label: 'Theme: Matcha Zen', icon: 'color-palette-outline', action: () => setThemeId('matcha') },
    { id: 'cmd-th-cyb', label: 'Theme: Cyberpunk Neon', icon: 'color-palette-outline', action: () => setThemeId('cyberpunk') },
    ...CHARACTER_LIVE_THEMES.map((ct) => ({
      id: `cmd-live-${ct.id}`,
      label: `Live Theme: ${ct.name}`,
      icon: 'color-wand-outline',
      action: () => applyCharacterLiveTheme(ct.id),
    })),
  ];

  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={[styles.palette, { backgroundColor: currentTheme.colors.card, borderColor: currentTheme.colors.border }]}>
          <View style={[styles.searchRow, { borderBottomColor: currentTheme.colors.border }]}>
            <Ionicons name="search" size={18} color={currentTheme.colors.primary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Type a command (e.g. Week View, Focus, Theme)..."
              placeholderTextColor={currentTheme.colors.textMuted}
              autoFocus
              style={[styles.searchInput, { color: currentTheme.colors.text }]}
            />
            <TouchableOpacity onPress={onClose}>
              <Text style={[styles.escBadge, { color: currentTheme.colors.textSecondary, borderColor: currentTheme.colors.border }]}>
                ESC
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.list}>
            {filtered.map((cmd) => (
              <TouchableOpacity
                key={cmd.id}
                onPress={() => {
                  cmd.action();
                  onClose();
                }}
                style={[styles.item, { borderBottomColor: currentTheme.colors.border }]}
              >
                <Ionicons name={cmd.icon as any} size={18} color={currentTheme.colors.primary} />
                <Text style={[styles.itemText, { color: currentTheme.colors.text }]}>
                  {cmd.label}
                </Text>
                <Ionicons name="return-down-back" size={14} color={currentTheme.colors.textMuted} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 20 },
  palette: { borderRadius: 16, borderWidth: 1, maxHeight: '70%', overflow: 'hidden' },
  searchRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, gap: 10 },
  searchInput: { flex: 1, fontSize: 14 },
  escBadge: { fontSize: 10, fontWeight: '700', borderWidth: 1, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  list: { maxHeight: 340 },
  item: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, gap: 12 },
  itemText: { flex: 1, fontSize: 14, fontWeight: '600' },
});
