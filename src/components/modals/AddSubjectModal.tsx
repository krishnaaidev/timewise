import React, { useState } from 'react';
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

interface AddSubjectModalProps {
  visible: boolean;
  onClose: () => void;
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

export const AddSubjectModal: React.FC<AddSubjectModalProps> = ({ visible, onClose }) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const { colors } = currentTheme;
  const addSubject = useTimetableStore((s) => s.addSubject);

  const [name, setName] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [color, setColor] = useState(SUBJECT_SWATCHES[0]);
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!name.trim() || !shortCode.trim()) {
      setError('Enter both a subject name and short code.');
      return;
    }
    addSubject({
      name: name.trim(),
      shortCode: shortCode.trim().toUpperCase().slice(0, 8),
      color,
    });
    setName('');
    setShortCode('');
    setError('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.text }]}>New Subject</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Subject name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Operating Systems"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>Short code</Text>
            <TextInput
              value={shortCode}
              onChangeText={setShortCode}
              placeholder="e.g. OS"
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

            <TouchableOpacity
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.saveText}>Create Subject</Text>
            </TouchableOpacity>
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
