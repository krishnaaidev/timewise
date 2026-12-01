import React, { useEffect, useState } from 'react';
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
import { timeToMinutes, minutesToTime } from '../../utils/time';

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
  const { colors } = currentTheme;
  const createException = useTimetableStore((s) => s.createException);
  const getSubjectById = useTimetableStore((s) => s.getSubjectById);

  const [overrideType, setOverrideType] = useState<OverrideType>('reschedule');
  const [delayMinutes, setDelayMinutes] = useState<number>(60);
  const [customStartTime, setCustomStartTime] = useState<string>('');
  const [customEndTime, setCustomEndTime] = useState<string>('');
  const [reason, setReason] = useState<string>('');

  useEffect(() => {
    if (slot) {
      setOverrideType('reschedule');
      setDelayMinutes(60);
      setCustomStartTime(slot.startTime);
      setCustomEndTime(slot.endTime);
      setReason('');
    }
  }, [slot]);

  if (!slot) return null;

  const subject = getSubjectById(slot.subjectId);

  const applyDelayQuickly = (mins: number) => {
    setDelayMinutes(mins);
    const startM = timeToMinutes(slot.startTime) + mins;
    const endM = timeToMinutes(slot.endTime) + mins;
    setCustomStartTime(minutesToTime(startM));
    setCustomEndTime(minutesToTime(endM));
    setReason(`Delayed by ${mins} minutes`);
  };

  const handleApplyOverride = () => {
    createException({
      date: slot.date,
      recurringSlotId: slot.originalSlotId,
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
        <View style={[styles.modalBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                One-Time Exception
              </Text>
              <Text style={[styles.targetDateText, { color: colors.textSecondary }]}>
                {slot.date} · {subject?.name || 'Slot'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
            <View style={[styles.uspBanner, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Text style={[styles.uspText, { color: colors.textSecondary }]}>
                Applies only to <Text style={{ color: colors.text, fontWeight: '700' }}>{slot.date}</Text>. Your recurring weekly schedule automatically reverts next week.
              </Text>
            </View>

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Action
            </Text>
            <View style={styles.typeRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setOverrideType('reschedule')}
                style={[
                  styles.typeButton,
                  {
                    backgroundColor: overrideType === 'reschedule' ? colors.primary : colors.background,
                    borderColor: overrideType === 'reschedule' ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={[styles.typeButtonText, { color: overrideType === 'reschedule' ? '#FFFFFF' : colors.text }]}>
                  Reschedule / Delay
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setOverrideType('cancel')}
                style={[
                  styles.typeButton,
                  {
                    backgroundColor: overrideType === 'cancel' ? colors.error : colors.background,
                    borderColor: overrideType === 'cancel' ? colors.error : colors.border,
                  },
                ]}
              >
                <Text style={[styles.typeButtonText, { color: overrideType === 'cancel' ? '#FFFFFF' : colors.text }]}>
                  Cancel for Today
                </Text>
              </TouchableOpacity>
            </View>

            {overrideType === 'reschedule' && (
              <>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  Quick delay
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
                          backgroundColor: delayMinutes === mins ? colors.primary : colors.background,
                          borderColor: delayMinutes === mins ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.presetText,
                          { color: delayMinutes === mins ? '#FFFFFF' : colors.text },
                        ]}
                      >
                        +{mins >= 60 ? `${mins / 60}h` : `${mins}m`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.twoCol}>
                  <View style={styles.col}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                      New start
                    </Text>
                    <TextInput
                      value={customStartTime}
                      onChangeText={setCustomStartTime}
                      style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                    />
                  </View>

                  <View style={styles.col}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                      New end
                    </Text>
                    <TextInput
                      value={customEndTime}
                      onChangeText={setCustomEndTime}
                      style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                    />
                  </View>
                </View>
              </>
            )}

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Note (optional)
            </Text>
            <TextInput
              value={reason}
              onChangeText={setReason}
              placeholder="e.g. Viva postponed"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
            />
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleApplyOverride}
              style={[
                styles.applyBtn,
                { backgroundColor: overrideType === 'cancel' ? colors.error : colors.primary },
              ]}
            >
              <Text style={styles.applyBtnText}>
                {overrideType === 'cancel' ? 'Confirm Cancellation' : 'Apply Exception'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalBox: { borderTopLeftRadius: 12, borderTopRightRadius: 12, borderWidth: 1, maxHeight: '85%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 16, fontWeight: '700' },
  targetDateText: { fontSize: 12, marginTop: 2 },
  closeBtn: { padding: 4 },
  formScroll: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14 },
  uspBanner: { padding: 12, borderRadius: 6, borderWidth: 1, marginBottom: 8 },
  uspText: { fontSize: 12, lineHeight: 18 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginTop: 12, marginBottom: 6 },
  typeRow: { flexDirection: 'row', gap: 10 },
  typeButton: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 6, borderWidth: 1 },
  typeButtonText: { fontSize: 13, fontWeight: '600' },
  presetRow: { flexDirection: 'row', gap: 10 },
  presetPill: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 6, borderWidth: 1 },
  presetText: { fontSize: 13, fontWeight: '600' },
  twoCol: { flexDirection: 'row', gap: 12 },
  col: { flex: 1 },
  input: { height: 42, borderRadius: 6, borderWidth: 1, paddingHorizontal: 12, fontSize: 14 },
  footer: { padding: 16, borderTopWidth: 1 },
  applyBtn: { height: 44, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
  applyBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
});
