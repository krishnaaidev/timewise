import React, { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useThemeStore } from '../../stores/useThemeStore';
import { soundService } from '../../services/soundService';

export const WakeWordListener: React.FC = () => {
  const router = useRouter();
  const { colors } = useThemeStore((s) => s.currentTheme);
  const [active, setActive] = useState(false);
  const [triggered, setTriggered] = useState(false);
  const recRef = useRef<any>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    if (!active) {
      if (recRef.current) {
        try {
          recRef.current.stop();
        } catch {
          // Ignore
        }
        recRef.current = null;
      }
      return;
    }

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;

    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-IN';

    rec.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = String(event.results[i][0]?.transcript || '').toLowerCase();
        const match = transcript.match(/(?:hi|hii|hey)\s+time\s*wise\s*(.*)/i);
        if (match) {
          const trailing = (match[1] || '').trim();
          setTriggered(true);
          soundService.playEffect('complete');
          setTimeout(() => setTriggered(false), 2000);
          if (trailing && event.results[i].isFinal) {
            router.push(`/(tabs)/assistant?voicePrompt=${encodeURIComponent(trailing)}` as any);
          } else if (!trailing) {
            router.push('/(tabs)/assistant' as any);
          }
        }
      }
    };

    rec.onend = () => {
      if (active && recRef.current === rec) {
        try {
          rec.start();
        } catch {
          // Ignore restart race
        }
      }
    };

    try {
      rec.start();
      recRef.current = rec;
    } catch {
      setActive(false);
    }

    return () => {
      try {
        rec.stop();
      } catch {
        // Ignore
      }
    };
  }, [active]);

  if (Platform.OS !== 'web') return null;

  return (
    <TouchableOpacity
      onPress={() => setActive((v) => !v)}
      style={[
        styles.pill,
        {
          backgroundColor: triggered
            ? colors.success
            : active
            ? colors.primary
            : colors.surface,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}
      accessibilityLabel="Toggle Hi TimeWise voice wake word"
    >
      <Ionicons
        name={active ? 'mic' : 'mic-outline'}
        size={14}
        color={active || triggered ? '#FFFFFF' : colors.textSecondary}
      />
      <Text
        style={[
          styles.text,
          { color: active || triggered ? '#FFFFFF' : colors.textSecondary },
        ]}
      >
        {triggered ? 'Listening...' : active ? 'Hi TimeWise ON' : 'Hi TimeWise'}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  pill: {
    position: 'absolute',
    top: 12,
    right: 16,
    zIndex: 45,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
  },
});
