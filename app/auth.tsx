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
import { useThemeStore } from '../src/stores/useThemeStore';
import { useAuthStore } from '../src/stores/useAuthStore';
import { useResponsive } from '../src/utils/responsive';

export default function AuthScreen() {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const { colors } = currentTheme;
  const { isDesktop, isTablet } = useResponsive();

  const login = useAuthStore((s) => s.login);
  const signUp = useAuthStore((s) => s.signUp);
  const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle);
  const isLoading = useAuthStore((s) => s.isLoading);

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
          {/* Left Editorial Column */}
          <View style={[styles.editorialPane, wide && styles.editorialPaneWide]}>
            <View style={styles.brandLockup}>
              <Svg width="26" height="26" viewBox="0 0 24 24">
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
              <Text style={[styles.brandWordmark, { color: colors.text }]}>
                TimeWise
              </Text>
            </View>

            <Text style={[styles.headline, { color: colors.text }]}>
              Your schedule, built from a clean slate.
            </Text>
            <Text style={[styles.lead, { color: colors.textSecondary }]}>
              Sign in to create your own subjects, weekly timetable, focus sessions, and one-time schedule overrides. Nothing is pre-filled—you decide your entire workspace.
            </Text>

            <View style={[styles.rule, { backgroundColor: colors.border }]} />

            <View style={styles.metaList}>
              <Text style={[styles.metaPoint, { color: colors.textSecondary }]}>
                01  —  Recurring weekly slots + date-only exceptions
              </Text>
              <Text style={[styles.metaPoint, { color: colors.textSecondary }]}>
                02  —  Private per-user workspace synced via Firebase
              </Text>
              <Text style={[styles.metaPoint, { color: colors.textSecondary }]}>
                03  —  Custom themes, 12 languages & focus hourglass
              </Text>
            </View>
          </View>

          {/* Right Auth Form Card */}
          <View
            style={[
              styles.formCard,
              wide && styles.formCardWide,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {/* Mode Switcher */}
            <View style={[styles.modeBar, { borderBottomColor: colors.border }]}>
              <TouchableOpacity
                onPress={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                style={[
                  styles.modeTab,
                  mode === 'login' && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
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
                  mode === 'signup' && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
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
              {mode === 'signup' && (
                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    Full name
                  </Text>
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="e.g. Suman Krishna"
                    placeholderTextColor={colors.textMuted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                  />
                </View>
              )}

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Email address
                </Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="you@university.edu"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Password
                </Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  onSubmitEditing={handleSubmit}
                  placeholder="Minimum 6 characters"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                />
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
                  <Text style={styles.submitText}>
                    {mode === 'login' ? 'Sign in to workspace' : 'Create blank workspace'}
                  </Text>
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
                <Text style={[styles.googleText, { color: colors.text }]}>
                  Continue with Google
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  scrollWide: { paddingHorizontal: 48 },
  shell: { width: '100%', maxWidth: 960, alignSelf: 'center', gap: 32 },
  shellWide: { flexDirection: 'row', alignItems: 'center', gap: 56 },
  editorialPane: { gap: 14 },
  editorialPaneWide: { flex: 1 },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandWordmark: { fontSize: 19, fontWeight: '700', letterSpacing: -0.4 },
  headline: { fontSize: 32, fontWeight: '700', letterSpacing: -1, lineHeight: 38, marginTop: 6 },
  lead: { fontSize: 15, lineHeight: 23 },
  rule: { height: 1, marginVertical: 6 },
  metaList: { gap: 8 },
  metaPoint: { fontSize: 13, fontWeight: '500' },
  formCard: { borderRadius: 8, borderWidth: 1, overflow: 'hidden' },
  formCardWide: { width: 400 },
  modeBar: { flexDirection: 'row', borderBottomWidth: 1 },
  modeTab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  modeTabText: { fontSize: 14, fontWeight: '600' },
  formBody: { padding: 22, gap: 14 },
  fieldGroup: { gap: 6 },
  label: { fontSize: 12, fontWeight: '600' },
  input: { height: 42, borderRadius: 6, borderWidth: 1, paddingHorizontal: 12, fontSize: 14 },
  errorBox: { padding: 10, borderRadius: 6, borderWidth: 1 },
  errorText: { fontSize: 12, fontWeight: '600' },
  submitBtn: { height: 44, borderRadius: 6, justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  submitText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 2 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 12 },
  googleBtn: { height: 42, borderRadius: 6, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  googleText: { fontSize: 13, fontWeight: '600' },
});
