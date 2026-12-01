import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../stores/useThemeStore';
import { useTimetableStore } from '../../stores/useTimetableStore';
import { EffectiveSlot, OverrideType } from '../../types/timetable';
import { formatDisplayTime, timeToMinutes, minutesToTime } from '../../utils/time';

interface ExceptionModalProps {
  visible: boolean;
  slot: EffectiveSlot | null;
  onClose: () => void;
}

export const ExceptionModal: React.FC<ExceptionModalProps> = ({
  visible,
  slot,
  onClose,
}) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const createException = useTimetableStore((s) => s.createException);
  const getSubjectById = useTimetableStore((s) => s.getSubjectById);

  if (!slot) return null;

  const subject = getSubjectById(slot.subjectId);

  const [overrideType, setOverrideType] = useState<OverrideType>('reschedule');
  const [delayMinutes, setDelayMinutes] = useState<number>(60); // 1 hour default
  const [customStartTime, setCustomStartTime] = useState<string>(slot.startTime);
  const [customEndTime, setCustomEndTime] = useState<string>(slot.endTime);
  const [reason, setReason] = useState<string>('Viva / Lab postponed by 1 hour');

  const applyDelayQuickly = (mins: number) => {
    setDelayMinutes(mins);
    const startM = timeToMinutes(slot.startTime) + mins;
    const endM = timeToMinutes(slot.endTime) + mins;
    setCustomStartTime(minutesToTime(startM));
    setCustomEndTime(minutesToTime(endM));
    setReason(`Delayed by ${mins} minutes`);
  };

  const handleApplyOverride = () => {
    const originalSlotId = slot.originalSlotId || slot.id.replace(/^eff-/, '').split('-')[0];

    createException({
      date: slot.date,
      recurringSlotId: originalSlotId,
      overrideType,
      newStartTime: overrideType === 'reschedule' ? customStartTime : undefined,
      newEndTime: overrideType === 'reschedule' ? customEndTime : undefined,
      reason: reason.trim() || undefined,
    });

    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.modalBox, { backgroundColor: currentTheme.colors.card, borderColor: currentTheme.colors.border }]}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={[styles.modalTitle, { color: currentTheme.colors.text }]}>
                One-Time Schedule Exception
              </Text>
              <Text style={[styles.targetDateText, { color: currentTheme.colors.textSecondary }]}>
                Date: {slot.date} • {subject?.name || 'Class'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={currentTheme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
            {/* USP Informational Banner */}
            <View style={[styles.uspBanner, { backgroundColor: `${currentTheme.colors.primary}18`, borderColor: currentTheme.colors.primary }]}>
              <Ionicons name="shield-checkmark" size={18} color={currentTheme.colors.primary} />
              <Text style={[styles.uspText, { color: currentTheme.colors.text }]}>
                <Text style={{ fontWeight: '800' }}>Smart Override Guarantee:</Text> This change applies <Text style={{ fontWeight: '800' }}>ONLY to {slot.date}</Text>. Next week will automatically follow your regular timetable.
              </Text>
            </View>

            {/* Override Action Type */}
            <Text style={[styles.fieldLabel, { color: currentTheme.colors.textSecondary }]}>
              ACTION FOR THIS DATE
            </Text>
            <View style={styles.typeRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setOverrideType('reschedule')}
                style={[
                  styles.typeButton,
                  {
                    backgroundColor:
                      overrideType === 'reschedule' ? currentTheme.colors.primary : currentTheme.colors.surfaceLight,
                    borderColor: currentTheme.colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="time-outline"
                  size={16}
                  color={overrideType === 'reschedule' ? '#FFFFFF' : currentTheme.colors.text}
                />
                <Text
                  style={[
                    styles.typeButtonText,
                    { color: overrideType === 'reschedule' ? '#FFFFFF' : currentTheme.colors.text },
                  ]}
                >
                  Reschedule / Delay
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setOverrideType('cancel')}
                style={[
                  styles.typeButton,
                  {
                    backgroundColor:
                      overrideType === 'cancel' ? currentTheme.colors.error : currentTheme.colors.surfaceLight,
                    borderColor: currentTheme.colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="close-circle-outline"
                  size={16}
                  color={overrideType === 'cancel' ? '#FFFFFF' : currentTheme.colors.text}
                />
                <Text
                  style={[
                    styles.typeButtonText,
                    { color: overrideType === 'cancel' ? '#FFFFFF' : currentTheme.colors.text },
                  ]}
                >
                  Cancel Slot
                </Text>
              </TouchableOpacity>
            </View>

            {overrideType === 'reschedule' && (
              <>
                {/* Quick Delay Presets */}
                <Text style={[styles.fieldLabel, { color: currentTheme.colors.textSecondary }]}>
                  QUICK DELAY PRESETS
                </Text>
                <View style={styles.presetRow}>
                  {[30, 60, 90, 120].map((mins) => (
                    <TouchableOpacity
                      key={mins}
                      activeOpacity={0.7}
                      onPress={() => applyDelayQuickly(mins)}
                      style={[
                        styles.presetPill,
                        {
                          backgroundColor:
                            delayMinutes === mins
                              ? currentTheme.colors.warning
                              : currentTheme.colors.surfaceLight,
                          borderColor: currentTheme.colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.presetText,
                          {
                            color: delayMinutes === mins ? '#000000' : currentTheme.colors.text,
                            fontWeight: '700',
                          },
                        ]}
                      >
                        +{mins >= 60 ? `${mins / 60}h` : `${mins}m`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* New Start / End Times */}
                <View style={styles.twoCol}>
                  <View style={styles.col}>
                    <Text style={[styles.fieldLabel, { color: currentTheme.colors.textSecondary }]}>
                      NEW START
                    </Text>
                    <TextInput
                      value={customStartTime}
                      onChangeText={setCustomStartTime}
                      style={[
                        styles.input,
                        {
                          backgroundColor: currentTheme.colors.surfaceLight,
                          borderColor: currentTheme.colors.border,
                          color: currentTheme.colors.text,
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.col}>
                    <Text style={[styles.fieldLabel, { color: currentTheme.colors.textSecondary }]}>
                      NEW END
                    </Text>
                    <TextInput
                      value={customEndTime}
                      onChangeText={setCustomEndTime}
                      style={[
                        styles.input,
                        {
                          backgroundColor: currentTheme.colors.surfaceLight,
                          borderColor: currentTheme.colors.border,
                          color: currentTheme.colors.text,
                        },
                      ]}
                    />
                  </View>
                </View>
              </>
            )}

            {/* Reason */}
            <Text style={[styles.fieldLabel, { color: currentTheme.colors.textSecondary }]}>
              REASON (OPTIONAL)
            </Text>
            <TextInput
              value={reason}
              onChangeText={setReason}
              placeholder="e.g. Professor delayed, Viva moved"
              placeholderTextColor={currentTheme.colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: currentTheme.colors.surfaceLight,
                  borderColor: currentTheme.colors.border,
                  color: currentTheme.colors.text,
                },
              ]}
            />
          </ScrollView>

          {/* Footer */}
          <View style={[styles.footer, { borderTopColor: currentTheme.colors.border }]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleApplyOverride}
              style={[
                styles.applyBtn,
                {
                  backgroundColor:
                    overrideType === 'cancel'
                      ? currentTheme.colors.error
                      : currentTheme.colors.primary,
                },
              ]}
            >
              <Text style={styles.applyBtnText}>
                {overrideType === 'cancel' ? 'Confirm Cancellation' : 'Apply Smart Exception'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 18,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  targetDateText: {
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  formScroll: {
    paddingHorizontal: 18,
  },
  uspBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  uspText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 12,
    marginBottom: 6,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  typeButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 10,
  },
  presetPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 13,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 12,
  },
  col: {
    flex: 1,
  },
  input: {
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  applyBtn: {
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
