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
import { differenceInDays } from 'date-fns';
import { useThemeStore } from '../../src/stores/useThemeStore';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { useGamificationStore } from '../../src/stores/useGamificationStore';
import { useTimetableStore } from '../../src/stores/useTimetableStore';
import { useLanguageStore } from '../../src/stores/useLanguageStore';
import { useFocusStore } from '../../src/stores/useFocusStore';
import { NowNextCard } from '../../src/components/timetable/NowNextCard';
import { formatDisplayTime, getTodayDateString } from '../../src/utils/time';
import { EffectiveSlot } from '../../src/types/timetable';
import { AddSlotModal } from '../../src/components/modals/AddSlotModal';
import { AddSubjectModal } from '../../src/components/modals/AddSubjectModal';
import { WorkspaceMode } from '../../src/types/auth';
import { buildDailyScheduleWhatsAppText, openWhatsAppShare } from '../../src/services/whatsappService';

export default function HomeScreen() {
  const router = useRouter();
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const { colors } = currentTheme;
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const gamification = useGamificationStore((s) => s.profile);
  const subjects = useTimetableStore((s) => s.subjects);
  const recurringSlots = useTimetableStore((s) => s.recurringSlots);
  const getScheduleForDate = useTimetableStore((s) => s.getScheduleForDate);
  const getSubjectById = useTimetableStore((s) => s.getSubjectById);
  const toggleSlotCompleted = useTimetableStore((s) => s.toggleSlotCompleted);
  const addXp = useGamificationStore((s) => s.addXp);
  const exams = useFocusStore((s) => s.exams);
  const startTimer = useFocusStore((s) => s.startTimer);
  const t = useLanguageStore((s) => s.t);

  const [addSlotVisible, setAddSlotVisible] = useState(false);
  const [addSubjectVisible, setAddSubjectVisible] = useState(false);

  const workspaceMode: WorkspaceMode = user?.workspaceMode || 'college';
  const modeLabels = {
    college: { itemLabel: 'Classes Today', addLabel: 'Add Subject', subjectCount: 'Subjects', examTitle: 'Upcoming Exams & Vivas' },
    school: { itemLabel: 'Periods Today', addLabel: 'Add Subject', subjectCount: 'Subjects', examTitle: 'Upcoming Tests & Homework' },
    office: { itemLabel: 'Tasks & Meetings', addLabel: 'Add Project', subjectCount: 'Projects', examTitle: 'Upcoming Deadlines & Reviews' },
  }[workspaceMode];

  const todayStr = getTodayDateString();
  const schedule = getScheduleForDate(todayStr);
  const isBlankWorkspace = subjects.length === 0 || recurringSlots.length === 0;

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

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: 'transparent' }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.responsiveContainer}>
        {/* Editorial Top Header */}
        <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={[styles.greetingSubtitle, { color: colors.textSecondary }]}>
              {getGreeting()}
            </Text>
            <Text style={[styles.greetingTitle, { color: colors.text }]}>
              {user?.fullName || 'Workspace'}
            </Text>
          </View>

          <View style={styles.metaStrip}>
            <View style={[styles.metaPill, { borderColor: colors.border, backgroundColor: colors.surface }]}>
              <Text style={[styles.metaValue, { color: colors.text }]}>
                {gamification.currentStreak}d
              </Text>
              <Text style={[styles.metaLabel, { color: colors.textMuted }]}>streak</Text>
            </View>
            <View style={[styles.metaPill, { borderColor: colors.border, backgroundColor: colors.surface }]}>
              <Text style={[styles.metaValue, { color: colors.primary }]}>
                {gamification.xp}
              </Text>
              <Text style={[styles.metaLabel, { color: colors.textMuted }]}>xp</Text>
            </View>
          </View>
        </View>

        {/* Workspace Mode Switcher: College / School / Office */}
        <View style={styles.modeSwitcherRow}>
          {([
            { id: 'college', label: 'College Student', icon: 'school-outline' },
            { id: 'school', label: 'School Student', icon: 'book-outline' },
            { id: 'office', label: 'Office Work', icon: 'briefcase-outline' },
          ] as { id: WorkspaceMode; label: string; icon: string }[]).map((m) => {
            const active = workspaceMode === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                onPress={() => updateProfile({ workspaceMode: m.id })}
                style={[
                  styles.modePill,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Ionicons name={m.icon as any} size={14} color={active ? '#FFFFFF' : colors.textSecondary} />
                <Text style={[styles.modePillText, { color: active ? '#FFFFFF' : colors.text }]}>
                  {m.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Blank-Slate Setup Guide when user hasn't configured their environment yet */}
        {isBlankWorkspace && (
          <View style={[styles.setupCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.setupEyebrow, { color: colors.primary }]}>
              NEW WORKSPACE SETUP
            </Text>
            <Text style={[styles.setupTitle, { color: colors.text }]}>
              Build your own schedule
            </Text>
            <Text style={[styles.setupDesc, { color: colors.textSecondary }]}>
              Your environment starts completely blank. Add your subjects, define your weekly classes, and customize your theme in Profile.
            </Text>

            <View style={styles.setupSteps}>
              <TouchableOpacity
                onPress={() => setAddSubjectVisible(true)}
                style={[styles.setupRow, { borderColor: colors.border, backgroundColor: colors.background }]}
              >
                <View style={styles.setupRowLeft}>
                  <Text style={[styles.stepNum, { color: subjects.length > 0 ? colors.success : colors.primary }]}>
                    {subjects.length > 0 ? '✓' : '01'}
                  </Text>
                  <View>
                    <Text style={[styles.stepTitle, { color: colors.text }]}>
                      Add your subjects
                    </Text>
                    <Text style={[styles.stepSub, { color: colors.textMuted }]}>
                      {subjects.length} created
                    </Text>
                  </View>
                </View>
                <Ionicons name="add" size={18} color={colors.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setAddSlotVisible(true)}
                style={[styles.setupRow, { borderColor: colors.border, backgroundColor: colors.background }]}
              >
                <View style={styles.setupRowLeft}>
                  <Text style={[styles.stepNum, { color: recurringSlots.length > 0 ? colors.success : colors.primary }]}>
                    {recurringSlots.length > 0 ? '✓' : '02'}
                  </Text>
                  <View>
                    <Text style={[styles.stepTitle, { color: colors.text }]}>
                      Add weekly timetable slots
                    </Text>
                    <Text style={[styles.stepSub, { color: colors.textMuted }]}>
                      {recurringSlots.length} scheduled
                    </Text>
                  </View>
                </View>
                <Ionicons name="add" size={18} color={colors.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push('/(tabs)/profile')}
                style={[styles.setupRow, { borderColor: colors.border, backgroundColor: colors.background }]}
              >
                <View style={styles.setupRowLeft}>
                  <Text style={[styles.stepNum, { color: colors.textSecondary }]}>03</Text>
                  <View>
                    <Text style={[styles.stepTitle, { color: colors.text }]}>
                      Choose theme, language & preferences
                    </Text>
                    <Text style={[styles.stepSub, { color: colors.textMuted }]}>
                      Customize appearance in Profile
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Daily Progress */}
        {totalSlots > 0 && (
          <View style={[styles.progressCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.progressHeader}>
              <View>
                <Text style={[styles.progressLabel, { color: colors.textMuted }]}>
                  {t.todayProgress}
                </Text>
                <Text style={[styles.progressStats, { color: colors.text }]}>
                  {completedSlots} of {totalSlots} completed
                </Text>
              </View>
              <Text style={[styles.percentText, { color: colors.primary }]}>
                {progressPercent}%
              </Text>
            </View>
            <View style={[styles.progressBarTrack, { backgroundColor: colors.surfaceLight }]}>
              <View style={[styles.progressBarFill, { backgroundColor: colors.primary, width: `${progressPercent}%` }]} />
            </View>
          </View>
        )}

        {/* Happening Now & Next */}
        {recurringSlots.length > 0 && <NowNextCard onStartFocus={handleStartFocus} />}

        {/* 4-Card Today's Overview */}
        <View style={styles.overviewGrid}>
          <View style={[styles.overviewCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="calendar-clear-outline" size={16} color={colors.primary} />
            <Text style={[styles.overviewVal, { color: colors.text }]}>{totalSlots}</Text>
            <Text style={[styles.overviewLbl, { color: colors.textMuted }]}>{modeLabels.itemLabel}</Text>
          </View>
          <View style={[styles.overviewCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="checkmark-done-outline" size={16} color={colors.success} />
            <Text style={[styles.overviewVal, { color: colors.text }]}>{completedSlots}</Text>
            <Text style={[styles.overviewLbl, { color: colors.textMuted }]}>Completed</Text>
          </View>
          <View style={[styles.overviewCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="hourglass-outline" size={16} color={colors.warning} />
            <Text style={[styles.overviewVal, { color: colors.text }]}>{gamification.totalFocusMinutes}m</Text>
            <Text style={[styles.overviewLbl, { color: colors.textMuted }]}>Focus Time</Text>
          </View>
          <View style={[styles.overviewCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="library-outline" size={16} color={colors.accent} />
            <Text style={[styles.overviewVal, { color: colors.text }]}>{subjects.length}</Text>
            <Text style={[styles.overviewLbl, { color: colors.textMuted }]}>{modeLabels.subjectCount}</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsRow}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setAddSubjectVisible(true)}
            style={[styles.actionBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Ionicons name="book-outline" size={18} color={colors.text} />
            <Text style={[styles.actionBtnText, { color: colors.text }]}>{modeLabels.addLabel}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setAddSlotVisible(true)}
            style={[styles.actionBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
            <Text style={[styles.actionBtnText, { color: colors.text }]}>{t.addSlot}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => router.push('/(tabs)/timetable')}
            style={[styles.actionBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Ionicons name="calendar-outline" size={18} color={colors.text} />
            <Text style={[styles.actionBtnText, { color: colors.text }]}>{t.timetable}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => {
              const msg = buildDailyScheduleWhatsAppText(
                user?.fullName || 'Student',
                workspaceMode,
                todayStr,
                schedule.slots,
                subjects
              );
              openWhatsAppShare(user?.whatsappNumber, msg);
            }}
            style={[styles.actionBtn, { backgroundColor: '#16A34A18', borderColor: '#16A34A55' }]}
          >
            <Ionicons name="logo-whatsapp" size={18} color="#16A34A" />
            <Text style={[styles.actionBtnText, { color: '#16A34A' }]}>WhatsApp Share</Text>
          </TouchableOpacity>
        </View>

        {/* Today's Schedule Preview */}
        {schedule.slots.length > 0 && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Today's Timeline</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/timetable')}>
                <Text style={[styles.sectionLink, { color: colors.primary }]}>Open Timetable →</Text>
              </TouchableOpacity>
            </View>
            <View style={{ gap: 8 }}>
              {schedule.slots.slice(0, 5).map((slot) => {
                const sub = getSubjectById(slot.subjectId);
                const subColor = sub?.color || colors.primary;
                return (
                  <View
                    key={slot.id}
                    style={[
                      styles.timelineItem,
                      { backgroundColor: colors.surface, borderColor: colors.border, opacity: slot.isCompleted ? 0.6 : 1 },
                    ]}
                  >
                    <View style={[styles.timelineBar, { backgroundColor: subColor }]} />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.timelineTitle,
                          { color: colors.text, textDecorationLine: slot.isCompleted ? 'line-through' : 'none' },
                        ]}
                        numberOfLines={1}
                      >
                        {sub?.name || 'Academic Slot'}
                      </Text>
                      <Text style={[styles.timelineMeta, { color: colors.textSecondary }]}>
                        {formatDisplayTime(slot.startTime)} – {formatDisplayTime(slot.endTime)}
                        {slot.room ? ` · ${slot.room}` : ''}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        toggleSlotCompleted(slot.id);
                        if (!slot.isCompleted) addXp(25, 'Slot Completed');
                      }}
                      style={[
                        styles.timelineIconBtn,
                        { borderColor: slot.isCompleted ? colors.success : colors.border, backgroundColor: slot.isCompleted ? colors.success : 'transparent' },
                      ]}
                    >
                      <Ionicons name="checkmark" size={14} color={slot.isCompleted ? '#FFFFFF' : colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleStartFocus(slot)}
                      style={[styles.timelineIconBtn, { borderColor: `${subColor}44`, backgroundColor: `${subColor}18` }]}
                    >
                      <Ionicons name="play" size={13} color={subColor} />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Upcoming Exams & Vivas */}
        {exams.length > 0 && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{modeLabels.examTitle}</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/focus')}>
                <Text style={[styles.sectionLink, { color: colors.primary }]}>View All →</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {exams.slice(0, 4).map((ex) => {
                const daysLeft = Math.max(0, differenceInDays(new Date(ex.date + 'T00:00:00'), new Date()));
                const sub = getSubjectById(ex.subjectId);
                return (
                  <View
                    key={ex.id}
                    style={[styles.examMiniCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  >
                    <Text style={[styles.examDaysBadge, { color: sub?.color || colors.error }]}>
                      {daysLeft}d left
                    </Text>
                    <Text style={[styles.examTitle, { color: colors.text }]} numberOfLines={1}>
                      {ex.title}
                    </Text>
                    <Text style={[styles.examDate, { color: colors.textMuted }]}>
                      {ex.date}
                    </Text>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        )}
        </View>
      </ScrollView>

      <AddSlotModal visible={addSlotVisible} onClose={() => setAddSlotVisible(false)} />
      <AddSubjectModal visible={addSubjectVisible} onClose={() => setAddSubjectVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { paddingBottom: 40 },
  responsiveContainer: { width: '100%', maxWidth: 920, alignSelf: 'center' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  greetingSubtitle: { fontSize: 12, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.6 },
  greetingTitle: { fontSize: 22, fontWeight: '700', letterSpacing: -0.5, marginTop: 2 },
  metaStrip: { flexDirection: 'row', gap: 8 },
  metaPill: { flexDirection: 'row', alignItems: 'baseline', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, borderWidth: 1 },
  metaValue: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  metaLabel: { fontSize: 11 },
  modeSwitcherRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 18, marginTop: 14, gap: 8 },
  modePill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  modePillText: { fontSize: 12, fontWeight: '600' },
  setupCard: { marginHorizontal: 18, marginTop: 18, padding: 18, borderRadius: 8, borderWidth: 1 },
  setupEyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 0.9 },
  setupTitle: { fontSize: 19, fontWeight: '700', letterSpacing: -0.4, marginTop: 4 },
  setupDesc: { fontSize: 13, lineHeight: 20, marginTop: 6, marginBottom: 14 },
  setupSteps: { gap: 8 },
  setupRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 6, borderWidth: 1 },
  setupRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepNum: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'], width: 22 },
  stepTitle: { fontSize: 13, fontWeight: '600' },
  stepSub: { fontSize: 11, marginTop: 1 },
  progressCard: { marginHorizontal: 18, marginTop: 16, borderRadius: 8, borderWidth: 1, padding: 14 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  progressLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
  progressStats: { fontSize: 14, fontWeight: '600', marginTop: 2 },
  percentText: { fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
  progressBarTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 3 },
  quickActionsRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 18, marginTop: 16, gap: 10 },
  actionBtn: { flex: 1, minWidth: 105, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 6, borderWidth: 1 },
  actionBtnText: { fontSize: 12, fontWeight: '600' },
  overviewGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 18, marginTop: 16, gap: 10 },
  overviewCard: { flex: 1, minWidth: 130, padding: 12, borderRadius: 8, borderWidth: 1, gap: 4 },
  overviewVal: { fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'], marginTop: 2 },
  overviewLbl: { fontSize: 11, fontWeight: '500' },
  sectionBlock: { paddingHorizontal: 18, marginTop: 22 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  sectionLink: { fontSize: 12, fontWeight: '600' },
  timelineItem: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 8, borderWidth: 1 },
  timelineBar: { width: 4, height: 32, borderRadius: 2 },
  timelineTitle: { fontSize: 13, fontWeight: '600' },
  timelineMeta: { fontSize: 11, marginTop: 2 },
  timelineIconBtn: { width: 30, height: 30, borderRadius: 6, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  examMiniCard: { width: 155, padding: 12, borderRadius: 8, borderWidth: 1, gap: 4 },
  examDaysBadge: { fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
  examTitle: { fontSize: 13, fontWeight: '600' },
  examDate: { fontSize: 11 },
});
