import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { differenceInDays } from 'date-fns';
import { useThemeStore } from '../../src/stores/useThemeStore';
import { useTimetableStore } from '../../src/stores/useTimetableStore';
import { useFocusStore } from '../../src/stores/useFocusStore';
import { HourglassSvg } from '../../src/components/focus/HourglassSvg';
import { AmbientSoundType, soundService } from '../../src/services/soundService';

export default function FocusScreen() {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const subjects = useTimetableStore((s) => s.subjects);

  const selectedSubjectId = useFocusStore((s) => s.selectedSubjectId);
  const setSubjectId = useFocusStore((s) => s.setSubjectId);
  const totalDurationSeconds = useFocusStore((s) => s.totalDurationSeconds);
  const setDurationMinutes = useFocusStore((s) => s.setDurationMinutes);
  const activeSoundscape = useFocusStore((s) => s.activeSoundscape);
  const setSoundscape = useFocusStore((s) => s.setSoundscape);
  const exams = useFocusStore((s) => s.exams);

  const [ambientDeskMode, setAmbientDeskMode] = useState(false);

  const durationMinutes = Math.round(totalDurationSeconds / 60);
  const activeSubject = subjects.find((s) => s.id === selectedSubjectId);

  const presets = [
    { label: 'Pomodoro', mins: 25 },
    { label: 'Deep Study', mins: 50 },
    { label: 'Short Break', mins: 5 },
    { label: 'Power Hour', mins: 60 },
  ];

  const soundscapes: { id: AmbientSoundType; label: string; icon: string }[] = [
    { id: 'none', label: 'Silent', icon: 'volume-mute-outline' },
    { id: 'rain', label: 'Rain', icon: 'rainy-outline' },
    { id: 'lofi', label: 'Lo-Fi', icon: 'musical-notes-outline' },
    { id: 'library', label: 'Library', icon: 'book-outline' },
    { id: 'white_noise', label: 'White Noise', icon: 'radio-outline' },
  ];

  const handleSelectSound = (id: AmbientSoundType) => {
    setSoundscape(id);
    soundService.startAmbient(id);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: 'transparent' }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: currentTheme.colors.text }]}>
              Hourglass Focus
            </Text>
            <Text style={[styles.subtitle, { color: currentTheme.colors.textSecondary }]}>
              Gamified Pomodoro • Ambient Soundscapes • Viva Countdowns
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setAmbientDeskMode(!ambientDeskMode)}
            style={[
              styles.deskBtn,
              {
                backgroundColor: ambientDeskMode
                  ? currentTheme.colors.primary
                  : currentTheme.colors.surface,
                borderColor: currentTheme.colors.border,
              },
            ]}
          >
            <Ionicons
              name="desktop-outline"
              size={16}
              color={ambientDeskMode ? '#FFFFFF' : currentTheme.colors.text}
            />
            <Text style={[styles.deskBtnText, { color: ambientDeskMode ? '#FFFFFF' : currentTheme.colors.text }]}>
              {ambientDeskMode ? 'Exit Desk' : 'Desk Mode'}
            </Text>
          </TouchableOpacity>
        </View>

        {!ambientDeskMode && (
          <>
            {/* Presets */}
            <View style={styles.presetsRow}>
              {presets.map((p) => {
                const isSelected = durationMinutes === p.mins;
                return (
                  <TouchableOpacity
                    key={p.label}
                    activeOpacity={0.7}
                    onPress={() => setDurationMinutes(p.mins)}
                    style={[
                      styles.presetChip,
                      {
                        backgroundColor: isSelected
                          ? currentTheme.colors.primary
                          : currentTheme.colors.surface,
                        borderColor: isSelected
                          ? currentTheme.colors.primary
                          : currentTheme.colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.presetChipText,
                        { color: isSelected ? '#FFFFFF' : currentTheme.colors.text },
                      ]}
                    >
                      {p.label} ({p.mins}m)
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Subject Color Sync Strip */}
            <Text style={[styles.sectionLabel, { color: currentTheme.colors.textSecondary }]}>
              SYNC SAND WITH SUBJECT
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectRow}>
              {subjects.map((sub) => {
                const isSelected = selectedSubjectId === sub.id;
                return (
                  <TouchableOpacity
                    key={sub.id}
                    activeOpacity={0.7}
                    onPress={() => setSubjectId(sub.id)}
                    style={[
                      styles.subjectPill,
                      {
                        backgroundColor: isSelected ? sub.color : currentTheme.colors.surface,
                        borderColor: currentTheme.colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.colorDot,
                        { backgroundColor: isSelected ? '#FFFFFF' : sub.color },
                      ]}
                    />
                    <Text
                      style={[
                        styles.subjectPillText,
                        { color: isSelected ? '#FFFFFF' : currentTheme.colors.text },
                      ]}
                    >
                      {sub.shortCode}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </>
        )}

        {/* Animated SVG Hourglass */}
        <View style={[styles.hourglassCard, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}>
          <HourglassSvg
            subjectColor={activeSubject?.color}
            subjectName={activeSubject?.name || 'Deep Focus'}
          />
        </View>

        {/* Focus Music & Ambient Soundscapes (#103, #124) */}
        <Text style={[styles.sectionLabel, { color: currentTheme.colors.textSecondary, marginTop: 18 }]}>
          BACKGROUND FOCUS SOUNDSCAPES (#103, #124)
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectRow}>
          {soundscapes.map((sc) => {
            const active = activeSoundscape === sc.id;
            return (
              <TouchableOpacity
                key={sc.id}
                onPress={() => handleSelectSound(sc.id)}
                style={[
                  styles.soundPill,
                  {
                    backgroundColor: active ? currentTheme.colors.primary : currentTheme.colors.surface,
                    borderColor: active ? currentTheme.colors.primary : currentTheme.colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={sc.icon as any}
                  size={15}
                  color={active ? '#FFFFFF' : currentTheme.colors.textSecondary}
                />
                <Text style={[styles.soundText, { color: active ? '#FFFFFF' : currentTheme.colors.text }]}>
                  {sc.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Viva & Exam Countdown Hourglass Cards (#17, #21) */}
        {!ambientDeskMode && (
          <>
            <Text style={[styles.sectionLabel, { color: currentTheme.colors.textSecondary, marginTop: 8 }]}>
              VIVA & EXAM COUNTDOWNS (#17, #21)
            </Text>
            {exams.map((ex) => {
              const daysLeft = Math.max(
                0,
                differenceInDays(new Date(ex.date + 'T00:00:00'), new Date())
              );
              const sub = subjects.find((s) => s.id === ex.subjectId);
              return (
                <View
                  key={ex.id}
                  style={[styles.examCard, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}
                >
                  <View style={[styles.examBadge, { backgroundColor: `${sub?.color || currentTheme.colors.error}22` }]}>
                    <Text style={[styles.examDays, { color: sub?.color || currentTheme.colors.error }]}>
                      {daysLeft}d
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.examTitle, { color: currentTheme.colors.text }]}>{ex.title}</Text>
                    <Text style={[styles.examMeta, { color: currentTheme.colors.textSecondary }]}>
                      {ex.date} at {ex.time} • {ex.room || 'Campus'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      setSubjectId(ex.subjectId);
                      setDurationMinutes(45);
                    }}
                    style={[styles.prepBtn, { backgroundColor: currentTheme.colors.primary }]}
                  >
                    <Text style={styles.prepText}>Prep 45m</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40, width: '100%', maxWidth: 920, alignSelf: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 12, marginTop: 2 },
  deskBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10, borderWidth: 1 },
  deskBtnText: { fontSize: 11, fontWeight: '700' },
  presetsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  presetChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  presetChipText: { fontSize: 12, fontWeight: '700' },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginBottom: 8 },
  subjectRow: { flexDirection: 'row', marginBottom: 14 },
  subjectPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, borderWidth: 1, marginRight: 8, gap: 6 },
  colorDot: { width: 8, height: 8, borderRadius: 4 },
  subjectPillText: { fontSize: 12, fontWeight: '700' },
  hourglassCard: { borderRadius: 20, borderWidth: 1, padding: 12, alignItems: 'center' },
  soundPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, marginRight: 8 },
  soundText: { fontSize: 12, fontWeight: '600' },
  examCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, borderWidth: 1, marginBottom: 10 },
  examBadge: { width: 46, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  examDays: { fontSize: 16, fontWeight: '900' },
  examTitle: { fontSize: 14, fontWeight: '700' },
  examMeta: { fontSize: 12, marginTop: 2 },
  prepBtn: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8 },
  prepText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
});
