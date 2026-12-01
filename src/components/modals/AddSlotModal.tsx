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
import { SlotType } from '../../types/timetable';
import { getDayName } from '../../utils/time';

interface AddSlotModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AddSlotModal: React.FC<AddSlotModalProps> = ({ visible, onClose }) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const subjects = useTimetableStore((s) => s.subjects);
  const addRecurringSlot = useTimetableStore((s) => s.addRecurringSlot);

  const [dayOfWeek, setDayOfWeek] = useState<number>(1); // Monday default
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || '');
  const [startTime, setStartTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('10:00');
  const [slotType, setSlotType] = useState<SlotType>('lecture');
  const [room, setRoom] = useState<string>('');
  const [building, setBuilding] = useState<string>('');

  const slotTypes: SlotType[] = [
    'lecture',
    'lab',
    'tutorial',
    'break',
    'exercise',
    'self_study',
  ];

  const handleSave = () => {
    if (!selectedSubjectId) return;

    addRecurringSlot({
      dayOfWeek,
      subjectId: selectedSubjectId,
      startTime,
      endTime,
      slotType,
      room: room.trim() || undefined,
      building: building.trim() || undefined,
    });

    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.modalBox, { backgroundColor: currentTheme.colors.card, borderColor: currentTheme.colors.border }]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.modalTitle, { color: currentTheme.colors.text }]}>
              Add Recurring Slot
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={currentTheme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
            {/* Day of Week Selector */}
            <Text style={[styles.fieldLabel, { color: currentTheme.colors.textSecondary }]}>
              DAY OF WEEK
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
              {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                <TouchableOpacity
                  key={d}
                  activeOpacity={0.7}
                  onPress={() => setDayOfWeek(d)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        dayOfWeek === d ? currentTheme.colors.primary : currentTheme.colors.surfaceLight,
                      borderColor: currentTheme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: dayOfWeek === d ? '#FFFFFF' : currentTheme.colors.text },
                    ]}
                  >
                    {getDayName(d, true)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Subject Selector */}
            <Text style={[styles.fieldLabel, { color: currentTheme.colors.textSecondary }]}>
              SUBJECT
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
              {subjects.map((sub) => (
                <TouchableOpacity
                  key={sub.id}
                  activeOpacity={0.7}
                  onPress={() => setSelectedSubjectId(sub.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        selectedSubjectId === sub.id ? sub.color : currentTheme.colors.surfaceLight,
                      borderColor: currentTheme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: selectedSubjectId === sub.id ? '#FFFFFF' : currentTheme.colors.text },
                    ]}
                  >
                    {sub.shortCode} - {sub.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Time Inputs */}
            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={[styles.fieldLabel, { color: currentTheme.colors.textSecondary }]}>
                  START TIME (HH:MM)
                </Text>
                <TextInput
                  value={startTime}
                  onChangeText={setStartTime}
                  placeholder="09:00"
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
              </View>

              <View style={styles.col}>
                <Text style={[styles.fieldLabel, { color: currentTheme.colors.textSecondary }]}>
                  END TIME (HH:MM)
                </Text>
                <TextInput
                  value={endTime}
                  onChangeText={setEndTime}
                  placeholder="10:00"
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
              </View>
            </View>

            {/* Slot Type Selector */}
            <Text style={[styles.fieldLabel, { color: currentTheme.colors.textSecondary }]}>
              SLOT TYPE
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
              {slotTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  activeOpacity={0.7}
                  onPress={() => setSlotType(type)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        slotType === type ? currentTheme.colors.primary : currentTheme.colors.surfaceLight,
                      borderColor: currentTheme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: slotType === type ? '#FFFFFF' : currentTheme.colors.text },
                    ]}
                  >
                    {type.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Room & Building */}
            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={[styles.fieldLabel, { color: currentTheme.colors.textSecondary }]}>
                  ROOM / LAB
                </Text>
                <TextInput
                  value={room}
                  onChangeText={setRoom}
                  placeholder="e.g. Lab 301"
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
              </View>

              <View style={styles.col}>
                <Text style={[styles.fieldLabel, { color: currentTheme.colors.textSecondary }]}>
                  BUILDING
                </Text>
                <TextInput
                  value={building}
                  onChangeText={setBuilding}
                  placeholder="e.g. Main Block"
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
              </View>
            </View>
          </ScrollView>

          {/* Footer Save Button */}
          <View style={[styles.footer, { borderTopColor: currentTheme.colors.border }]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleSave}
              style={[styles.saveButton, { backgroundColor: currentTheme.colors.primary }]}
            >
              <Text style={styles.saveButtonText}>Save Recurring Slot</Text>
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
    alignItems: 'center',
    padding: 18,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 4,
  },
  formScroll: {
    paddingHorizontal: 18,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 12,
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 8,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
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
  saveButton: {
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
