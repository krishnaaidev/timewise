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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/stores/useThemeStore';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { useLanguageStore } from '../../src/stores/useLanguageStore';
import { useTimetableStore } from '../../src/stores/useTimetableStore';
import { THEMES } from '../../src/constants/Colors';
import { FontStyle, LayoutDensity, LiveMotionPreset, ThemeId } from '../../src/types/theme';
import { LANGUAGES } from '../../src/i18n/translations';
import { notificationService } from '../../src/services/notificationService';
import { syncService } from '../../src/services/syncService';
import { CustomThemeModal } from '../../src/components/modals/CustomThemeModal';

export default function ProfileScreen() {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const themeId = useThemeStore((s) => s.themeId);
  const setThemeId = useThemeStore((s) => s.setThemeId);
  const density = useThemeStore((s) => s.density);
  const setDensity = useThemeStore((s) => s.setDensity);
  const fontStyle = useThemeStore((s) => s.fontStyle);
  const setFontStyle = useThemeStore((s) => s.setFontStyle);
  const liveMotion = useThemeStore((s) => s.liveMotion);
  const setLiveMotion = useThemeStore((s) => s.setLiveMotion);
  const autoSwitchEnabled = useThemeStore((s) => s.autoSwitchEnabled);
  const setAutoSwitchEnabled = useThemeStore((s) => s.setAutoSwitchEnabled);
  const subjectSyncEnabled = useThemeStore((s) => s.subjectSyncEnabled);
  const setSubjectSyncEnabled = useThemeStore((s) => s.setSubjectSyncEnabled);

  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const logout = useAuthStore((s) => s.logout);

  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);

  const subjects = useTimetableStore((s) => s.subjects);
  const recurringSlots = useTimetableStore((s) => s.recurringSlots);
  const exceptions = useTimetableStore((s) => s.exceptions);
  const restoreBackupData = useTimetableStore((s) => s.restoreBackupData);

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [institution, setInstitution] = useState(user?.institution || '');
  const [semester, setSemester] = useState(user?.semester || '');
  const [notifStatus, setNotifStatus] = useState<string>('Check Status');
  const [morningAlarm, setMorningAlarm] = useState(true);
  const [exerciseAlerts, setExerciseAlerts] = useState(true);
  const [customThemeVisible, setCustomThemeVisible] = useState(false);
  const [backupText, setBackupText] = useState('');
  const [syncMessage, setSyncMessage] = useState('');

  const handleSaveProfile = async () => {
    await updateProfile({ fullName, institution, semester });
    setIsEditing(false);
  };

  const handleTestNotifications = async () => {
    const granted = await notificationService.requestPermissions();
    if (granted) {
      setNotifStatus('Permissions Active ✅');
      await notificationService.scheduleSlotReminder({
        id: 'test-slot-notif',
        title: 'TimeWise Class Alert',
        body: 'Computer Networks starts in 10 minutes at Lab 301!',
        triggerMinutesBefore: 0,
        slotStartTime: '12:00',
        date: '2026-12-02',
      });
    } else {
      setNotifStatus('Permission Denied / Browser Blocked ❌');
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

  const themesList = Object.values(THEMES);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: 'transparent' }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: currentTheme.colors.text }]}>
            Profile & Customization
          </Text>
          <Text style={[styles.subtitle, { color: currentTheme.colors.textSecondary }]}>
            Themes, 12 Languages, Alarms, Cloud Sync & Backup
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
                    placeholder="Institution"
                    placeholderTextColor={currentTheme.colors.textMuted}
                    style={[styles.input, { color: currentTheme.colors.text, borderColor: currentTheme.colors.border, marginTop: 4 }]}
                  />
                  <TextInput
                    value={semester}
                    onChangeText={setSemester}
                    placeholder="Semester"
                    placeholderTextColor={currentTheme.colors.textMuted}
                    style={[styles.input, { color: currentTheme.colors.text, borderColor: currentTheme.colors.border, marginTop: 4 }]}
                  />
                </>
              ) : (
                <>
                  <Text style={[styles.userName, { color: currentTheme.colors.text }]}>{user?.fullName}</Text>
                  <Text style={[styles.userEmail, { color: currentTheme.colors.textSecondary }]}>{user?.email}</Text>
                  <Text style={[styles.userDetails, { color: currentTheme.colors.primary }]}>
                    {user?.institution} • {user?.semester}
                  </Text>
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

        {/* 10+ Ready Themes + Custom Theme Builder (#40, #43, #50) */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
                10+ Ready Themes & Builder (#40, #43)
              </Text>
              <Text style={[styles.sectionSubtitle, { color: currentTheme.colors.textSecondary }]}>
                One-tap switch or build & share your own
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setCustomThemeVisible(true)}
              style={[styles.smallBtn, { backgroundColor: currentTheme.colors.primary }]}
            >
              <Text style={styles.smallBtnText}>+ Custom</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.themeGrid}>
            {themesList.map((t) => {
              const isSelected = themeId === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  activeOpacity={0.8}
                  onPress={() => setThemeId(t.id as ThemeId)}
                  style={[
                    styles.themeTile,
                    {
                      backgroundColor: t.colors.background,
                      borderColor: isSelected ? currentTheme.colors.primary : t.colors.border,
                      borderWidth: isSelected ? 2.5 : 1,
                    },
                  ]}
                >
                  <View style={styles.themePreviewRow}>
                    <View style={[styles.colorBlock, { backgroundColor: t.colors.primary }]} />
                    <View style={[styles.colorBlock, { backgroundColor: t.colors.accent }]} />
                    <View style={[styles.colorBlock, { backgroundColor: t.colors.sand }]} />
                  </View>
                  <Text style={[styles.themeName, { color: t.colors.text, fontWeight: isSelected ? '800' : '600' }]} numberOfLines={1}>
                    {t.name}
                  </Text>
                  {isSelected && (
                    <View style={[styles.selectedCheck, { backgroundColor: currentTheme.colors.primary }]}>
                      <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Font & Density & Auto Theme Switches (#45, #47, #48, #53) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
            Typography, Density & Smart Theme (#45–48, #53)
          </Text>
          <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border, gap: 12 }]}>
            <View style={styles.chipRow}>
              {(['compact', 'comfortable', 'relaxed'] as LayoutDensity[]).map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => setDensity(d)}
                  style={[
                    styles.optionChip,
                    { backgroundColor: density === d ? currentTheme.colors.primary : currentTheme.colors.surfaceLight },
                  ]}
                >
                  <Text style={[styles.optionChipText, { color: density === d ? '#FFFFFF' : currentTheme.colors.text }]}>
                    {d.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.chipRow}>
              {(['system', 'rounded', 'mono', 'dyslexic'] as FontStyle[]).map((f) => (
                <TouchableOpacity
                  key={f}
                  onPress={() => setFontStyle(f)}
                  style={[
                    styles.optionChip,
                    { backgroundColor: fontStyle === f ? currentTheme.colors.primary : currentTheme.colors.surfaceLight },
                  ]}
                >
                  <Text style={[styles.optionChipText, { color: fontStyle === f ? '#FFFFFF' : currentTheme.colors.text }]}>
                    {f}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.settingTitle, { color: currentTheme.colors.text }]}>Scheduled Auto Dark/Light (#47)</Text>
              <Switch value={autoSwitchEnabled} onValueChange={setAutoSwitchEnabled} />
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.settingTitle, { color: currentTheme.colors.text }]}>Subject-Synced App Colors (#53)</Text>
              <Switch value={subjectSyncEnabled} onValueChange={setSubjectSyncEnabled} />
            </View>

            <Text style={[styles.settingTitle, { color: currentTheme.colors.text, marginTop: 4 }]}>
              Live Moving Background
            </Text>
            <View style={styles.chipRow}>
              {(
                [
                  { id: 'drift', label: 'Soft Drift' },
                  { id: 'waves', label: 'Flowing Waves' },
                  { id: 'constellation', label: 'Constellation' },
                  { id: 'static', label: 'Static' },
                ] as { id: LiveMotionPreset; label: string }[]
              ).map((m) => (
                <TouchableOpacity
                  key={m.id}
                  onPress={() => setLiveMotion(m.id)}
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor:
                        liveMotion === m.id
                          ? currentTheme.colors.primary
                          : currentTheme.colors.surfaceLight,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionChipText,
                      { color: liveMotion === m.id ? '#FFFFFF' : currentTheme.colors.text },
                    ]}
                  >
                    {m.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Multi-Language Support (#82) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
            Language & RTL Support (12 Languages) (#82)
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.langRow}>
            {LANGUAGES.map((lang) => {
              const active = language === lang.code;
              return (
                <TouchableOpacity
                  key={lang.code}
                  onPress={() => setLanguage(lang.code)}
                  style={[
                    styles.langPill,
                    {
                      backgroundColor: active ? currentTheme.colors.primary : currentTheme.colors.surface,
                      borderColor: currentTheme.colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.langText, { color: active ? '#FFFFFF' : currentTheme.colors.text }]}>
                    {lang.nativeName} {lang.isRTL ? '(RTL)' : ''}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Notifications, Wake-Up Alarm & Exercise Alerts (#18–20, #81) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
            Alarms & Notifications (#18–20, #81)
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
              <Text style={[styles.settingTitle, { color: currentTheme.colors.text }]}>Morning Wake-Up Alarm (#19)</Text>
              <Switch value={morningAlarm} onValueChange={setMorningAlarm} />
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.settingTitle, { color: currentTheme.colors.text }]}>Exercise & Hydration Alerts (#20)</Text>
              <Switch value={exerciseAlerts} onValueChange={setExerciseAlerts} />
            </View>
          </View>
        </View>

        {/* Cloud Sync & Backup/Restore (#72, #73, #78) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
            Cloud Sync & Backup/Restore (#72, #73, #78)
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
      </ScrollView>

      <CustomThemeModal visible={customThemeVisible} onClose={() => setCustomThemeVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40 },
  header: { marginBottom: 16 },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 4 },
  card: { borderRadius: 14, borderWidth: 1, padding: 14 },
  profileTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarCircle: { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  profileMeta: { flex: 1 },
  userName: { fontSize: 17, fontWeight: '800' },
  userEmail: { fontSize: 13, marginTop: 2 },
  userDetails: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  editBtn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  input: { height: 36, borderRadius: 6, borderWidth: 1, paddingHorizontal: 8, fontSize: 13 },
  section: { marginTop: 20 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginBottom: 4 },
  sectionSubtitle: { fontSize: 12, marginBottom: 8 },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  themeTile: { width: '48%', borderRadius: 12, padding: 12, position: 'relative' },
  themePreviewRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  colorBlock: { width: 14, height: 14, borderRadius: 7 },
  themeName: { fontSize: 12 },
  selectedCheck: { position: 'absolute', top: 8, right: 8, width: 18, height: 18, borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  optionChipText: { fontSize: 11, fontWeight: '700' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingInfo: { flex: 1 },
  settingTitle: { fontSize: 13, fontWeight: '700' },
  settingDesc: { fontSize: 12, marginTop: 2 },
  smallBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  smallBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  langRow: { flexDirection: 'row', marginTop: 6 },
  langPill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, marginRight: 8 },
  langText: { fontSize: 12, fontWeight: '600' },
  btnRow: { flexDirection: 'row', gap: 8 },
  secBtn: { flex: 1, paddingVertical: 9, borderRadius: 8, alignItems: 'center' },
  secBtnText: { fontSize: 12, fontWeight: '700' },
  backupArea: { height: 80, borderRadius: 8, borderWidth: 1, padding: 8, fontSize: 11, textAlignVertical: 'top' },
  syncMsg: { fontSize: 12, fontWeight: '700' },
});
