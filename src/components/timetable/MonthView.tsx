import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
} from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../stores/useThemeStore';
import { useTimetableStore } from '../../stores/useTimetableStore';
import { useFocusStore } from '../../stores/useFocusStore';

export const MonthView: React.FC = () => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const selectedDate = useTimetableStore((s) => s.selectedDate);
  const setSelectedDate = useTimetableStore((s) => s.setSelectedDate);
  const setViewMode = useTimetableStore((s) => s.setViewMode);
  const exceptions = useTimetableStore((s) => s.exceptions);
  const exams = useFocusStore((s) => s.exams);

  const [cursorMonth, setCursorMonth] = useState<Date>(new Date(selectedDate + 'T00:00:00'));

  const monthStart = startOfMonth(cursorMonth);
  const monthEnd = endOfMonth(cursorMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days: Date[] = [];
  let curr = calStart;
  while (curr <= calEnd) {
    days.push(curr);
    curr = addDays(curr, 1);
  }

  const today = new Date();
  const weekHeaders = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const handleSelectDay = (d: Date) => {
    setSelectedDate(format(d, 'yyyy-MM-dd'));
    setViewMode('day');
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Month Switcher */}
      <View style={[styles.monthHeader, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}>
        <TouchableOpacity onPress={() => setCursorMonth(subMonths(cursorMonth, 1))} style={styles.navBtn}>
          <Ionicons name="chevron-back" size={20} color={currentTheme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.monthTitle, { color: currentTheme.colors.text }]}>
          {format(cursorMonth, 'MMMM yyyy')}
        </Text>
        <TouchableOpacity onPress={() => setCursorMonth(addMonths(cursorMonth, 1))} style={styles.navBtn}>
          <Ionicons name="chevron-forward" size={20} color={currentTheme.colors.text} />
        </TouchableOpacity>
      </View>

      {/* Weekday Labels */}
      <View style={styles.weekRow}>
        {weekHeaders.map((w) => (
          <Text key={w} style={[styles.weekLabel, { color: currentTheme.colors.textSecondary }]}>
            {w}
          </Text>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={styles.grid}>
        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const inMonth = isSameMonth(day, cursorMonth);
          const isToday = isSameDay(day, today);
          const isSelected = dateStr === selectedDate;
          const hasException = exceptions.some((e) => e.date === dateStr);
          const hasExam = exams.some((ex) => ex.date === dateStr);

          return (
            <TouchableOpacity
              key={dateStr}
              activeOpacity={0.7}
              onPress={() => handleSelectDay(day)}
              style={[
                styles.dayCell,
                {
                  backgroundColor: isSelected
                    ? currentTheme.colors.primary
                    : isToday
                    ? `${currentTheme.colors.primary}20`
                    : currentTheme.colors.surface,
                  borderColor: isToday ? currentTheme.colors.primary : currentTheme.colors.border,
                  opacity: inMonth ? 1 : 0.35,
                },
              ]}
            >
              <Text
                style={[
                  styles.dayNum,
                  { color: isSelected ? '#FFFFFF' : currentTheme.colors.text },
                ]}
              >
                {day.getDate()}
              </Text>
              <View style={styles.dotsRow}>
                {hasException && (
                  <View style={[styles.dot, { backgroundColor: currentTheme.colors.warning }]} />
                )}
                {hasExam && (
                  <View style={[styles.dot, { backgroundColor: currentTheme.colors.error }]} />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: currentTheme.colors.warning }]} />
          <Text style={[styles.legendText, { color: currentTheme.colors.textSecondary }]}>
            One-Time Exception
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: currentTheme.colors.error }]} />
          <Text style={[styles.legendText, { color: currentTheme.colors.textSecondary }]}>
            Viva / Exam Deadline
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  navBtn: {
    padding: 6,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  dayCell: {
    width: '13.4%',
    aspectRatio: 1,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  dayNum: {
    fontSize: 13,
    fontWeight: '700',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 3,
    height: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
