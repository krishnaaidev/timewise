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
import { useAuthStore } from '../../stores/useAuthStore';
import { getRoleLabels } from '../../utils/roleLabels';
import { RecurringSlot, SlotType } from '../../types/timetable';
import { getDayName } from '../../utils/time';
import { AddSubjectModal } from './AddSubjectModal';

interface AddSlotModalProps {
  visible: boolean;
  onClose: () => void;
  editingSlot?: RecurringSlot | null;
}

export const AddSlotModal: React.FC<AddSlotModalProps> = ({ visible, onClose, editingSlot }) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const { colors } = currentTheme;
  const user = useAuthStore((s) => s.user);
  const roleLabels = getRoleLabels(user?.workspaceMode);
  const subjects = useTimetableStore((s) => s.subjects);
  const addRecurringSlot = useTimetableStore((s) => s.addRecurringSlot);
  const updateRecurringSlot = useTimetableStore((s) => s.updateRecurringSlot);
  const deleteRecurringSlot = useTimetableStore((s) => s.deleteRecurringSlot);

  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || '');
  const [startTime, setStartTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('10:00');
  const [slotType, setSlotType] = useState<SlotType>('lecture');
  const [room, setRoom] = useState<string>('');
  const [building, setBuilding] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setError('');
    if (editingSlot) {
      setDayOfWeek(editingSlot.dayOfWeek);
      setSelectedSubjectId(editingSlot.subjectId);
      setStartTime(editingSlot.startTime);
      setEndTime(editingSlot.endTime);
      setSlotType(editingSlot.slotType);
      setRoom(editingSlot.room || '');
      setBuilding(editingSlot.building || '');
    } else {
      setDayOfWeek(1);
      setSelectedSubjectId(subjects[0]?.id || '');
      setStartTime('09:00');
      setEndTime('10:00');
      setSlotType('lecture');
      setRoom('');
      setBuilding('');
    }
  }, [visible, editingSlot]);

  useEffect(() => {
    if (!selectedSubjectId && subjects.length > 0) {
      setSelectedSubjectId(subjects[0].id);
    }
  }, [subjects, selectedSubjectId]);

  const slotTypes: SlotType[] = [
    'lecture',
    'lab',
    'tutorial',
    'break',
    'exercise',
    'self_study',
  ];

  const handleSave = () => {
    if (!selectedSubjectId) {
      setError(`Create or select a ${roleLabels.entitySingular.toLowerCase()} first.`);
      return;
    }
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!timeRegex.test(startTime.trim()) || !timeRegex.test(endTime.trim())) {
      setError('Use 24-hour HH:MM format (e.g. 09:00 and 10:00).');
      return;
    }

    const payload = {
      dayOfWeek,
      subjectId: selectedSubjectId,
      startTime: startTime.trim(),
      endTime: endTime.trim(),
      slotType,
      room: room.trim() || undefined,
      building: building.trim() || undefined,
    };

    if (editingSlot) {
      updateRecurringSlot(editingSlot.id, payload);
    } else {
      addRecurringSlot(payload);
    }

    setError('');
    onClose();
  };

  const handleDelete = () => {
    if (!editingSlot) return;
    deleteRecurringSlot(editingSlot.id);
    setError('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.modalBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {editingSlot ? roleLabels.slotTitleEdit : roleLabels.slotTitleAdd}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Day of week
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
                      backgroundColor: dayOfWeek === d ? colors.primary : colors.background,
                      borderColor: dayOfWeek === d ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: dayOfWeek === d ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    {getDayName(d, true)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.subHeaderRow}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                {roleLabels.entitySingular}
              </Text>
              <TouchableOpacity onPress={() => setSubjectModalOpen(true)}>
                <Text style={[styles.newSubLink, { color: colors.primary }]}>
                  + New {roleLabels.entitySingular.toLowerCase()}
                </Text>
              </TouchableOpacity>
            </View>

            {subjects.length === 0 ? (
              <TouchableOpacity
                onPress={() => setSubjectModalOpen(true)}
                style={[styles.emptySubBtn, { borderColor: colors.primary, backgroundColor: `${colors.primary}10` }]}
              >
                <Text style={[styles.emptySubText, { color: colors.primary }]}>
                  No {roleLabels.entityPlural.toLowerCase()} yet — tap to create your first {roleLabels.entitySingular.toLowerCase()}
                </Text>
              </TouchableOpacity>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
                {subjects.map((sub) => (
                  <TouchableOpacity
                    key={sub.id}
                    activeOpacity={0.7}
                    onPress={() => setSelectedSubjectId(sub.id)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selectedSubjectId === sub.id ? sub.color : colors.background,
                        borderColor: selectedSubjectId === sub.id ? sub.color : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: selectedSubjectId === sub.id ? '#FFFFFF' : colors.text },
                      ]}
                    >
                      {sub.shortCode} · {sub.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  Start (HH:MM)
                </Text>
                <TextInput
                  value={startTime}
                  onChangeText={setStartTime}
                  placeholder="09:00"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                />
              </View>

              <View style={styles.col}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  End (HH:MM)
                </Text>
                <TextInput
                  value={endTime}
                  onChangeText={setEndTime}
                  placeholder="10:00"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                />
              </View>
            </View>

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Slot type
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
                      backgroundColor: slotType === type ? colors.primary : colors.background,
                      borderColor: slotType === type ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: slotType === type ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    {roleLabels.slotTypeLabels[type] || type.replace('_', ' ')}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  {roleLabels.roomLabel}
                </Text>
                <TextInput
                  value={room}
                  onChangeText={setRoom}
                  placeholder="Optional"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                />
              </View>

              <View style={styles.col}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  {roleLabels.buildingLabel}
                </Text>
                <TextInput
                  value={building}
                  onChangeText={setBuilding}
                  placeholder="Optional"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                />
              </View>
            </View>

            {Boolean(error) && (
              <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            )}
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: colors.border, flexDirection: 'row', gap: 10 }]}>
            {editingSlot && (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleDelete}
                style={[styles.saveButton, { flex: 1, backgroundColor: `${colors.error}18`, borderWidth: 1, borderColor: colors.error }]}
              >
                <Text style={[styles.saveButtonText, { color: colors.error }]}>Delete</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleSave}
              style={[styles.saveButton, { flex: 2, backgroundColor: colors.primary }]}
            >
              <Text style={styles.saveButtonText}>{editingSlot ? 'Update Slot' : 'Save Slot'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <AddSubjectModal visible={subjectModalOpen} onClose={() => setSubjectModalOpen(false)} />
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalBox: { borderTopLeftRadius: 12, borderTopRightRadius: 12, borderWidth: 1, maxHeight: '88%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 16, fontWeight: '700' },
  closeBtn: { padding: 4 },
  formScroll: { paddingHorizontal: 16, paddingBottom: 14 },
  subHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, marginBottom: 6 },
  newSubLink: { fontSize: 12, fontWeight: '600' },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginTop: 12, marginBottom: 6 },
  chipRow: { flexDirection: 'row', marginBottom: 4 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 6, borderWidth: 1, marginRight: 8 },
  chipText: { fontSize: 12, fontWeight: '600' },
  emptySubBtn: { padding: 12, borderRadius: 6, borderWidth: 1, borderStyle: 'dashed', alignItems: 'center' },
  emptySubText: { fontSize: 12, fontWeight: '600' },
  twoCol: { flexDirection: 'row', gap: 12 },
  col: { flex: 1 },
  input: { height: 42, borderRadius: 6, borderWidth: 1, paddingHorizontal: 12, fontSize: 14 },
  errorText: { fontSize: 12, fontWeight: '600', marginTop: 10 },
  footer: { padding: 16, borderTopWidth: 1 },
  saveButton: { height: 44, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
  saveButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
});
