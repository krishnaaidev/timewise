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

interface CustomThemeModalProps {
  visible: boolean;
  onClose: () => void;
}

const PRESET_SWATCHES = [
  '#6366F1', '#EC4899', '#06B6D4', '#10B981',
  '#F59E0B', '#EF4444', '#8B5CF6', '#14B8A6',
];

export const CustomThemeModal: React.FC<CustomThemeModalProps> = ({ visible, onClose }) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const saveCustomTheme = useThemeStore((s) => s.saveCustomTheme);
  const importThemeJson = useThemeStore((s) => s.importThemeJson);
  const exportCurrentThemeJson = useThemeStore((s) => s.exportCurrentThemeJson);

  const [name, setName] = useState('My Study Theme');
  const [primary, setPrimary] = useState(currentTheme.colors.primary);
  const [accent, setAccent] = useState(currentTheme.colors.accent);
  const [background, setBackground] = useState(currentTheme.colors.background);
  const [shareJson, setShareJson] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const handleSave = () => {
    saveCustomTheme(name, { primary, accent, background });
    setStatusMsg('Custom theme saved & applied!');
    setTimeout(() => {
      setStatusMsg('');
      onClose();
    }, 600);
  };

  const handleExport = () => {
    setShareJson(exportCurrentThemeJson());
    setStatusMsg('Exported current theme JSON below.');
  };

  const handleImport = () => {
    const res = importThemeJson(shareJson);
    if (res.success) {
      setStatusMsg('Theme imported & applied!');
    } else {
      setStatusMsg(res.error || 'Import failed');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.box, { backgroundColor: currentTheme.colors.card, borderColor: currentTheme.colors.border }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: currentTheme.colors.text }]}>
              Custom Theme Builder & Sharing
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} color={currentTheme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            <Text style={[styles.label, { color: currentTheme.colors.textSecondary }]}>THEME NAME</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              style={[styles.input, { backgroundColor: currentTheme.colors.surfaceLight, borderColor: currentTheme.colors.border, color: currentTheme.colors.text }]}
            />

            <Text style={[styles.label, { color: currentTheme.colors.textSecondary }]}>PRIMARY COLOR</Text>
            <View style={styles.swatchRow}>
              {PRESET_SWATCHES.map((c) => (
                <TouchableOpacity
                  key={`p-${c}`}
                  onPress={() => setPrimary(c)}
                  style={[styles.swatch, { backgroundColor: c, borderWidth: primary === c ? 3 : 0, borderColor: '#FFFFFF' }]}
                />
              ))}
            </View>

            <Text style={[styles.label, { color: currentTheme.colors.textSecondary }]}>ACCENT COLOR</Text>
            <View style={styles.swatchRow}>
              {PRESET_SWATCHES.map((c) => (
                <TouchableOpacity
                  key={`a-${c}`}
                  onPress={() => setAccent(c)}
                  style={[styles.swatch, { backgroundColor: c, borderWidth: accent === c ? 3 : 0, borderColor: '#FFFFFF' }]}
                />
              ))}
            </View>

            <Text style={[styles.label, { color: currentTheme.colors.textSecondary }]}>BACKGROUND HEX</Text>
            <TextInput
              value={background}
              onChangeText={setBackground}
              style={[styles.input, { backgroundColor: currentTheme.colors.surfaceLight, borderColor: currentTheme.colors.border, color: currentTheme.colors.text }]}
            />

            <TouchableOpacity
              onPress={handleSave}
              style={[styles.primaryBtn, { backgroundColor: primary }]}
            >
              <Text style={styles.btnText}>Save & Apply Custom Theme</Text>
            </TouchableOpacity>

            <Text style={[styles.label, { color: currentTheme.colors.textSecondary, marginTop: 18 }]}>
              THEME SHARING (JSON EXPORT / IMPORT) (#50)
            </Text>
            <TextInput
              value={shareJson}
              onChangeText={setShareJson}
              multiline
              placeholder="Paste theme JSON here or tap Export..."
              placeholderTextColor={currentTheme.colors.textMuted}
              style={[styles.jsonArea, { backgroundColor: currentTheme.colors.surfaceLight, borderColor: currentTheme.colors.border, color: currentTheme.colors.text }]}
            />

            <View style={styles.btnRow}>
              <TouchableOpacity
                onPress={handleExport}
                style={[styles.secBtn, { backgroundColor: currentTheme.colors.surfaceLight, borderColor: currentTheme.colors.border }]}
              >
                <Text style={[styles.secBtnText, { color: currentTheme.colors.text }]}>Export JSON</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleImport}
                style={[styles.secBtn, { backgroundColor: currentTheme.colors.primary }]}
              >
                <Text style={styles.btnText}>Import JSON</Text>
              </TouchableOpacity>
            </View>

            {Boolean(statusMsg) && (
              <Text style={[styles.statusMsg, { color: currentTheme.colors.success }]}>{statusMsg}</Text>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  box: { borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, maxHeight: '85%', paddingBottom: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18 },
  title: { fontSize: 17, fontWeight: '800' },
  body: { paddingHorizontal: 18 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginTop: 12, marginBottom: 6 },
  input: { height: 42, borderRadius: 8, borderWidth: 1, paddingHorizontal: 12, fontSize: 13 },
  swatchRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 32, height: 32, borderRadius: 16 },
  primaryBtn: { height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  jsonArea: { height: 90, borderRadius: 8, borderWidth: 1, padding: 10, fontSize: 11, textAlignVertical: 'top' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  secBtn: { flex: 1, height: 40, borderRadius: 10, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  secBtnText: { fontWeight: '700', fontSize: 13 },
  statusMsg: { marginTop: 10, fontSize: 12, fontWeight: '700', textAlign: 'center' },
});
