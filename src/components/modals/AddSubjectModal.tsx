import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../stores/useThemeStore';
import { useTimetableStore } from '../../stores/useTimetableStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { getRoleLabels } from '../../utils/roleLabels';
import { Subject } from '../../types/timetable';

interface AddSubjectModalProps {
  visible: boolean;
  onClose: () => void;
  editingSubject?: Subject | null;
}

const SUBJECT_SWATCHES = [
  '#C84B31',
  '#2563EB',
  '#0D9488',
  '#D97706',
  '#7C3AED',
  '#DB2777',
  '#4F46E5',
  '#059669',
];

export const AddSubjectModal: React.FC<AddSubjectModalProps> = ({ visible, onClose, editingSubject }) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const { colors } = currentTheme;
  const user = useAuthStore((s) => s.user);
  const roleLabels = getRoleLabels(user?.workspaceMode);
  const addSubject = useTimetableStore((s) => s.addSubject);
  const updateSubject = useTimetableStore((s) => s.updateSubject);
  const deleteSubject = useTimetableStore((s) => s.deleteSubject);

  const [name, setName] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [color, setColor] = useState(SUBJECT_SWATCHES[0]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setError('');
    if (editingSubject) {
      setName(editingSubject.name);
      setShortCode(editingSubject.shortCode);
      setColor(editingSubject.color);
    } else {
      setName('');
      setShortCode('');
      setColor(SUBJECT_SWATCHES[0]);
    }
  }, [visible, editingSubject]);

  const handleSave = () => {
    if (!name.trim() || !shortCode.trim()) {
      setError(`Enter both a ${roleLabels.entitySingular.toLowerCase()} name and short code.`);
      return;
    }
    const payload = {
      name: name.trim(),
      shortCode: shortCode.trim().toUpperCase().slice(0, 8),
      color,
    };
    if (editingSubject) {
      updateSubject(editingSubject.id, payload);
    } else {
      addSubject(payload);
    }
    setName('');
    setShortCode('');
    setError('');
    onClose();
  };

  const handleDelete = () => {
    if (!editingSubject) return;
    deleteSubject(editingSubject.id);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.text }]}>
              {editingSubject ? `Edit ${roleLabels.entitySingular}` : `New ${roleLabels.entitySingular}`}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{roleLabels.entitySingular} name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={roleLabels.entityPlaceholder}
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>Short code</Text>
            <TextInput
              value={shortCode}
              onChangeText={setShortCode}
              placeholder={roleLabels.codePlaceholder}
              maxLength={8}
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>Color tag</Text>
            <View style={styles.swatchRow}>
              {SUBJECT_SWATCHES.map((sw) => (
                <TouchableOpacity
                  key={sw}
                  onPress={() => setColor(sw)}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: sw,
                      borderWidth: color === sw ? 2.5 : 0,
                      borderColor: colors.text,
                    },
                  ]}
                />
              ))}
            </View>

            {Boolean(error) && (
              <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            )}

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              {editingSubject && (
                <TouchableOpacity
                  onPress={handleDelete}
                  style={[styles.saveBtn, { flex: 1, marginTop: 0, backgroundColor: `${colors.error}18`, borderWidth: 1, borderColor: colors.error }]}
                >
                  <Text style={[styles.saveText, { color: colors.error }]}>Delete</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={handleSave}
                style={[styles.saveBtn, { flex: 2, marginTop: 0, backgroundColor: colors.primary }]}
              >
                <Text style={styles.saveText}>
                  {editingSubject ? `Update ${roleLabels.entitySingular}` : `Create ${roleLabels.entitySingular}`}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 20 },
  box: { borderRadius: 8, borderWidth: 1, maxWidth: 440, width: '100%', alignSelf: 'center', overflow: 'hidden' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  title: { fontSize: 16, fontWeight: '700' },
  body: { padding: 16, gap: 10 },
  label: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  input: { height: 42, borderRadius: 6, borderWidth: 1, paddingHorizontal: 12, fontSize: 14 },
  swatchRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 2 },
  swatch: { width: 28, height: 28, borderRadius: 6 },
  errorText: { fontSize: 12, fontWeight: '600' },
  saveBtn: { height: 42, borderRadius: 6, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  saveText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
});
