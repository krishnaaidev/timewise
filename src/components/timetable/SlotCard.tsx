import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EffectiveSlot, Subject } from '../../types/timetable';
import { useThemeStore } from '../../stores/useThemeStore';
import { useTimetableStore } from '../../stores/useTimetableStore';
import { useGamificationStore } from '../../stores/useGamificationStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { getRoleLabels } from '../../utils/roleLabels';
import { formatDisplayTime, timeToMinutes, getCurrentMinutesOfDay } from '../../utils/time';
import { Badge } from '../common/Badge';

interface SlotCardProps {
  slot: EffectiveSlot;
  subject?: Subject;
  onDelayPress?: () => void;
  onFocusPress?: () => void;
  onEditPress?: () => void;
  onDeletePress?: () => void;
}

export const SlotCard: React.FC<SlotCardProps> = ({
  slot,
  subject,
  onDelayPress,
  onFocusPress,
  onEditPress,
  onDeletePress,
}) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const user = useAuthStore((s) => s.user);
  const roleLabels = getRoleLabels(user?.workspaceMode);
  const toggleSlotCompleted = useTimetableStore((s) => s.toggleSlotCompleted);
  const addXp = useGamificationStore((s) => s.addXp);

  const subjectColor = subject?.color || currentTheme.colors.primary;
  const isCompleted = Boolean(slot.isCompleted);

  const currentMins = getCurrentMinutesOfDay();
  const startMins = timeToMinutes(slot.startTime);
  const endMins = timeToMinutes(slot.endTime);
  const isNow = currentMins >= startMins && currentMins < endMins;

  const handleToggleComplete = () => {
    toggleSlotCompleted(slot.id);
    if (!isCompleted) {
      addXp(25, 'Slot Completed');
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: currentTheme.colors.card,
          borderColor: isNow ? subjectColor : currentTheme.colors.border,
          borderWidth: isNow ? 2 : 1,
          opacity: isCompleted ? 0.6 : 1,
        },
      ]}
    >
      {/* Subject Color Accent Strip */}
      <View style={[styles.accentStrip, { backgroundColor: subjectColor }]} />

      <View style={styles.content}>
        {/* Top Info Row */}
        <View style={styles.headerRow}>
          <View style={styles.titleArea}>
            <View style={styles.badgeRow}>
              <Badge
                label={subject?.shortCode || 'SLOT'}
                color={subjectColor}
                variant="solid"
                size="sm"
              />
              <Badge
                label={(roleLabels.slotTypeLabels[slot.slotType] || slot.slotType).toUpperCase()}
                color={currentTheme.colors.textSecondary}
                variant="subtle"
                size="sm"
              />
              {slot.isException && (
                <Badge
                  label={slot.overrideType === 'reschedule' ? 'RESCHEDULED' : 'EXCEPTION'}
                  color={currentTheme.colors.warning}
                  variant="solid"
                  size="sm"
                />
              )}
            </View>

            <Text
              style={[
                styles.subjectTitle,
                {
                  color: currentTheme.colors.text,
                  textDecorationLine: isCompleted ? 'line-through' : 'none',
                },
              ]}
              numberOfLines={1}
            >
              {subject?.name || roleLabels.slotFallbackName}
            </Text>
          </View>

          {/* Completion Checkbox */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleToggleComplete}
            style={[
              styles.checkButton,
              {
                borderColor: isCompleted ? currentTheme.colors.success : currentTheme.colors.border,
                backgroundColor: isCompleted ? currentTheme.colors.success : 'transparent',
              },
            ]}
          >
            {isCompleted && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
          </TouchableOpacity>
        </View>

        {/* Location & Time Row */}
        <View style={styles.detailsRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={14} color={currentTheme.colors.textSecondary} />
            <Text style={[styles.metaText, { color: currentTheme.colors.textSecondary }]}>
              {formatDisplayTime(slot.startTime)} – {formatDisplayTime(slot.endTime)}
            </Text>
          </View>

          {Boolean(slot.room || slot.building) && (
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={14} color={currentTheme.colors.textSecondary} />
              <Text style={[styles.metaText, { color: currentTheme.colors.textSecondary }]}>
                {[slot.room, slot.building].filter(Boolean).join(', ')}
              </Text>
            </View>
          )}
        </View>

        {/* Exception Reason Banner */}
        {slot.isException && Boolean(slot.exceptionReason) && (
          <View style={[styles.exceptionBanner, { backgroundColor: `${currentTheme.colors.warning}18` }]}>
            <Ionicons name="alert-circle-outline" size={14} color={currentTheme.colors.warning} />
            <Text style={[styles.exceptionText, { color: currentTheme.colors.warning }]}>
              {slot.exceptionReason}
            </Text>
          </View>
        )}

        {/* Action Buttons Tray */}
        <View style={[styles.actionsTray, { borderTopColor: currentTheme.colors.border }]}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onDelayPress}
            style={[styles.trayAction, { backgroundColor: currentTheme.colors.surfaceLight }]}
          >
            <Ionicons name="hourglass-outline" size={13} color={currentTheme.colors.text} />
            <Text style={[styles.trayActionText, { color: currentTheme.colors.text }]}>
              Delay / Override
            </Text>
          </TouchableOpacity>

          {onEditPress && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onEditPress}
              style={[styles.trayAction, { backgroundColor: currentTheme.colors.surfaceLight }]}
            >
              <Ionicons name="create-outline" size={13} color={currentTheme.colors.text} />
              <Text style={[styles.trayActionText, { color: currentTheme.colors.text }]}>
                Edit
              </Text>
            </TouchableOpacity>
          )}

          {onDeletePress && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onDeletePress}
              style={[styles.trayAction, { backgroundColor: `${currentTheme.colors.error}18` }]}
            >
              <Ionicons name="trash-outline" size={13} color={currentTheme.colors.error} />
              <Text style={[styles.trayActionText, { color: currentTheme.colors.error }]}>
                Delete
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onFocusPress}
            style={[styles.trayAction, { backgroundColor: `${subjectColor}20` }]}
          >
            <Ionicons name="play" size={13} color={subjectColor} />
            <Text style={[styles.trayActionText, { color: subjectColor, fontWeight: '700' }]}>
              Start Focus
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    marginBottom: 12,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  accentStrip: {
    width: 6,
  },
  content: {
    flex: 1,
    padding: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleArea: {
    flex: 1,
    marginRight: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  subjectTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  checkButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    fontWeight: '500',
  },
  exceptionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    marginTop: 8,
  },
  exceptionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionsTray: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  trayAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  trayActionText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
