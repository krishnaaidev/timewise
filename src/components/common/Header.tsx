import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../stores/useThemeStore';
import { useTimetableStore } from '../../stores/useTimetableStore';
import { useGamificationStore } from '../../stores/useGamificationStore';
import { useLanguageStore } from '../../stores/useLanguageStore';
import { getTodayDateString, getDayName, getDayOfWeekFromDate } from '../../utils/time';
import { format, parseISO } from 'date-fns';
import { ThemeId } from '../../types/theme';
import { TimetableViewMode } from '../../types/timetable';

export const Header: React.FC = () => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const themeId = useThemeStore((s) => s.themeId);
  const setThemeId = useThemeStore((s) => s.setThemeId);

  const selectedDate = useTimetableStore((s) => s.selectedDate);
  const setSelectedDate = useTimetableStore((s) => s.setSelectedDate);
  const viewMode = useTimetableStore((s) => s.viewMode);
  const setViewMode = useTimetableStore((s) => s.setViewMode);

  const streak = useGamificationStore((s) => s.profile.currentStreak);
  const t = useLanguageStore((s) => s.t);

  const todayStr = getTodayDateString();
  const isToday = selectedDate === todayStr;

  const dateObj = parseISO(selectedDate);
  const formattedDate = format(dateObj, 'MMM d, yyyy');
  const dayName = getDayName(getDayOfWeekFromDate(selectedDate));

  const cycleTheme = () => {
    const list: ThemeId[] = ['midnight', 'nord', 'cyberpunk', 'matcha', 'sunset', 'light'];
    const nextIdx = (list.indexOf(themeId) + 1) % list.length;
    setThemeId(list[nextIdx]);
  };

  const viewTabs: { id: TimetableViewMode; label: string; icon: any }[] = [
    { id: 'day', label: t.dayView, icon: 'today-outline' },
    { id: 'week', label: t.weekView, icon: 'calendar-outline' },
    { id: 'month', label: t.monthView, icon: 'grid-outline' },
    { id: 'hourly', label: t.hourlyView, icon: 'time-outline' },
    { id: 'heatmap', label: t.heatmapView, icon: 'flame-outline' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.colors.background, borderBottomColor: currentTheme.colors.border }]}>
      <View style={styles.topRow}>
        <View>
          <View style={styles.dateRow}>
            <Text style={[styles.dayText, { color: currentTheme.colors.text }]}>
              {dayName}
            </Text>
            {isToday && (
              <View style={[styles.todayPill, { backgroundColor: `${currentTheme.colors.primary}22` }]}>
                <Text style={[styles.todayText, { color: currentTheme.colors.primary }]}>TODAY</Text>
              </View>
            )}
          </View>
          <Text style={[styles.fullDate, { color: currentTheme.colors.textSecondary }]}>
            {formattedDate}
          </Text>
        </View>

        <View style={styles.actionsRow}>
          <View style={[styles.streakBadge, { backgroundColor: `${currentTheme.colors.warning}1F`, borderColor: currentTheme.colors.warning }]}>
            <Ionicons name="flame" size={16} color={currentTheme.colors.warning} />
            <Text style={[styles.streakText, { color: currentTheme.colors.warning }]}>
              {streak}d
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={cycleTheme}
            style={[styles.iconButton, { backgroundColor: currentTheme.colors.surfaceLight, borderColor: currentTheme.colors.border }]}
          >
            <Ionicons name="color-palette-outline" size={18} color={currentTheme.colors.primary} />
          </TouchableOpacity>

          {!isToday && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setSelectedDate(todayStr)}
              style={[styles.jumpButton, { backgroundColor: currentTheme.colors.primary }]}
            >
              <Text style={styles.jumpText}>Today</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 5-Mode View Switcher: Day / Week / Month / Hourly / Heatmap */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.segmentedControl, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}
        contentContainerStyle={styles.segmentContent}
      >
        {viewTabs.map((tab) => {
          const active = viewMode === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.8}
              onPress={() => setViewMode(tab.id)}
              style={[
                styles.segmentItem,
                active && { backgroundColor: currentTheme.colors.primary },
              ]}
            >
              <Ionicons
                name={tab.icon}
                size={14}
                color={active ? '#FFFFFF' : currentTheme.colors.textSecondary}
              />
              <Text
                style={[
                  styles.segmentText,
                  {
                    color: active ? '#FFFFFF' : currentTheme.colors.textSecondary,
                    fontWeight: active ? '700' : '500',
                  },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dayText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  todayPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  todayText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  fullDate: {
    fontSize: 13,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '700',
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  jumpButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  jumpText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  segmentedControl: {
    borderRadius: 10,
    borderWidth: 1,
    maxHeight: 42,
  },
  segmentContent: {
    padding: 3,
    gap: 4,
    flexGrow: 1,
  },
  segmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 7,
    gap: 5,
  },
  segmentText: {
    fontSize: 12,
  },
});
