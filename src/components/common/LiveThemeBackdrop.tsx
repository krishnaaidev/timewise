import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { useThemeStore } from '../../stores/useThemeStore';

const CONSTELLATION_NODES = [
  { cx: 12, cy: 18, r: 1.4 },
  { cx: 34, cy: 12, r: 1.0 },
  { cx: 68, cy: 22, r: 1.6 },
  { cx: 88, cy: 14, r: 1.1 },
  { cx: 22, cy: 46, r: 1.3 },
  { cx: 52, cy: 42, r: 1.8 },
  { cx: 81, cy: 55, r: 1.2 },
  { cx: 14, cy: 76, r: 1.5 },
  { cx: 44, cy: 82, r: 1.1 },
  { cx: 74, cy: 86, r: 1.6 },
  { cx: 92, cy: 72, r: 1.0 },
];

export const LiveThemeBackdrop: React.FC = () => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const liveMotion = useThemeStore((s) => s.liveMotion);
  const { colors, mode } = currentTheme;

  const phaseA = useRef(new Animated.Value(0)).current;
  const phaseB = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (liveMotion === 'static') {
      phaseA.stopAnimation();
      phaseB.stopAnimation();
      return;
    }

    const useNative = Platform.OS !== 'web';

    const animA = Animated.loop(
      Animated.sequence([
        Animated.timing(phaseA, {
          toValue: 1,
          duration: 14000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
        Animated.timing(phaseA, {
          toValue: 0,
          duration: 14000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
      ])
    );

    const animB = Animated.loop(
      Animated.sequence([
        Animated.timing(phaseB, {
          toValue: 1,
          duration: 19000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
        Animated.timing(phaseB, {
          toValue: 0,
          duration: 19000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
      ])
    );

    animA.start();
    animB.start();

    return () => {
      animA.stop();
      animB.stop();
    };
  }, [liveMotion]);

  if (liveMotion === 'static') return null;

  const orb1TranslateX = phaseA.interpolate({
    inputRange: [0, 1],
    outputRange: [-45, 55],
  });
  const orb1TranslateY = phaseA.interpolate({
    inputRange: [0, 1],
    outputRange: [-25, 45],
  });
  const orb2TranslateX = phaseB.interpolate({
    inputRange: [0, 1],
    outputRange: [50, -50],
  });
  const orb2TranslateY = phaseB.interpolate({
    inputRange: [0, 1],
    outputRange: [35, -35],
  });

  const waveShiftX = phaseA.interpolate({
    inputRange: [0, 1],
    outputRange: [-60, 60],
  });

  const baseOpacity = mode === 'dark' ? 0.22 : 0.16;

  return (
    <View style={styles.container} pointerEvents="none">
      {liveMotion === 'drift' && (
        <>
          <Animated.View
            style={[
              styles.orbLayer,
              styles.orbTopLeft,
              {
                opacity: baseOpacity,
                transform: [{ translateX: orb1TranslateX }, { translateY: orb1TranslateY }],
              },
            ]}
          >
            <Svg width="420" height="420" viewBox="0 0 200 200">
              <Defs>
                <RadialGradient id="orbGradA" cx="50%" cy="50%" r="50%">
                  <Stop offset="0%" stopColor={colors.primary} stopOpacity="0.9" />
                  <Stop offset="100%" stopColor={colors.primary} stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Circle cx="100" cy="100" r="100" fill="url(#orbGradA)" />
            </Svg>
          </Animated.View>

          <Animated.View
            style={[
              styles.orbLayer,
              styles.orbBottomRight,
              {
                opacity: baseOpacity,
                transform: [{ translateX: orb2TranslateX }, { translateY: orb2TranslateY }],
              },
            ]}
          >
            <Svg width="460" height="460" viewBox="0 0 200 200">
              <Defs>
                <RadialGradient id="orbGradB" cx="50%" cy="50%" r="50%">
                  <Stop offset="0%" stopColor={colors.accent} stopOpacity="0.85" />
                  <Stop offset="100%" stopColor={colors.accent} stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Circle cx="100" cy="100" r="100" fill="url(#orbGradB)" />
            </Svg>
          </Animated.View>
        </>
      )}

      {liveMotion === 'waves' && (
        <Animated.View
          style={[
            styles.waveLayer,
            {
              opacity: mode === 'dark' ? 0.18 : 0.14,
              transform: [{ translateX: waveShiftX }],
            },
          ]}
        >
          <Svg width="130%" height="100%" viewBox="0 0 1200 600" preserveAspectRatio="none">
            <Path
              d="M0,180 C300,90 600,270 900,180 C1050,135 1140,150 1200,170 L1200,600 L0,600 Z"
              fill={colors.primary}
              fillOpacity="0.22"
            />
            <Path
              d="M0,290 C280,370 620,200 920,290 C1080,335 1150,310 1200,280 L1200,600 L0,600 Z"
              fill={colors.accent}
              fillOpacity="0.18"
            />
            <Path
              d="M0,410 C320,340 640,480 960,400 C1090,368 1160,390 1200,410"
              fill="none"
              stroke={colors.primary}
              strokeWidth="2"
              strokeOpacity="0.4"
            />
          </Svg>
        </Animated.View>
      )}

      {liveMotion === 'constellation' && (
        <Animated.View
          style={[
            styles.constellationLayer,
            {
              opacity: mode === 'dark' ? 0.35 : 0.25,
              transform: [{ translateX: orb1TranslateX }, { translateY: orb2TranslateY }],
            },
          ]}
        >
          <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
            <Path
              d="M12,18 L34,12 L68,22 L88,14 M22,46 L52,42 L81,55 M14,76 L44,82 L74,86 L92,72 M34,12 L52,42 L44,82"
              stroke={colors.primary}
              strokeWidth="0.22"
              strokeOpacity="0.45"
              fill="none"
            />
            {CONSTELLATION_NODES.map((n, idx) => (
              <Circle
                key={idx}
                cx={n.cx}
                cy={n.cy}
                r={n.r}
                fill={idx % 2 === 0 ? colors.primary : colors.accent}
              />
            ))}
          </Svg>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    zIndex: 0,
  },
  orbLayer: {
    position: 'absolute',
  },
  orbTopLeft: {
    top: -120,
    left: -100,
  },
  orbBottomRight: {
    bottom: -140,
    right: -120,
  },
  waveLayer: {
    ...StyleSheet.absoluteFillObject,
    left: -60,
    right: -60,
  },
  constellationLayer: {
    ...StyleSheet.absoluteFillObject,
  },
});
