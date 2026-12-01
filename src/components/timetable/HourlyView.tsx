import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useThemeStore } from '../../stores/useThemeStore';
import { useTimetableStore } from '../../stores/useTimetableStore';
import { GRID_TIME_START, GRID_TIME_END, HOUR_HEIGHT } from '../../constants/Layout';
import {
  formatDisplayTime,
  getCurrentMinutesOfDay,
  getTodayDateString,
  timeToMinutes,
} from '../../utils/time';
import { EffectiveSlot } from '../../types/timetable';

interface HourlyViewProps {
  onOpenExceptionModal: (slot: EffectiveSlot) => void;
}

export const HourlyView: React.FC<HourlyViewProps> = ({ onOpenExceptionModal }) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const selectedDate = useTimetableStore((s) => s.selectedDate);
  const getScheduleForDate = useTimetableStore((s) => s.getScheduleForDate);
  const getSubjectById = useTimetableStore((s) => s.getSubjectById);

  const schedule = getScheduleForDate(selectedDate);
  const hours = Array.from(
    { length: GRID_TIME_END - GRID_TIME_START + 1 },
    (_, i) => GRID_TIME_START + i
  );

  const isToday = selectedDate === getTodayDateString();
  const currentMins = getCurrentMinutesOfDay();
  const nowOffsetTop = ((currentMins - GRID_TIME_START * 60) / 60) * HOUR_HEIGHT;
  const showNowLine =
    isToday && currentMins >= GRID_TIME_START * 60 && currentMins <= GRID_TIME_END * 60;

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={[styles.timelineWrapper, { height: hours.length * HOUR_HEIGHT }]}>
        {/* Hour Grid Rows */}
        {hours.map((hour, idx) => (
          <View
            key={hour}
            style={[
              styles.hourRow,
              {
                top: idx * HOUR_HEIGHT,
                height: HOUR_HEIGHT,
                borderTopColor: currentTheme.colors.border,
              },
            ]}
          >
            <Text style={[styles.hourLabel, { color: currentTheme.colors.textMuted }]}>
              {hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}
            </Text>
          </View>
        ))}

        {/* Live NOW Time Line (#95) */}
        {showNowLine && (
          <View style={[styles.nowLineRow, { top: nowOffsetTop }]}>
            <View style={[styles.nowDot, { backgroundColor: currentTheme.colors.error }]} />
            <View style={[styles.nowLine, { backgroundColor: currentTheme.colors.error }]} />
          </View>
        )}

        {/* Positioned Slot Blocks */}
        {schedule.slots.map((slot) => {
          const subject = getSubjectById(slot.subjectId);
          const color = subject?.color || currentTheme.colors.primary;
          const startMins = timeToMinutes(slot.startTime);
          const endMins = timeToMinutes(slot.endTime);

          const top = Math.max(0, ((startMins - GRID_TIME_START * 60) / 60) * HOUR_HEIGHT);
          const height = Math.max(38, ((endMins - startMins) / 60) * HOUR_HEIGHT);

          return (
            <TouchableOpacity
              key={slot.id}
              activeOpacity={0.8}
              onPress={() => onOpenExceptionModal(slot)}
              style={[
                styles.slotBlock,
                {
                  top,
                  height,
                  backgroundColor: `${color}28`,
                  borderLeftColor: color,
                  borderColor: `${color}66`,
                },
              ]}
            >
              <Text style={[styles.blockTitle, { color: currentTheme.colors.text }]} numberOfLines={1}>
                {subject?.name || 'Class'} {slot.isException ? '• (Override)' : ''}
              </Text>
              <Text style={[styles.blockTime, { color: currentTheme.colors.textSecondary }]} numberOfLines={1}>
                {formatDisplayTime(slot.startTime)} – {formatDisplayTime(slot.endTime)}
                {slot.room ? ` • ${slot.room}` : ''}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    padding: 12,
    paddingBottom: 50,
  },
  timelineWrapper: {
    position: 'relative',
  },
  hourRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
    paddingTop: 4,
  },
  hourLabel: {
    fontSize: 11,
    fontWeight: '700',
    width: 48,
  },
  nowLineRow: {
    position: 'absolute',
    left: 44,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 20,
  },
  nowDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  nowLine: {
    flex: 1,
    height: 2,
  },
  slotBlock: {
    position: 'absolute',
    left: 56,
    right: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderLeftWidth: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    justifyContent: 'center',
    zIndex: 10,
  },
  blockTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  blockTime: {
    fontSize: 11,
    marginTop: 2,
  },
});
