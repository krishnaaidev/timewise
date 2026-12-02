import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../src/stores/useAuthStore';
import { useResponsive } from '../src/utils/responsive';

const AUTH_COLORS = {
  background: '#F1F5F9',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  primary: '#4F46E5',
  accent: '#0EA5E9',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  error: '#DC2626',
};

export default function AuthScreen() {
  const colors = AUTH_COLORS;
  const { isDesktop, isTablet } = useResponsive();

  const login = useAuthStore((s) => s.login);
  const signUp = useAuthStore((s) => s.signUp);
  const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle);
  const isLoading = useAuthStore((s) => s.isLoading);

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async () => {
    setErrorMsg(null);
    if (mode === 'login') {
      const res = await login(email, password);
      if (!res.success) setErrorMsg(res.error || 'Could not sign in.');
    } else {
      const res = await signUp(email, password, fullName);
      if (!res.success) setErrorMsg(res.error || 'Could not create account.');
    }
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    const res = await loginWithGoogle();
    if (!res.success) setErrorMsg(res.error || 'Google sign-in unavailable.');
  };

  const wide = isDesktop || isTablet;

  const features = [
    {
      icon: 'calendar-outline',
      title: 'Smart Timetable',
      desc: 'Weekly slots + date-only overrides',
    },
    {
      icon: 'layers-outline',
      title: 'Role Workspaces',
      desc: 'College, School, Office & Exam Prep',
    },
    {
      icon: 'sparkles-outline',
      title: 'Hi TimeWise AI',
      desc: 'Multi-language voice & study plans',
    },
    {
      icon: 'hourglass-outline',
      title: 'Focus & Audio',
      desc: 'Hourglass timer, Lo-Fi & YouTube audio',
    },
  ];

  const roles = ['College', 'School', 'Office', 'SSC / UPSC / GATE / JEE / NEET'];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          wide && styles.scrollWide,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.shell, wide && styles.shellWide]}>
          {/* Left Editorial Hero Column */}
          <View style={[styles.editorialPane, wide && styles.editorialPaneWide]}>
            <View style={styles.brandRow}>
              <View style={styles.brandLockup}>
                <View style={[styles.logoBox, { backgroundColor: `${colors.primary}15`, borderColor: `${colors.primary}30` }]}>
                  <Svg width="22" height="22" viewBox="0 0 24 24">
                    <Rect x="4" y="2" width="16" height="2.2" rx="1" fill={colors.text} />
                    <Rect x="4" y="19.8" width="16" height="2.2" rx="1" fill={colors.text} />
                    <Path
                      d="M6 4.2 C6 9.5, 11 11, 12 12 C13 11, 18 9.5, 18 4.2 Z"
                      fill="none"
                      stroke={colors.text}
                      strokeWidth="1.6"
                    />
                    <Path
                      d="M6 19.8 C6 14.5, 11 13, 12 12 C13 13, 18 14.5, 18 19.8 Z"
                      fill={colors.primary}
                      stroke={colors.text}
                      strokeWidth="1.6"
                    />
                  </Svg>
                </View>
                <Text style={[styles.brandWordmark, { color: colors.text }]}>
                  TimeWise
                </Text>
              </View>

              <View style={[styles.versionPill, { backgroundColor: `${colors.primary}14`, borderColor: `${colors.primary}35` }]}>
                <Text style={[styles.versionPillText, { color: colors.primary }]}>
                  v0.1.0
                </Text>
              </View>
            </View>

            <Text style={[styles.headline, { color: colors.text }]}>
              Your schedule, built from a clean slate.
            </Text>
            <Text style={[styles.lead, { color: colors.textSecondary }]}>
              Sign in to organize your classes, projects, or competitive exam prep with AI voice assistance, focus soundscapes, and real consistency tracking.
            </Text>

            {/* Role Pills */}
            <View style={styles.roleStrip}>
              {roles.map((r) => (
                <View
                  key={r}
                  style={[styles.roleChip, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <Text style={[styles.roleChipText, { color: colors.textSecondary }]}>{r}</Text>
                </View>
              ))}
            </View>

            {/* 2x2 Feature Cards */}
            <View style={styles.featureGrid}>
              {features.map((f) => (
                <View
                  key={f.title}
                  style={[styles.featureCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <View style={[styles.featureIconWrap, { backgroundColor: `${colors.primary}15` }]}>
                    <Ionicons name={f.icon as any} size={17} color={colors.primary} />
                  </View>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>{f.title}</Text>
                  <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>{f.desc}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Right Auth Form Card */}
          <View
            style={[
              styles.formCard,
              wide && styles.formCardWide,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                shadowColor: '#18181B',
                shadowOpacity: 0.08,
                shadowRadius: 24,
                shadowOffset: { width: 0, height: 10 },
                elevation: 4,
              },
            ]}
          >
            {/* Mode Switcher */}
            <View style={[styles.modeBar, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
              <TouchableOpacity
                onPress={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                style={[
                  styles.modeTab,
                  mode === 'login' && { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
                ]}
              >
                <Text
                  style={[
                    styles.modeTabText,
                    { color: mode === 'login' ? colors.text : colors.textMuted },
                  ]}
                >
                  Log in
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setMode('signup');
                  setErrorMsg(null);
                }}
                style={[
                  styles.modeTab,
                  mode === 'signup' && { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
                ]}
              >
                <Text
                  style={[
                    styles.modeTabText,
                    { color: mode === 'signup' ? colors.text : colors.textMuted },
                  ]}
                >
                  Create account
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formBody}>
              <View style={styles.formIntro}>
                <Text style={[styles.formHeading, { color: colors.text }]}>
                  {mode === 'login' ? 'Welcome back' : 'Create your workspace'}
                </Text>
                <Text style={[styles.formSubheading, { color: colors.textSecondary }]}>
                  {mode === 'login'
                    ? 'Sign in to access your synced schedule and themes.'
                    : 'Start with a clean slate synced privately to your account.'}
                </Text>
              </View>

              {mode === 'signup' && (
                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    Full name
                  </Text>
                  <View style={[styles.inputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
                    <Ionicons name="person-outline" size={16} color={colors.textMuted} />
                    <TextInput
                      value={fullName}
                      onChangeText={setFullName}
                      placeholder="e.g. Suman Krishna"
                      placeholderTextColor={colors.textMuted}
                      style={[styles.inputInner, { color: colors.text }]}
                    />
                  </View>
                </View>
              )}

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Email address
                </Text>
                <View style={[styles.inputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <Ionicons name="mail-outline" size={16} color={colors.textMuted} />
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    placeholder="you@university.edu"
                    placeholderTextColor={colors.textMuted}
                    style={[styles.inputInner, { color: colors.text }]}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Password
                </Text>
                <View style={[styles.inputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <Ionicons name="lock-closed-outline" size={16} color={colors.textMuted} />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    onSubmitEditing={handleSubmit}
                    placeholder="Minimum 6 characters"
                    placeholderTextColor={colors.textMuted}
                    style={[styles.inputInner, { color: colors.text }]}
                  />
                  <TouchableOpacity onPress={() => setShowPassword((v) => !v)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={17}
                      color={colors.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {Boolean(errorMsg) && (
                <View style={[styles.errorBox, { borderColor: colors.error, backgroundColor: `${colors.error}12` }]}>
                  <Text style={[styles.errorText, { color: colors.error }]}>{errorMsg}</Text>
                </View>
              )}

              <TouchableOpacity
                activeOpacity={0.85}
                disabled={isLoading}
                onPress={handleSubmit}
                style={[styles.submitBtn, { backgroundColor: colors.primary }]}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <View style={styles.submitInner}>
                    <Text style={styles.submitText}>
                      {mode === 'login' ? 'Sign in to workspace' : 'Create blank workspace'}
                    </Text>
                    <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                  </View>
                )}
              </TouchableOpacity>

              <View style={styles.dividerRow}>
                <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                <Text style={[styles.dividerText, { color: colors.textMuted }]}>or</Text>
                <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                disabled={isLoading}
                onPress={handleGoogle}
                style={[styles.googleBtn, { borderColor: colors.border, backgroundColor: colors.background }]}
              >
                <Svg width="18" height="18" viewBox="0 0 24 24">
                  <Path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <Path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <Path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <Path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </Svg>
                <Text style={[styles.googleText, { color: colors.text }]}>
                  Continue with Google
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <Text style={[styles.authFooter, { color: colors.textMuted }]}>
          Made with ❤️ by Suman Krishna · TimeWise v0.1.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  scrollWide: { paddingHorizontal: 48 },
  shell: { width: '100%', maxWidth: 1020, alignSelf: 'center', gap: 32 },
  shellWide: { flexDirection: 'row', alignItems: 'center', gap: 56 },
  editorialPane: { gap: 14 },
  editorialPaneWide: { flex: 1 },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBox: { width: 38, height: 38, borderRadius: 10, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  brandWordmark: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  versionPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  versionPillText: { fontSize: 11, fontWeight: '700' },
  headline: { fontSize: 34, fontWeight: '800', letterSpacing: -1.1, lineHeight: 40, marginTop: 4 },
  lead: { fontSize: 15, lineHeight: 23 },
  roleStrip: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  roleChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  roleChipText: { fontSize: 11, fontWeight: '600' },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 },
  featureCard: { flex: 1, minWidth: 190, padding: 13, borderRadius: 10, borderWidth: 1, gap: 4 },
  featureIconWrap: { width: 30, height: 30, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  featureTitle: { fontSize: 13, fontWeight: '700' },
  featureDesc: { fontSize: 12, lineHeight: 17 },
  formCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  formCardWide: { width: 410 },
  modeBar: { flexDirection: 'row', padding: 6, gap: 6, borderBottomWidth: 1 },
  modeTab: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  modeTabText: { fontSize: 13, fontWeight: '700' },
  formBody: { padding: 22, gap: 14 },
  formIntro: { gap: 2, marginBottom: 2 },
  formHeading: { fontSize: 19, fontWeight: '700', letterSpacing: -0.3 },
  formSubheading: { fontSize: 12, lineHeight: 18 },
  fieldGroup: { gap: 6 },
  label: { fontSize: 12, fontWeight: '600' },
  inputWrap: { height: 44, borderRadius: 8, borderWidth: 1, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 9 },
  inputInner: { flex: 1, fontSize: 14, height: '100%' },
  errorBox: { padding: 10, borderRadius: 8, borderWidth: 1 },
  errorText: { fontSize: 12, fontWeight: '600' },
  submitBtn: { height: 45, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  submitInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  submitText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 2 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 12 },
  googleBtn: { height: 44, borderRadius: 8, borderWidth: 1, flexDirection: 'row', gap: 10, justifyContent: 'center', alignItems: 'center' },
  googleText: { fontSize: 13, fontWeight: '600' },
  authFooter: { textAlign: 'center', fontSize: 12, fontWeight: '500', marginTop: 28 },
});
