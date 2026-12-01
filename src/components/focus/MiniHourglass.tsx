import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useFocusStore } from '../../stores/useFocusStore';
import { useThemeStore } from '../../stores/useThemeStore';
import { useTimetableStore } from '../../stores/useTimetableStore';
import { useGamificationStore } from '../../stores/useGamificationStore';
import { soundService } from '../../services/soundService';

export const MiniHourglass: React.FC = () => {
  const router = useRouter();
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const getSubjectById = useTimetableStore((s) => s.getSubjectById);
  const recordFocusSession = useGamificationStore((s) => s.recordFocusSession);

  const isRunning = useFocusStore((s) => s.isRunning);
  const timeLeftSeconds = useFocusStore((s) => s.timeLeftSeconds);
  const totalDurationSeconds = useFocusStore((s) => s.totalDurationSeconds);
  const selectedSubjectId = useFocusStore((s) => s.selectedSubjectId);
  const tick = useFocusStore((s) => s.tick);
  const pauseTimer = useFocusStore((s) => s.pauseTimer);
  const startTimer = useFocusStore((s) => s.startTimer);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      const completed = tick();
      if (completed) {
        soundService.playEffect('complete');
        soundService.triggerHaptic('success');
        recordFocusSession(
          selectedSubjectId,
          Math.round(totalDurationSeconds / 60),
          'pomodoro'
        );
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, selectedSubjectId, totalDurationSeconds]);

  // Only show Mini Hourglass when timer has started and is active or paused mid-session
  const isMidSession = isRunning || (timeLeftSeconds > 0 && timeLeftSeconds < totalDurationSeconds);
  if (!isMidSession) return null;

  const subject = getSubjectById(selectedSubjectId);
  const mins = Math.floor(timeLeftSeconds / 60);
  const secs = timeLeftSeconds % 60;
  const formatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => router.push('/(tabs)/focus')}
      style={[
        styles.bar,
        {
          backgroundColor: currentTheme.colors.surface,
          borderColor: subject?.color || currentTheme.colors.primary,
        },
      ]}
    >
      <View style={styles.left}>
        <Ionicons
          name="hourglass"
          size={18}
          color={subject?.color || currentTheme.colors.sand}
        />
        <View>
          <Text style={[styles.subjectText, { color: currentTheme.colors.text }]} numberOfLines={1}>
            {subject?.shortCode || 'FOCUS'} • {formatted}
          </Text>
          <Text style={[styles.subLabel, { color: currentTheme.colors.textSecondary }]}>
            {isRunning ? 'Focus active — tap to expand' : 'Paused'}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={(e) => {
          e.stopPropagation?.();
          isRunning ? pauseTimer() : startTimer();
        }}
        style={[
          styles.ctrlBtn,
          { backgroundColor: subject?.color || currentTheme.colors.primary },
        ]}
      >
        <Ionicons name={isRunning ? 'pause' : 'play'} size={15} color="#FFFFFF" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 14,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  subjectText: {
    fontSize: 13,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  subLabel: {
    fontSize: 11,
  },
  ctrlBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
