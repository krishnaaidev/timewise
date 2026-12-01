import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../stores/useThemeStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { useFocusStore } from '../../stores/useFocusStore';
import { ThemeId } from '../../types/theme';

interface OnboardingQuizModalProps {
  visible: boolean;
  onClose: () => void;
}

export const OnboardingQuizModal: React.FC<OnboardingQuizModalProps> = ({ visible, onClose }) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const setThemeId = useThemeStore((s) => s.setThemeId);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const setDurationMinutes = useFocusStore((s) => s.setDurationMinutes);

  const [step, setStep] = useState(0);
  const [stream, setStream] = useState('B.Tech Computer Science');
  const [goalMins, setGoalMins] = useState(25);
  const [favTheme, setFavTheme] = useState<ThemeId>('midnight');

  const handleFinish = async () => {
    await updateProfile({ institution: stream });
    setDurationMinutes(goalMins);
    setThemeId(favTheme);
    setStep(0);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: currentTheme.colors.card, borderColor: currentTheme.colors.border }]}>
          <View style={styles.topRow}>
            <Text style={[styles.stepTag, { color: currentTheme.colors.primary }]}>
              PERSONALIZATION QUIZ ({step + 1}/3)
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={20} color={currentTheme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {step === 0 && (
            <>
              <Text style={[styles.question, { color: currentTheme.colors.text }]}>
                What are you currently studying?
              </Text>
              {['B.Tech Computer Science', 'Medical / MBBS', 'Commerce & Finance', 'High School (11th-12th)'].map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => setStream(opt)}
                  style={[
                    styles.option,
                    {
                      backgroundColor: stream === opt ? `${currentTheme.colors.primary}22` : currentTheme.colors.surfaceLight,
                      borderColor: stream === opt ? currentTheme.colors.primary : currentTheme.colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.optText, { color: currentTheme.colors.text }]}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </>
          )}

          {step === 1 && (
            <>
              <Text style={[styles.question, { color: currentTheme.colors.text }]}>
                Preferred Hourglass Focus Interval?
              </Text>
              {[
                { label: '25 min Pomodoro (Classic)', mins: 25 },
                { label: '50 min Deep Work', mins: 50 },
                { label: '15 min Quick Sprint', mins: 15 },
              ].map((opt) => (
                <TouchableOpacity
                  key={opt.mins}
                  onPress={() => setGoalMins(opt.mins)}
                  style={[
                    styles.option,
                    {
                      backgroundColor: goalMins === opt.mins ? `${currentTheme.colors.primary}22` : currentTheme.colors.surfaceLight,
                      borderColor: goalMins === opt.mins ? currentTheme.colors.primary : currentTheme.colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.optText, { color: currentTheme.colors.text }]}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </>
          )}

          {step === 2 && (
            <>
              <Text style={[styles.question, { color: currentTheme.colors.text }]}>
                Pick your vibe theme:
              </Text>
              {[
                { id: 'midnight' as ThemeId, label: 'Midnight OLED (Deep Focus)' },
                { id: 'matcha' as ThemeId, label: 'Matcha Zen (Calm Light)' },
                { id: 'cyberpunk' as ThemeId, label: 'Cyberpunk Neon (High Energy)' },
              ].map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  onPress={() => setFavTheme(opt.id)}
                  style={[
                    styles.option,
                    {
                      backgroundColor: favTheme === opt.id ? `${currentTheme.colors.primary}22` : currentTheme.colors.surfaceLight,
                      borderColor: favTheme === opt.id ? currentTheme.colors.primary : currentTheme.colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.optText, { color: currentTheme.colors.text }]}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </>
          )}

          <TouchableOpacity
            onPress={() => (step < 2 ? setStep(step + 1) : handleFinish())}
            style={[styles.nextBtn, { backgroundColor: currentTheme.colors.primary }]}
          >
            <Text style={styles.nextBtnText}>{step < 2 ? 'Next' : 'Apply My Setup'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
  card: { borderRadius: 20, borderWidth: 1, padding: 20 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  stepTag: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  question: { fontSize: 18, fontWeight: '800', marginBottom: 14 },
  option: { padding: 14, borderRadius: 12, borderWidth: 1.5, marginBottom: 10 },
  optText: { fontSize: 14, fontWeight: '600' },
  nextBtn: { height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  nextBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});
