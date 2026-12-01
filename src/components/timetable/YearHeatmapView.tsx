import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useThemeStore } from '../../stores/useThemeStore';
import { useGamificationStore } from '../../stores/useGamificationStore';

export const YearHeatmapView: React.FC = () => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const profile = useGamificationStore((s) => s.profile);

  // 26 weeks x 7 days GitHub-style contribution heatmap (#36)
  const weeks = 26;
  const daysPerWeek = 7;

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

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.heatmapScroll}>
          <View style={styles.columnsRow}>
            {Array.from({ length: weeks }).map((_, wIdx) => (
              <View key={wIdx} style={styles.weekCol}>
                {Array.from({ length: daysPerWeek }).map((__, dIdx) => {
                  // Deterministic pseudo-activity pattern with high recent streak
                  const isRecent = wIdx >= weeks - 2;
                  const level = isRecent
                    ? ((wIdx + dIdx) % 4) + 1
                    : (wIdx * 7 + dIdx) % 5;
                  return (
                    <View
                      key={dIdx}
                      style={[
                        styles.cell,
                        { backgroundColor: getIntensityColor(level) },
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
    marginBottom: 16,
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
