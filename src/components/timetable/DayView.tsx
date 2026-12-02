import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../stores/useThemeStore';
import { useTimetableStore } from '../../stores/useTimetableStore';
import { SlotCard } from './SlotCard';
import { getWeekDays } from '../../utils/time';
import { EffectiveSlot } from '../../types/timetable';

interface DayViewProps {
  onOpenAddModal: () => void;
  onOpenExceptionModal: (slot: EffectiveSlot) => void;
  onStartFocus: (slot: EffectiveSlot) => void;
  onEditSlot?: (slot: EffectiveSlot) => void;
  onDeleteSlot?: (slot: EffectiveSlot) => void;
}

export const DayView: React.FC<DayViewProps> = ({
  onOpenAddModal,
  onOpenExceptionModal,
  onStartFocus,
  onEditSlot,
  onDeleteSlot,
}) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const selectedDate = useTimetableStore((s) => s.selectedDate);
  const setSelectedDate = useTimetableStore((s) => s.setSelectedDate);
  const getScheduleForDate = useTimetableStore((s) => s.getScheduleForDate);
  const getSubjectById = useTimetableStore((s) => s.getSubjectById);

  const schedule = getScheduleForDate(selectedDate);
  const weekDays = getWeekDays();

  return (
    <View style={styles.container}>
      {/* 7-Day Quick Strip */}
      <View style={[styles.weekStrip, { backgroundColor: currentTheme.colors.surface, borderBottomColor: currentTheme.colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stripScroll}>
          {weekDays.map((item) => {
            const isSelected = item.date === selectedDate;
            return (
              <TouchableOpacity
                key={item.date}
                activeOpacity={0.7}
                onPress={() => setSelectedDate(item.date)}
                style={[
                  styles.dayPill,
                  {
                    backgroundColor: isSelected
                      ? currentTheme.colors.primary
                      : item.isToday
                      ? `${currentTheme.colors.primary}18`
                      : 'transparent',
                    borderColor: isSelected
                      ? currentTheme.colors.primary
                      : item.isToday
                      ? currentTheme.colors.primary
                      : currentTheme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.pillDayName,
                    {
                      color: isSelected
                        ? '#FFFFFF'
                        : item.isToday
                        ? currentTheme.colors.primary
                        : currentTheme.colors.textSecondary,
                    },
                  ]}
                >
                  {item.dayShort}
                </Text>
                <Text
                  style={[
                    styles.pillDayNum,
                    {
                      color: isSelected
                        ? '#FFFFFF'
                        : item.isToday
                        ? currentTheme.colors.primary
                        : currentTheme.colors.text,
                    },
                  ]}
                >
                  {item.dayNumber}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main Slots List */}
      <ScrollView
        contentContainerStyle={styles.slotsScroll}
        showsVerticalScrollIndicator={false}
      >
        {schedule.slots.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIconCircle, { backgroundColor: currentTheme.colors.surfaceLight }]}>
              <Ionicons name="sunny-outline" size={36} color={currentTheme.colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: currentTheme.colors.text }]}>
              No Classes Scheduled
            </Text>
            <Text style={[styles.emptySubtitle, { color: currentTheme.colors.textSecondary }]}>
              Enjoy your free day or add a study block to keep your streak going!
            </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onOpenAddModal}
              style={[styles.emptyButton, { backgroundColor: currentTheme.colors.primary }]}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={styles.emptyButtonText}>Add Slot</Text>
            </TouchableOpacity>
          </View>
        ) : (
          schedule.slots.map((slot) => {
            const subject = getSubjectById(slot.subjectId);
            return (
              <SlotCard
                key={slot.id}
                slot={slot}
                subject={subject}
                onDelayPress={() => onOpenExceptionModal(slot)}
                onFocusPress={() => onStartFocus(slot)}
                onEditPress={onEditSlot ? () => onEditSlot(slot) : undefined}
                onDeletePress={onDeleteSlot ? () => onDeleteSlot(slot) : undefined}
              />
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  weekStrip: {
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  stripScroll: {
    paddingHorizontal: 12,
    gap: 8,
  },
  dayPill: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    height: 64,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  pillDayName: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  pillDayNum: {
    fontSize: 17,
    fontWeight: '800',
  },
  slotsScroll: {
    padding: 16,
    paddingBottom: 80,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
