import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../stores/useThemeStore';
import { useTimetableStore } from '../../stores/useTimetableStore';
import { formatDisplayTime, timeToMinutes, getCurrentMinutesOfDay } from '../../utils/time';
import { Badge } from '../common/Badge';
import { EffectiveSlot } from '../../types/timetable';

interface NowNextCardProps {
  onStartFocus: (slot: EffectiveSlot) => void;
}

export const NowNextCard: React.FC<NowNextCardProps> = ({ onStartFocus }) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const getNowAndNext = useTimetableStore((s) => s.getNowAndNext);
  const getSubjectById = useTimetableStore((s) => s.getSubjectById);

  const { nowSlot, nextSlot } = getNowAndNext();
  const currentMinutes = getCurrentMinutesOfDay();

  const nowSubject = nowSlot ? getSubjectById(nowSlot.subjectId) : undefined;
  const nextSubject = nextSlot ? getSubjectById(nextSlot.subjectId) : undefined;

  const nowColor = nowSubject?.color || currentTheme.colors.primary;
  const nextColor = nextSubject?.color || currentTheme.colors.accent;

  const remainingMins = nowSlot
    ? Math.max(0, timeToMinutes(nowSlot.endTime) - currentMinutes)
    : 0;

  return (
    <View style={styles.container}>
      {/* NOW Section */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: currentTheme.colors.card,
            borderColor: nowSlot ? nowColor : currentTheme.colors.border,
            borderWidth: nowSlot ? 2 : 1,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.indicatorRow}>
            <View
              style={[
                styles.pulseDot,
                { backgroundColor: nowSlot ? currentTheme.colors.success : currentTheme.colors.textMuted },
              ]}
            />
            <Text style={[styles.sectionLabel, { color: currentTheme.colors.textSecondary }]}>
              HAPPENING NOW
            </Text>
          </View>
          {nowSlot && (
            <Badge
              label={`${remainingMins}m left`}
              color={nowColor}
              variant="solid"
              size="sm"
            />
          )}
        </View>

        {nowSlot ? (
          <View style={styles.slotBody}>
            <View style={styles.slotInfo}>
              <Text style={[styles.slotTitle, { color: currentTheme.colors.text }]} numberOfLines={1}>
                {nowSubject?.name || 'Current Class'}
              </Text>
              <Text style={[styles.slotMeta, { color: currentTheme.colors.textSecondary }]}>
                {formatDisplayTime(nowSlot.startTime)} – {formatDisplayTime(nowSlot.endTime)}
                {nowSlot.room ? ` • ${nowSlot.room}` : ''}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => onStartFocus(nowSlot)}
              style={[styles.focusButton, { backgroundColor: nowColor }]}
            >
              <Ionicons name="hourglass" size={16} color="#FFFFFF" />
              <Text style={styles.focusButtonText}>Focus</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.idleBody}>
            <Ionicons name="cafe-outline" size={24} color={currentTheme.colors.primary} />
            <Text style={[styles.idleText, { color: currentTheme.colors.textSecondary }]}>
              No active session right now. Take a breath or prepare ahead!
            </Text>
          </View>
        )}
      </View>

      {/* NEXT Section */}
      {nextSlot && (
        <View
          style={[
            styles.nextCard,
            {
              backgroundColor: currentTheme.colors.surface,
              borderColor: currentTheme.colors.border,
            },
          ]}
        >
          <View style={styles.nextHeader}>
            <Text style={[styles.nextLabel, { color: currentTheme.colors.textSecondary }]}>
              UP NEXT
            </Text>
            <Text style={[styles.nextTime, { color: nextColor }]}>
              Starts at {formatDisplayTime(nextSlot.startTime)}
            </Text>
          </View>

          <View style={styles.nextBody}>
            <View style={[styles.nextColorStrip, { backgroundColor: nextColor }]} />
            <View style={styles.nextInfo}>
              <Text style={[styles.nextTitle, { color: currentTheme.colors.text }]} numberOfLines={1}>
                {nextSubject?.name || 'Upcoming Class'}
              </Text>
              <Text style={[styles.nextLocation, { color: currentTheme.colors.textSecondary }]}>
                {[nextSlot.room, nextSlot.building].filter(Boolean).join(', ') || 'Campus'}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
  },
  card: {
    borderRadius: 16,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  slotBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  slotInfo: {
    flex: 1,
  },
  slotTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  slotMeta: {
    fontSize: 13,
    fontWeight: '500',
  },
  focusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  focusButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  idleBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  idleText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  nextCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  nextHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  nextLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  nextTime: {
    fontSize: 12,
    fontWeight: '700',
  },
  nextBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  nextColorStrip: {
    width: 4,
    height: 32,
    borderRadius: 2,
  },
  nextInfo: {
    flex: 1,
  },
  nextTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  nextLocation: {
    fontSize: 12,
    marginTop: 2,
  },
});
