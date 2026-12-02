import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { differenceInDays } from 'date-fns';
import { useThemeStore } from '../../src/stores/useThemeStore';
import { useTimetableStore } from '../../src/stores/useTimetableStore';
import { useFocusStore } from '../../src/stores/useFocusStore';
import { useMusicStore } from '../../src/stores/useMusicStore';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { getRoleLabels } from '../../src/utils/roleLabels';
import { HourglassSvg } from '../../src/components/focus/HourglassSvg';
import { AmbientSoundType, soundService } from '../../src/services/soundService';

export default function FocusScreen() {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const user = useAuthStore((s) => s.user);
  const roleLabels = getRoleLabels(user?.workspaceMode);
  const subjects = useTimetableStore((s) => s.subjects);

  const selectedSubjectId = useFocusStore((s) => s.selectedSubjectId);
  const setSubjectId = useFocusStore((s) => s.setSubjectId);
  const totalDurationSeconds = useFocusStore((s) => s.totalDurationSeconds);
  const setDurationMinutes = useFocusStore((s) => s.setDurationMinutes);
  const activeSoundscape = useFocusStore((s) => s.activeSoundscape);
  const setSoundscape = useFocusStore((s) => s.setSoundscape);
  const exams = useFocusStore((s) => s.exams);

  const [ambientDeskMode, setAmbientDeskMode] = useState(false);
  const [volume, setVolume] = useState<number>(soundService.getAmbientVolume());
  const [songQuery, setSongQuery] = useState('');
  const playSong = useMusicStore((s) => s.playSong);

  const durationMinutes = Math.round(totalDurationSeconds / 60);
  const activeSubject = subjects.find((s) => s.id === selectedSubjectId);

  const presets = [
    { label: 'Pomodoro', mins: 25 },
    { label: 'Deep Study', mins: 50 },
    { label: 'Short Break', mins: 5 },
    { label: 'Power Hour', mins: 60 },
  ];

  const soundscapes: { id: AmbientSoundType; label: string; tag: string; icon: string }[] = [
    { id: 'none', label: 'Silent', tag: 'Off', icon: 'volume-mute-outline' },
    { id: 'lofi_rain', label: 'Lo-Fi Rain', tag: 'Chill + Rain', icon: 'rainy-outline' },
    { id: 'bollywood_lofi', label: 'Bollywood Lo-Fi', tag: 'Hindi', icon: 'musical-notes-outline' },
    { id: 'hollywood_chill', label: 'Hollywood Chill', tag: 'English', icon: 'headset-outline' },
    { id: 'tollywood_lofi', label: 'Tollywood', tag: 'Telugu', icon: 'sparkles-outline' },
    { id: 'kollywood_chill', label: 'Kollywood', tag: 'Tamil', icon: 'disc-outline' },
    { id: 'punjabi_chill', label: 'Punjabi Chill', tag: 'Punjabi', icon: 'pulse-outline' },
    { id: 'anime_lofi', label: 'Anime Lo-Fi', tag: 'Japanese', icon: 'planet-outline' },
    { id: 'classical_piano', label: 'Classical Piano', tag: 'Instrumental', icon: 'musical-note-outline' },
    { id: 'library', label: 'Library', tag: 'Ambient', icon: 'book-outline' },
    { id: 'white_noise', label: 'White Noise', tag: 'Focus', icon: 'radio-outline' },
  ];

  const handleSelectSound = (id: AmbientSoundType) => {
    setSoundscape(id);
    soundService.startAmbient(id);
  };

  const handleVolumeChange = (delta: number) => {
    const next = Math.max(0.1, Math.min(1, Math.round((volume + delta) * 10) / 10));
    setVolume(next);
    soundService.setAmbientVolume(next);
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

            {/* Subject / Project Color Sync Strip */}
            <Text style={[styles.sectionLabel, { color: currentTheme.colors.textSecondary }]}>
              SYNC SAND WITH {roleLabels.entitySingular.toUpperCase()}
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

        {/* Focus Music & Ambient Soundscapes */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
          <Text style={[styles.sectionLabel, { color: currentTheme.colors.textSecondary, marginBottom: 0 }]}>
            FOCUS MUSIC & SOUNDSCAPES
          </Text>
          {activeSoundscape !== 'none' && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <TouchableOpacity
                onPress={() => handleVolumeChange(-0.1)}
                style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1, borderColor: currentTheme.colors.border }}
              >
                <Text style={{ color: currentTheme.colors.text, fontWeight: '700', fontSize: 12 }}>-</Text>
              </TouchableOpacity>
              <Text style={{ color: currentTheme.colors.textSecondary, fontSize: 11, fontWeight: '600' }}>
                Vol {Math.round(volume * 100)}%
              </Text>
              <TouchableOpacity
                onPress={() => handleVolumeChange(0.1)}
                style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1, borderColor: currentTheme.colors.border }}
              >
                <Text style={{ color: currentTheme.colors.text, fontWeight: '700', fontSize: 12 }}>+</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.subjectRow, { marginTop: 8 }]}>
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
                <View>
                  <Text style={[styles.soundText, { color: active ? '#FFFFFF' : currentTheme.colors.text }]}>
                    {sc.label}
                  </Text>
                  <Text style={{ fontSize: 10, color: active ? 'rgba(255,255,255,0.82)' : currentTheme.colors.textMuted }}>
                    {sc.tag}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Custom Favorite Song (YouTube Audio-Only) */}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, marginBottom: 8 }}>
          <TextInput
            value={songQuery}
            onChangeText={setSongQuery}
            placeholder="Play any favorite song or YouTube link (audio only)..."
            placeholderTextColor={currentTheme.colors.textMuted}
            onSubmitEditing={() => {
              if (!songQuery.trim()) return;
              soundService.stopAmbient();
              setSoundscape('none');
              playSong(songQuery.trim());
            }}
            style={{
              flex: 1,
              height: 40,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: currentTheme.colors.border,
              backgroundColor: currentTheme.colors.surface,
              color: currentTheme.colors.text,
              paddingHorizontal: 12,
              fontSize: 13,
            }}
          />
          <TouchableOpacity
            onPress={() => {
              if (!songQuery.trim()) return;
              soundService.stopAmbient();
              setSoundscape('none');
              playSong(songQuery.trim());
            }}
            style={{
              paddingHorizontal: 14,
              height: 40,
              borderRadius: 8,
              backgroundColor: currentTheme.colors.primary,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Ionicons name="play" size={14} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>Play Audio</Text>
          </TouchableOpacity>
        </View>

        {/* Viva & Exam Countdown Hourglass Cards */}
        {!ambientDeskMode && (
          <>
            <Text style={[styles.sectionLabel, { color: currentTheme.colors.textSecondary, marginTop: 8 }]}>
              VIVA & EXAM COUNTDOWNS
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
