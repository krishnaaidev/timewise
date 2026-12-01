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
import { useRouter } from 'expo-router';
import { useThemeStore } from '../../src/stores/useThemeStore';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { useGamificationStore } from '../../src/stores/useGamificationStore';
import { useTimetableStore } from '../../src/stores/useTimetableStore';
import { useLanguageStore } from '../../src/stores/useLanguageStore';
import { useFocusStore } from '../../src/stores/useFocusStore';
import { NowNextCard } from '../../src/components/timetable/NowNextCard';
import { getTodayDateString } from '../../src/utils/time';
import { EffectiveSlot } from '../../src/types/timetable';
import { MoodType } from '../../src/types/theme';
import { AddSlotModal } from '../../src/components/modals/AddSlotModal';
import { OnboardingQuizModal } from '../../src/components/modals/OnboardingQuizModal';
import { getRandomMotivationalQuote } from '../../src/services/aiAssistant';

export default function HomeScreen() {
  const router = useRouter();
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const mood = useThemeStore((s) => s.mood);
  const setMood = useThemeStore((s) => s.setMood);
  const user = useAuthStore((s) => s.user);
  const gamification = useGamificationStore((s) => s.profile);
  const getScheduleForDate = useTimetableStore((s) => s.getScheduleForDate);
  const startTimer = useFocusStore((s) => s.startTimer);
  const t = useLanguageStore((s) => s.t);

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [quizVisible, setQuizVisible] = useState(false);
  const [quote] = useState(getRandomMotivationalQuote());

  const todayStr = getTodayDateString();
  const schedule = getScheduleForDate(todayStr);

  const totalSlots = schedule.slots.length;
  const completedSlots = schedule.slots.filter((s) => s.isCompleted).length;
  const progressPercent = totalSlots > 0 ? Math.round((completedSlots / totalSlots) * 100) : 0;

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return t.goodMorning;
    if (hours < 17) return t.goodAfternoon;
    return t.goodEvening;
  };

  const handleStartFocus = (slot: EffectiveSlot) => {
    startTimer(25 * 60, slot.subjectId);
    router.push('/(tabs)/focus');
  };

  const moods: { id: MoodType; label: string; emoji: string }[] = [
    { id: 'focused', label: 'Focused', emoji: '🎯' },
    { id: 'calm', label: 'Calm', emoji: '🌿' },
    { id: 'energetic', label: 'Energetic', emoji: '⚡' },
    { id: 'exam_mode', label: 'Exam Prep', emoji: '🔥' },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: currentTheme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Top Greeting Card (#57) */}
        <View style={styles.topBar}>
          <View>
            <Text style={[styles.greetingSubtitle, { color: currentTheme.colors.textSecondary }]}>
              {getGreeting()},
            </Text>
            <Text style={[styles.greetingTitle, { color: currentTheme.colors.text }]}>
              {user?.fullName || 'Student'} {gamification.selectedAvatar}
            </Text>
          </View>

          <View style={styles.badgeGroup}>
            <TouchableOpacity
              onPress={() => setQuizVisible(true)}
              style={[styles.quizBtn, { backgroundColor: currentTheme.colors.surfaceLight, borderColor: currentTheme.colors.border }]}
            >
              <Ionicons name="options-outline" size={16} color={currentTheme.colors.primary} />
            </TouchableOpacity>

            <View style={[styles.statPill, { backgroundColor: `${currentTheme.colors.warning}1F`, borderColor: currentTheme.colors.warning }]}>
              <Ionicons name="flame" size={16} color={currentTheme.colors.warning} />
              <Text style={[styles.statPillText, { color: currentTheme.colors.warning }]}>
                {gamification.currentStreak}d
              </Text>
            </View>

            <View style={[styles.statPill, { backgroundColor: `${currentTheme.colors.primary}1F`, borderColor: currentTheme.colors.primary }]}>
              <Ionicons name="trophy" size={15} color={currentTheme.colors.primary} />
              <Text style={[styles.statPillText, { color: currentTheme.colors.primary }]}>
                Lv {gamification.level}
              </Text>
            </View>
          </View>
        </View>

        {/* Mood-Based Background Accent Selector (#58) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moodRow}>
          {moods.map((m) => {
            const active = mood === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                onPress={() => setMood(m.id)}
                style={[
                  styles.moodChip,
                  {
                    backgroundColor: active ? `${currentTheme.colors.highlight}26` : currentTheme.colors.surface,
                    borderColor: active ? currentTheme.colors.highlight : currentTheme.colors.border,
                  },
                ]}
              >
                <Text style={styles.moodEmoji}>{m.emoji}</Text>
                <Text style={[styles.moodLabel, { color: active ? currentTheme.colors.highlight : currentTheme.colors.textSecondary }]}>
                  {m.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Daily Progress Tracker (#61) */}
        <View style={[styles.progressCard, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}>
          <View style={styles.progressHeader}>
            <View>
              <Text style={[styles.progressLabel, { color: currentTheme.colors.textSecondary }]}>
                {t.todayProgress}
              </Text>
              <Text style={[styles.progressStats, { color: currentTheme.colors.text }]}>
                {completedSlots} of {totalSlots} sessions completed
              </Text>
            </View>
            <Text style={[styles.percentText, { color: currentTheme.colors.primary }]}>
              {progressPercent}%
            </Text>
          </View>

          <View style={[styles.progressBarTrack, { backgroundColor: currentTheme.colors.surfaceLight }]}>
            <View
              style={[
                styles.progressBarFill,
                {
                  backgroundColor: currentTheme.colors.primary,
                  width: `${progressPercent}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* Happening Now & Next Up */}
        <NowNextCard onStartFocus={handleStartFocus} />

        {/* Quick Actions */}
        <View style={styles.quickActionsRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setAddModalVisible(true)}
            style={[styles.actionBtn, { backgroundColor: currentTheme.colors.card, borderColor: currentTheme.colors.border }]}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: `${currentTheme.colors.primary}22` }]}>
              <Ionicons name="add-circle" size={22} color={currentTheme.colors.primary} />
            </View>
            <Text style={[styles.actionBtnText, { color: currentTheme.colors.text }]}>{t.addSlot}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/(tabs)/assistant' as any)}
            style={[styles.actionBtn, { backgroundColor: currentTheme.colors.card, borderColor: currentTheme.colors.border }]}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: `${currentTheme.colors.highlight}22` }]}>
              <Ionicons name="mic" size={20} color={currentTheme.colors.highlight} />
            </View>
            <Text style={[styles.actionBtnText, { color: currentTheme.colors.text }]}>{t.aiAssistant}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/(tabs)/timetable')}
            style={[styles.actionBtn, { backgroundColor: currentTheme.colors.card, borderColor: currentTheme.colors.border }]}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: `${currentTheme.colors.accent}22` }]}>
              <Ionicons name="calendar" size={20} color={currentTheme.colors.accent} />
            </View>
            <Text style={[styles.actionBtnText, { color: currentTheme.colors.text }]}>{t.timetable}</Text>
          </TouchableOpacity>
        </View>

        {/* Smart AI & Motivational Quote Card (#59, #106, #112) */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push('/(tabs)/assistant' as any)}
          style={[styles.aiCard, { backgroundColor: `${currentTheme.colors.primary}12`, borderColor: currentTheme.colors.primary }]}
        >
          <View style={styles.aiHeader}>
            <View style={[styles.aiSparkleIcon, { backgroundColor: currentTheme.colors.primary }]}>
              <Ionicons name="sparkles" size={16} color="#FFFFFF" />
            </View>
            <Text style={[styles.aiTitle, { color: currentTheme.colors.primary }]}>
              TimeWise AI Companion
            </Text>
          </View>
          <Text style={[styles.aiMessage, { color: currentTheme.colors.text }]}>
            "{quote}"
          </Text>
          <Text style={[styles.aiHint, { color: currentTheme.colors.primary }]}>
            Tap to chat or say "Kal viva 2 ghante delay hai" →
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <AddSlotModal visible={addModalVisible} onClose={() => setAddModalVisible(false)} />
      <OnboardingQuizModal visible={quizVisible} onClose={() => setQuizVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { paddingBottom: 40 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  greetingSubtitle: { fontSize: 14, fontWeight: '500' },
  greetingTitle: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  badgeGroup: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  quizBtn: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  statPillText: { fontSize: 12, fontWeight: '700' },
  moodRow: { paddingHorizontal: 16, gap: 8, marginBottom: 4 },
  moodChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
  moodEmoji: { fontSize: 13 },
  moodLabel: { fontSize: 11, fontWeight: '700' },
  progressCard: { marginHorizontal: 16, marginTop: 10, borderRadius: 14, borderWidth: 1, padding: 14 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  progressLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  progressStats: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  percentText: { fontSize: 20, fontWeight: '900' },
  progressBarTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  quickActionsRow: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 14, gap: 10 },
  actionBtn: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 14, borderWidth: 1 },
  actionIconCircle: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  actionBtnText: { fontSize: 12, fontWeight: '700' },
  aiCard: { marginHorizontal: 16, marginTop: 14, padding: 16, borderRadius: 14, borderWidth: 1 },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  aiSparkleIcon: { width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  aiTitle: { fontSize: 13, fontWeight: '800', letterSpacing: 0.3 },
  aiMessage: { fontSize: 13, lineHeight: 19, fontStyle: 'italic' },
  aiHint: { fontSize: 11, fontWeight: '700', marginTop: 8 },
});
