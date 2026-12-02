import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Platform } from 'react-native';
import { format, subDays } from 'date-fns';
import { useThemeStore } from '../../stores/useThemeStore';
import { useGamificationStore } from '../../stores/useGamificationStore';

interface HoveredDay {
  dateStr: string;
  label: string;
  minutes: number;
  actions: number;
}

export const YearHeatmapView: React.FC = () => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const profile = useGamificationStore((s) => s.profile);
  const dailyActivity = useGamificationStore((s) => s.dailyActivity);
  const [selectedDay, setSelectedDay] = useState<HoveredDay | null>(null);

  const weeks = 26;
  const daysPerWeek = 7;

  const gridData = useMemo(() => {
    const today = new Date();
    const totalDays = weeks * daysPerWeek;
    const cols: HoveredDay[][] = [];
    for (let w = 0; w < weeks; w++) {
      const col: HoveredDay[] = [];
      for (let d = 0; d < daysPerWeek; d++) {
        const offset = totalDays - 1 - (w * daysPerWeek + d);
        const dt = subDays(today, offset);
        const dateStr = format(dt, 'yyyy-MM-dd');
        const entry = dailyActivity[dateStr] || { minutes: 0, actions: 0 };
        col.push({
          dateStr,
          label: format(dt, 'MMM d, yyyy'),
          minutes: entry.minutes,
          actions: entry.actions,
        });
      }
      cols.push(col);
    }
    return cols;
  }, [dailyActivity]);

  const getLevel = (minutes: number, actions: number) => {
    if (actions === 0 && minutes === 0) return 0;
    if (minutes < 25) return 1;
    if (minutes < 60) return 2;
    if (minutes < 120) return 3;
    return 4;
  };

  const getIntensityColor = (level: number) => {
    if (level === 0) return currentTheme.colors.surfaceLight;
    if (level === 1) return `${currentTheme.colors.primary}44`;
    if (level === 2) return `${currentTheme.colors.primary}88`;
    if (level === 3) return `${currentTheme.colors.primary}BB`;
    return currentTheme.colors.primary;
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}>
        <Text style={[styles.title, { color: currentTheme.colors.text }]}>
          Study Consistency Heatmap (6 Months)
        </Text>
        <Text style={[styles.subtitle, { color: currentTheme.colors.textSecondary }]}>
          Current Streak: {profile.currentStreak} days • Longest: {profile.longestStreak} days
        </Text>

        {/* Hover / Tap Usage Tooltip */}
        <View style={[styles.tooltipBar, { backgroundColor: currentTheme.colors.background, borderColor: currentTheme.colors.border }]}>
          <Text style={[styles.tooltipText, { color: selectedDay ? currentTheme.colors.text : currentTheme.colors.textMuted }]}>
            {selectedDay
              ? selectedDay.actions === 0 && selectedDay.minutes === 0
                ? `${selectedDay.label}: No activity recorded`
                : `${selectedDay.label}: ${selectedDay.minutes} min used • ${selectedDay.actions} completed`
              : 'Hover or tap any day square to see how much you used TimeWise'}
          </Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.heatmapScroll}>
          <View style={styles.columnsRow}>
            {gridData.map((col, wIdx) => (
              <View key={wIdx} style={styles.weekCol}>
                {col.map((cell, dIdx) => {
                  const level = getLevel(cell.minutes, cell.actions);
                  const isHovered = selectedDay?.dateStr === cell.dateStr;
                  const webHoverProps =
                    Platform.OS === 'web'
                      ? {
                          onMouseEnter: () => setSelectedDay(cell),
                          onMouseLeave: () => setSelectedDay((prev) => (prev?.dateStr === cell.dateStr ? null : prev)),
                        }
                      : {};

                  return (
                    <Pressable
                      key={dIdx}
                      onPress={() => setSelectedDay(cell)}
                      {...(webHoverProps as any)}
                      style={[
                        styles.cell,
                        {
                          backgroundColor: getIntensityColor(level),
                          borderWidth: isHovered ? 1.5 : 0,
                          borderColor: currentTheme.colors.text,
                        },
                      ]}
                    />
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>

        <View style={styles.legendRow}>
          <Text style={[styles.legendLabel, { color: currentTheme.colors.textMuted }]}>Less</Text>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <View
              key={lvl}
              style={[styles.legendCell, { backgroundColor: getIntensityColor(lvl) }]}
            />
          ))}
          <Text style={[styles.legendLabel, { color: currentTheme.colors.textMuted }]}>More</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  tooltipBar: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
  },
  tooltipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  heatmapScroll: {
    marginBottom: 14,
  },
  columnsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  weekCol: {
    gap: 4,
  },
  cell: {
    width: 14,
    height: 14,
    borderRadius: 3,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 5,
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  legendLabel: {
    fontSize: 11,
  },
});
