import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path, Rect, Line, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../stores/useThemeStore';
import { useFocusStore } from '../../stores/useFocusStore';
import { soundService } from '../../services/soundService';

interface HourglassSvgProps {
  subjectColor?: string;
  subjectName?: string;
  onComplete?: () => void;
}

export const HourglassSvg: React.FC<HourglassSvgProps> = ({
  subjectColor,
  subjectName = 'Deep Focus Session',
}) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const sandColor = subjectColor || currentTheme.colors.sand;

  const isRunning = useFocusStore((s) => s.isRunning);
  const timeLeft = useFocusStore((s) => s.timeLeftSeconds);
  const durationSeconds = useFocusStore((s) => s.totalDurationSeconds);
  const startTimer = useFocusStore((s) => s.startTimer);
  const pauseTimer = useFocusStore((s) => s.pauseTimer);
  const resetTimer = useFocusStore((s) => s.resetTimer);
  const setDurationMinutes = useFocusStore((s) => s.setDurationMinutes);

  const isCompleted = timeLeft === 0;
  const progress = Math.min(1, Math.max(0, (durationSeconds - timeLeft) / Math.max(1, durationSeconds)));

  useEffect(() => {
    if (isRunning && timeLeft <= 10 && timeLeft > 0) {
      soundService.playEffect('alert');
      soundService.triggerHaptic('light');
    }
  }, [timeLeft, isRunning]);

  const togglePlayPause = () => {
    soundService.triggerHaptic('medium');
    if (timeLeft === 0) {
      resetTimer();
      startTimer();
    } else if (isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  };

  const formatMinutesSeconds = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const topSandHeight = Math.max(0, 55 * (1 - progress));
  const topSandY = 30 + (55 - topSandHeight);
  const bottomSandHeight = Math.min(55, 55 * progress);
  const bottomSandY = 175 - bottomSandHeight;
  const isLast10Sec = isRunning && timeLeft <= 10 && timeLeft > 0;

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.title, { color: currentTheme.colors.text }]}>
        {subjectName}
      </Text>

      <View style={[styles.svgContainer, isLast10Sec && styles.pulseAlert]}>
        <Svg width="170" height="205" viewBox="0 0 160 200">
          <Defs>
            <LinearGradient id="sandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={sandColor} stopOpacity="0.95" />
              <Stop offset="100%" stopColor={sandColor} stopOpacity="0.6" />
            </LinearGradient>
            <LinearGradient id="glassGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.25" />
              <Stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.05" />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.15" />
            </LinearGradient>
          </Defs>

          {/* Ambient Floating Particles (#96) */}
          {isRunning && (
            <>
              <Circle cx="15" cy={45 + (timeLeft % 15)} r="2.5" fill={sandColor} opacity="0.5" />
              <Circle cx="145" cy={120 - (timeLeft % 20)} r="2" fill={currentTheme.colors.primary} opacity="0.5" />
              <Circle cx="20" cy={150 - (timeLeft % 12)} r="1.8" fill={sandColor} opacity="0.4" />
            </>
          )}

          {/* Completion Burst (#99) */}
          {isCompleted && (
            <>
              <Circle cx="20" cy="40" r="4" fill={currentTheme.colors.success} />
              <Circle cx="140" cy="45" r="4" fill={currentTheme.colors.warning} />
              <Circle cx="25" cy="155" r="3" fill={currentTheme.colors.primary} />
              <Circle cx="138" cy="150" r="4" fill={currentTheme.colors.accent} />
            </>
          )}

          {/* Wooden Caps */}
          <Rect x="20" y="10" width="120" height="10" rx="4" fill={currentTheme.colors.surfaceLight} stroke={currentTheme.colors.border} strokeWidth="1.5" />
          <Rect x="20" y="180" width="120" height="10" rx="4" fill={currentTheme.colors.surfaceLight} stroke={currentTheme.colors.border} strokeWidth="1.5" />

          {/* Glass Silhouette */}
          <Path
            d="M 30,20 Q 30,85 75,98 L 85,98 Q 130,85 130,20 Z"
            fill="url(#glassGrad)"
            stroke={currentTheme.colors.border}
            strokeWidth="2"
          />
          <Path
            d="M 75,102 Q 30,115 30,180 L 130,180 Q 130,115 85,102 Z"
            fill="url(#glassGrad)"
            stroke={currentTheme.colors.border}
            strokeWidth="2"
          />

          {/* Top Bulb Sand */}
          {topSandHeight > 2 && (
            <Path
              d={`M 40,${topSandY} Q 80,${topSandY + 6} 120,${topSandY} L 85,98 L 75,98 Z`}
              fill="url(#sandGrad)"
            />
          )}

          {/* Falling Sand Stream */}
          {isRunning && topSandHeight > 2 && (
            <Line
              x1="80"
              y1="98"
              x2="80"
              y2={bottomSandY}
              stroke={sandColor}
              strokeWidth="2.5"
              strokeDasharray="4 2"
            />
          )}

          {/* Bottom Bulb Mound */}
          {bottomSandHeight > 1 && (
            <Path
              d={`M 35,180 Q 80,${bottomSandY} 125,180 Z`}
              fill="url(#sandGrad)"
            />
          )}

          <Line x1="38" y1="30" x2="45" y2="70" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.4" strokeLinecap="round" />
          <Line x1="38" y1="135" x2="44" y2="170" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.4" strokeLinecap="round" />
        </Svg>
      </View>

      <Text
        style={[
          styles.timerDigits,
          { color: isLast10Sec ? currentTheme.colors.error : currentTheme.colors.text },
        ]}
      >
        {formatMinutesSeconds(timeLeft)}
      </Text>

      {isCompleted && (
        <View style={[styles.celebrationPill, { backgroundColor: `${currentTheme.colors.success}22` }]}>
          <Ionicons name="sparkles" size={16} color={currentTheme.colors.success} />
          <Text style={[styles.celebrationText, { color: currentTheme.colors.success }]}>
            Session Complete! XP & Coins Awarded
          </Text>
        </View>
      )}

      <View style={styles.controlsRow}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={resetTimer}
          style={[styles.secControl, { backgroundColor: currentTheme.colors.surfaceLight, borderColor: currentTheme.colors.border }]}
        >
          <Ionicons name="refresh" size={20} color={currentTheme.colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={togglePlayPause}
          style={[styles.mainControl, { backgroundColor: sandColor }]}
        >
          <Ionicons
            name={isRunning ? 'pause' : 'play'}
            size={28}
            color="#FFFFFF"
            style={{ marginLeft: isRunning ? 0 : 3 }}
          />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setDurationMinutes(Math.min(120, Math.round(durationSeconds / 60) + 5))}
          style={[styles.secControl, { backgroundColor: currentTheme.colors.surfaceLight, borderColor: currentTheme.colors.border }]}
        >
          <Ionicons name="add" size={20} color={currentTheme.colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  svgContainer: {
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseAlert: {
    transform: [{ scale: 1.05 }],
  },
  timerDigits: {
    fontSize: 48,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    letterSpacing: -1,
    marginTop: 10,
  },
  celebrationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 10,
    gap: 6,
  },
  celebrationText: {
    fontSize: 13,
    fontWeight: '700',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginTop: 20,
  },
  mainControl: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  secControl: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
});
