import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Switch,
  Platform,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useThemeStore } from '../../src/stores/useThemeStore';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { useTimetableStore } from '../../src/stores/useTimetableStore';
import { VOICE_LANGUAGES } from '../../src/services/aiAssistant';
import { notificationService } from '../../src/services/notificationService';
import { syncService } from '../../src/services/syncService';
import { WorkspaceMode } from '../../src/types/auth';
import { getRoleLabels } from '../../src/utils/roleLabels';
import { buildDailyScheduleWhatsAppText, openWhatsAppShare } from '../../src/services/whatsappService';
import { getTodayDateString } from '../../src/utils/time';

export default function ProfileScreen() {
  const router = useRouter();
  const currentTheme = useThemeStore((s) => s.currentTheme);

  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const logout = useAuthStore((s) => s.logout);

  const subjects = useTimetableStore((s) => s.subjects);
  const recurringSlots = useTimetableStore((s) => s.recurringSlots);
  const exceptions = useTimetableStore((s) => s.exceptions);
  const getScheduleForDate = useTimetableStore((s) => s.getScheduleForDate);
  const loadUserTimetable = useTimetableStore((s) => s.loadUserTimetable);
  const restoreBackupData = useTimetableStore((s) => s.restoreBackupData);

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [institution, setInstitution] = useState(user?.institution || '');
  const [semester, setSemester] = useState(user?.semester || '');
  const [whatsappNumber, setWhatsappNumber] = useState(user?.whatsappNumber || '');
  const [whatsappAuto, setWhatsappAuto] = useState(Boolean(user?.whatsappAutoReminder));
  const [whatsappSavedMsg, setWhatsappSavedMsg] = useState('');
  const [notifStatus, setNotifStatus] = useState<string>('Check Status');
  const [morningAlarm, setMorningAlarm] = useState(true);
  const [exerciseAlerts, setExerciseAlerts] = useState(true);
  const [backupText, setBackupText] = useState('');
  const [syncMessage, setSyncMessage] = useState('');

  const workspaceMode: WorkspaceMode = user?.workspaceMode || 'college';
  const roleLabels = getRoleLabels(workspaceMode);

  const handleSaveProfile = async () => {
    await updateProfile({ fullName, institution, semester });
    setIsEditing(false);
  };

  const handleSaveWhatsApp = async () => {
    await updateProfile({
      whatsappNumber: whatsappNumber.trim(),
      whatsappAutoReminder: whatsappAuto,
    });
    setWhatsappSavedMsg('WhatsApp automation settings saved.');
  };

  const handleSendWhatsAppNow = () => {
    const todayStr = getTodayDateString();
    const schedule = getScheduleForDate(todayStr);
    const msg = buildDailyScheduleWhatsAppText(
      user?.fullName || 'User',
      workspaceMode,
      todayStr,
      schedule.slots,
      subjects
    );
    openWhatsAppShare(whatsappNumber || user?.whatsappNumber, msg);
  };

  const handleTestNotifications = async () => {
    const granted = await notificationService.requestPermissions();
    if (granted) {
      setNotifStatus('Permissions Active ✅');
      await notificationService.scheduleSlotReminder({
        id: 'test-slot-notif',
        title: 'TimeWise Class Alert',
        body: 'Upcoming session starts in 10 minutes!',
        triggerMinutesBefore: 0,
        slotStartTime: '12:00',
        date: '2026-12-02',
      });
    } else {
      setNotifStatus('Permission Denied / Browser Blocked');
    }
  };

  const handleSyncNow = async () => {
    const res = await syncService.flushOutbox();
    setSyncMessage(
      res.mode === 'local'
        ? `Offline-first mode active (${res.pending} local changes saved)`
        : `Cloud sync complete (${res.synced} synced)`
    );
  };

  const handleExportBackup = () => {
    const json = syncService.createBackupJson(subjects, recurringSlots, exceptions);
    setBackupText(json);
    setSyncMessage('Backup JSON generated below.');
  };

  const handleRestoreBackup = () => {
    const res = syncService.parseBackupJson(backupText);
    if (res.success && res.data) {
      restoreBackupData(
        res.data.subjects,
        res.data.recurringSlots,
        res.data.exceptions || []
      );
      setSyncMessage('Timetable restored from backup JSON!');
    } else {
      setSyncMessage(res.error || 'Restore failed.');
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: 'transparent' }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.responsiveContainer}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: currentTheme.colors.text }]}>
              Profile & Workspace
            </Text>
            <Text style={[styles.subtitle, { color: currentTheme.colors.textSecondary }]}>
              Account details, College / School / Office mode, WhatsApp automation & sync
            </Text>
          </View>

          {/* Profile Card */}
          <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}>
            <View style={styles.profileTop}>
              <View style={[styles.avatarCircle, { backgroundColor: currentTheme.colors.primary }]}>
                <Text style={styles.avatarInitial}>
                  {(user?.fullName || 'S')[0].toUpperCase()}
                </Text>
              </View>

              <View style={styles.profileMeta}>
                {isEditing ? (
                  <>
                    <TextInput
                      value={fullName}
                      onChangeText={setFullName}
                      placeholder="Full Name"
                      placeholderTextColor={currentTheme.colors.textMuted}
                      style={[styles.input, { color: currentTheme.colors.text, borderColor: currentTheme.colors.border }]}
                    />
                    <TextInput
                      value={institution}
                      onChangeText={setInstitution}
                      placeholder={roleLabels.profileField1Placeholder}
                      placeholderTextColor={currentTheme.colors.textMuted}
                      style={[styles.input, { color: currentTheme.colors.text, borderColor: currentTheme.colors.border, marginTop: 4 }]}
                    />
                    <TextInput
                      value={semester}
                      onChangeText={setSemester}
                      placeholder={roleLabels.profileField2Placeholder}
                      placeholderTextColor={currentTheme.colors.textMuted}
                      style={[styles.input, { color: currentTheme.colors.text, borderColor: currentTheme.colors.border, marginTop: 4 }]}
                    />
                  </>
                ) : (
                  <>
                    <Text style={[styles.userName, { color: currentTheme.colors.text }]}>{user?.fullName}</Text>
                    <Text style={[styles.userEmail, { color: currentTheme.colors.textSecondary }]}>{user?.email}</Text>
                    {(user?.institution || user?.semester) ? (
                      <Text style={[styles.userDetails, { color: currentTheme.colors.primary }]}>
                        {[user?.institution, user?.semester].filter(Boolean).join(' · ')}
                      </Text>
                    ) : (
                      <Text style={[styles.userDetails, { color: currentTheme.colors.textMuted }]}>
                        {roleLabels.profileField1Placeholder} · {roleLabels.profileField2Placeholder}
                      </Text>
                    )}
                  </>
                )}
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={isEditing ? handleSaveProfile : () => setIsEditing(true)}
                style={[styles.editBtn, { backgroundColor: currentTheme.colors.surfaceLight }]}
              >
                <Ionicons name={isEditing ? 'checkmark' : 'create-outline'} size={18} color={currentTheme.colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Workspace Role & Customization Shortcut */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
              Workspace Mode (College / School / Office / Exam Prep)
            </Text>
            <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border, gap: 12 }]}>
              <View style={styles.chipRow}>
                {([
                  { id: 'college', label: 'College Student' },
                  { id: 'school', label: 'School Student' },
                  { id: 'office', label: 'Office Work' },
                  { id: 'competitive', label: 'Exam / Gap Prep (SSC / UPSC / GATE / JEE / NEET)' },
                ] as { id: WorkspaceMode; label: string }[]).map((m) => (
                  <TouchableOpacity
                    key={m.id}
                    onPress={async () => {
                      await updateProfile({ workspaceMode: m.id });
                      if (user?.id) {
                        await loadUserTimetable(user.id, m.id);
                      }
                    }}
                    style={[
                      styles.optionChip,
                      {
                        backgroundColor:
                          workspaceMode === m.id ? currentTheme.colors.primary : currentTheme.colors.surfaceLight,
                      },
                    ]}
                  >
                    <Text style={[styles.optionChipText, { color: workspaceMode === m.id ? '#FFFFFF' : currentTheme.colors.text }]}>
                      {m.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                onPress={() => router.push('/(tabs)/customization' as any)}
                style={[styles.secBtn, { backgroundColor: `${currentTheme.colors.primary}18`, borderColor: currentTheme.colors.primary, borderWidth: 1, flexDirection: 'row', justifyContent: 'center', gap: 8 }]}
              >
                <Ionicons name="color-palette-outline" size={16} color={currentTheme.colors.primary} />
                <Text style={[styles.secBtnText, { color: currentTheme.colors.primary }]}>
                  Open Customization Studio (3D Themes & Wallpapers)
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* WhatsApp Reminder Automation */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
              WhatsApp Reminder Automation
            </Text>
            <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border, gap: 10 }]}>
              <Text style={[styles.settingDesc, { color: currentTheme.colors.textSecondary }]}>
                Enter your WhatsApp number (with country code, e.g. 919876543210) to share daily timetables and reminders in one tap.
              </Text>
              <TextInput
                value={whatsappNumber}
                onChangeText={setWhatsappNumber}
                placeholder="e.g. 919876543210"
                keyboardType="phone-pad"
                placeholderTextColor={currentTheme.colors.textMuted}
                style={[styles.input, { color: currentTheme.colors.text, borderColor: currentTheme.colors.border }]}
              />
              <View style={styles.switchRow}>
                <Text style={[styles.settingTitle, { color: currentTheme.colors.text }]}>Auto Daily Digest Prompt</Text>
                <Switch value={whatsappAuto} onValueChange={setWhatsappAuto} />
              </View>
              <View style={styles.btnRow}>
                <TouchableOpacity onPress={handleSaveWhatsApp} style={[styles.secBtn, { backgroundColor: currentTheme.colors.primary }]}>
                  <Text style={styles.smallBtnText}>Save Number</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSendWhatsAppNow} style={[styles.secBtn, { backgroundColor: '#16A34A', flexDirection: 'row', justifyContent: 'center', gap: 6 }]}>
                  <Ionicons name="logo-whatsapp" size={15} color="#FFFFFF" />
                  <Text style={styles.smallBtnText}>Send Schedule Now</Text>
                </TouchableOpacity>
              </View>
              {Boolean(whatsappSavedMsg) && (
                <Text style={[styles.syncMsg, { color: currentTheme.colors.success }]}>{whatsappSavedMsg}</Text>
              )}
            </View>
          </View>

          {/* AI & Spoken Voice Language (Website UI stays English) */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
              AI & Spoken Voice Language
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.langRow}>
              {VOICE_LANGUAGES.map((vl) => {
                const active = (user?.voiceLang || 'en-IN') === vl.code;
                return (
                  <TouchableOpacity
                    key={vl.code}
                    onPress={() => updateProfile({ voiceLang: vl.code })}
                    style={[
                      styles.langPill,
                      {
                        backgroundColor: active ? currentTheme.colors.primary : currentTheme.colors.surface,
                        borderColor: currentTheme.colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.langText, { color: active ? '#FFFFFF' : currentTheme.colors.text }]}>
                      {vl.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Notifications & Alarms */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
              Alarms & Notifications
            </Text>
            <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border, gap: 12 }]}>
              <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                  <Text style={[styles.settingTitle, { color: currentTheme.colors.text }]}>Subject & Web Push Alerts</Text>
                  <Text style={[styles.settingDesc, { color: currentTheme.colors.textSecondary }]}>{notifStatus}</Text>
                </View>
                <TouchableOpacity onPress={handleTestNotifications} style={[styles.smallBtn, { backgroundColor: currentTheme.colors.primary }]}>
                  <Text style={styles.smallBtnText}>Enable / Test</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.switchRow}>
                <Text style={[styles.settingTitle, { color: currentTheme.colors.text }]}>Morning Wake-Up Alarm</Text>
                <Switch value={morningAlarm} onValueChange={setMorningAlarm} />
              </View>

              <View style={styles.switchRow}>
                <Text style={[styles.settingTitle, { color: currentTheme.colors.text }]}>Exercise & Hydration Alerts</Text>
                <Switch value={exerciseAlerts} onValueChange={setExerciseAlerts} />
              </View>
            </View>
          </View>

          {/* Cloud Sync & Backup/Restore */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
              Cloud Sync & Backup / Restore
            </Text>
            <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border, gap: 10 }]}>
              <View style={styles.btnRow}>
                <TouchableOpacity onPress={handleSyncNow} style={[styles.secBtn, { backgroundColor: currentTheme.colors.primary }]}>
                  <Text style={styles.smallBtnText}>Sync Now</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleExportBackup} style={[styles.secBtn, { backgroundColor: currentTheme.colors.surfaceLight, borderColor: currentTheme.colors.border, borderWidth: 1 }]}>
                  <Text style={[styles.secBtnText, { color: currentTheme.colors.text }]}>Export Backup</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleRestoreBackup} style={[styles.secBtn, { backgroundColor: currentTheme.colors.surfaceLight, borderColor: currentTheme.colors.border, borderWidth: 1 }]}>
                  <Text style={[styles.secBtnText, { color: currentTheme.colors.text }]}>Restore</Text>
                </TouchableOpacity>
              </View>

              {Boolean(backupText) && (
                <TextInput
                  value={backupText}
                  onChangeText={setBackupText}
                  multiline
                  style={[styles.backupArea, { backgroundColor: currentTheme.colors.surfaceLight, borderColor: currentTheme.colors.border, color: currentTheme.colors.text }]}
                />
              )}

              {Boolean(syncMessage) && (
                <Text style={[styles.syncMsg, { color: currentTheme.colors.success }]}>{syncMessage}</Text>
              )}
            </View>
          </View>

          {/* Developer & Website Version */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
              Developer & Website Info
            </Text>
            <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border, gap: 8 }]}>
              <View style={styles.switchRow}>
                <Text style={[styles.settingDesc, { color: currentTheme.colors.textSecondary }]}>Developer</Text>
                <Text style={[styles.settingTitle, { color: currentTheme.colors.text }]}>Suman Krishna</Text>
              </View>
              <View style={styles.switchRow}>
                <Text style={[styles.settingDesc, { color: currentTheme.colors.textSecondary }]}>Website Version</Text>
                <Text style={[styles.settingTitle, { color: currentTheme.colors.primary }]}>v0.1.0</Text>
              </View>
              <View style={styles.switchRow}>
                <Text style={[styles.settingDesc, { color: currentTheme.colors.textSecondary }]}>GitHub</Text>
                <TouchableOpacity
                  onPress={() => {
                    const url = 'https://github.com/krishnaaidev/timewise';
                    if (Platform.OS === 'web' && typeof window !== 'undefined') {
                      window.open(url, '_blank', 'noopener,noreferrer');
                    } else {
                      Linking.openURL(url);
                    }
                  }}
                >
                  <Text style={[styles.settingTitle, { color: currentTheme.colors.primary }]}>
                    krishnaaidev/timewise →
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={styles.switchRow}>
                <Text style={[styles.settingDesc, { color: currentTheme.colors.textSecondary }]}>Live App</Text>
                <TouchableOpacity
                  onPress={() => {
                    const url = 'https://timewise-amber.vercel.app/';
                    if (Platform.OS === 'web' && typeof window !== 'undefined') {
                      window.open(url, '_blank', 'noopener,noreferrer');
                    } else {
                      Linking.openURL(url);
                    }
                  }}
                >
                  <Text style={[styles.settingTitle, { color: currentTheme.colors.primary }]}>
                    timewise-amber.vercel.app →
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Sign Out */}
          <View style={styles.section}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={logout}
              style={[
                styles.card,
                {
                  backgroundColor: currentTheme.colors.surface,
                  borderColor: currentTheme.colors.error,
                  alignItems: 'center',
                },
              ]}
            >
              <Text style={{ color: currentTheme.colors.error, fontSize: 14, fontWeight: '700' }}>
                Sign out
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 48 },
  responsiveContainer: { width: '100%', maxWidth: 920, alignSelf: 'center' },
  header: { marginBottom: 16 },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 4 },
  card: { borderRadius: 8, borderWidth: 1, padding: 14 },
  profileTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarCircle: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  profileMeta: { flex: 1 },
  userName: { fontSize: 16, fontWeight: '700' },
  userEmail: { fontSize: 13, marginTop: 2 },
  userDetails: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  editBtn: { width: 36, height: 36, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  input: { height: 38, borderRadius: 6, borderWidth: 1, paddingHorizontal: 10, fontSize: 13 },
  urlRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  section: { marginTop: 22 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  sectionSubtitle: { fontSize: 12, marginBottom: 10 },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  themeTile: { borderRadius: 8, padding: 12, position: 'relative' },
  charTileHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  themePreviewRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  colorBlock: { width: 14, height: 14, borderRadius: 7 },
  themeName: { fontSize: 12 },
  selectedCheck: { position: 'absolute', top: 8, right: 8, width: 18, height: 18, borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  optionChipText: { fontSize: 11, fontWeight: '700' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingInfo: { flex: 1 },
  settingTitle: { fontSize: 13, fontWeight: '600' },
  settingDesc: { fontSize: 12, marginTop: 2 },
  smallBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  smallBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  langRow: { flexDirection: 'row', marginTop: 6 },
  langPill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6, borderWidth: 1, marginRight: 8 },
  langText: { fontSize: 12, fontWeight: '600' },
  btnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  secBtn: { flex: 1, minWidth: 100, paddingVertical: 9, borderRadius: 6, alignItems: 'center' },
  secBtnText: { fontSize: 12, fontWeight: '700' },
  backupArea: { height: 80, borderRadius: 6, borderWidth: 1, padding: 8, fontSize: 11, textAlignVertical: 'top' },
  syncMsg: { fontSize: 12, fontWeight: '700' },
});
