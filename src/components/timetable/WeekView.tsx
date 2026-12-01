import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useThemeStore } from '../../stores/useThemeStore';
import { useTimetableStore } from '../../stores/useTimetableStore';
import { getWeekDays, formatDisplayTime } from '../../utils/time';
import { Badge } from '../common/Badge';

interface WeekViewProps {
  onSelectSlot: (date: string) => void;
}

export const WeekView: React.FC<WeekViewProps> = ({ onSelectSlot }) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const getScheduleForDate = useTimetableStore((s) => s.getScheduleForDate);
  const getSubjectById = useTimetableStore((s) => s.getSubjectById);
  const setSelectedDate = useTimetableStore((s) => s.setSelectedDate);
  const setViewMode = useTimetableStore((s) => s.setViewMode);

  const weekDays = getWeekDays();

  const handleDayHeaderPress = (date: string) => {
    setSelectedDate(date);
    setViewMode('day');
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {weekDays.map((day) => {
        const schedule = getScheduleForDate(day.date);

        return (
          <View
            key={day.date}
            style={[
              styles.column,
              {
                backgroundColor: currentTheme.colors.surface,
                borderColor: day.isToday ? currentTheme.colors.primary : currentTheme.colors.border,
                borderWidth: day.isToday ? 2 : 1,
              },
            ]}
          >
            {/* Column Header */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => handleDayHeaderPress(day.date)}
              style={[
                styles.colHeader,
                {
                  backgroundColor: day.isToday
                    ? `${currentTheme.colors.primary}22`
                    : currentTheme.colors.surfaceLight,
                  borderBottomColor: currentTheme.colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.colDayName,
                  {
                    color: day.isToday
                      ? currentTheme.colors.primary
                      : currentTheme.colors.textSecondary,
                  },
                ]}
              >
                {day.dayShort.toUpperCase()}
              </Text>
              <Text
                style={[
                  styles.colDayNum,
                  {
                    color: day.isToday
                      ? currentTheme.colors.primary
                      : currentTheme.colors.text,
                  },
                ]}
              >
                {day.dayNumber}
              </Text>
            </TouchableOpacity>

            {/* Slots in this day */}
            <ScrollView
              style={styles.columnBody}
              contentContainerStyle={styles.columnBodyContent}
              showsVerticalScrollIndicator={false}
            >
              {schedule.slots.length === 0 ? (
                <View style={styles.noSlotsBox}>
                  <Text style={[styles.noSlotsText, { color: currentTheme.colors.textMuted }]}>
                    Free Day
                  </Text>
                </View>
              ) : (
                schedule.slots.map((slot) => {
                  const subject = getSubjectById(slot.subjectId);
                  const color = subject?.color || currentTheme.colors.primary;

                  return (
                    <TouchableOpacity
                      key={slot.id}
                      activeOpacity={0.8}
                      onPress={() => handleDayHeaderPress(day.date)}
                      style={[
                        styles.miniSlotCard,
                        {
                          backgroundColor: currentTheme.colors.card,
                          borderColor: currentTheme.colors.border,
                          borderLeftColor: color,
                          borderLeftWidth: 4,
                        },
                      ]}
                    >
                      <View style={styles.miniCardTop}>
                        <Text style={[styles.miniTime, { color: currentTheme.colors.textSecondary }]}>
                          {formatDisplayTime(slot.startTime)}
                        </Text>
                        {slot.isException && (
                          <Badge label="REV" color={currentTheme.colors.warning} size="sm" />
                        )}
                      </View>

                      <Text
                        style={[styles.miniSubject, { color: currentTheme.colors.text }]}
                        numberOfLines={1}
                      >
                        {subject?.shortCode || 'SLOT'}
                      </Text>

                      {Boolean(slot.room) && (
                        <Text
                          style={[styles.miniRoom, { color: currentTheme.colors.textMuted }]}
                          numberOfLines={1}
                        >
                          {slot.room}
                        </Text>
                      )}
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 12,
    gap: 12,
  },
  column: {
    width: 160,
    borderRadius: 14,
    overflow: 'hidden',
  },
  colHeader: {
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  colDayName: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  colDayNum: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  columnBody: {
    flex: 1,
  },
  columnBodyContent: {
    padding: 8,
    gap: 8,
  },
  miniSlotCard: {
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
  },
  miniCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  miniTime: {
    fontSize: 10,
    fontWeight: '600',
  },
  miniSubject: {
    fontSize: 13,
    fontWeight: '700',
  },
  miniRoom: {
    fontSize: 11,
    marginTop: 2,
  },
  noSlotsBox: {
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noSlotsText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});
