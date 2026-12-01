import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Line, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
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
  const customWallpaper = useThemeStore((s) => s.customWallpaper);
  const { colors, mode } = currentTheme;

  const phaseA = useRef(new Animated.Value(0)).current;
  const phaseB = useRef(new Animated.Value(0)).current;
  const spinVal = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (liveMotion === 'static') {
      phaseA.stopAnimation();
      phaseB.stopAnimation();
      spinVal.stopAnimation();
      return;
    }

    const useNative = Platform.OS !== 'web';

    const animA = Animated.loop(
      Animated.sequence([
        Animated.timing(phaseA, {
          toValue: 1,
          duration: liveMotion === 'spiderman' ? 4500 : 12000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
        Animated.timing(phaseA, {
          toValue: 0,
          duration: liveMotion === 'spiderman' ? 4500 : 12000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
      ])
    );

    const animB = Animated.loop(
      Animated.sequence([
        Animated.timing(phaseB, {
          toValue: 1,
          duration: 16000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
        Animated.timing(phaseB, {
          toValue: 0,
          duration: 16000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
      ])
    );

    const animSpin = Animated.loop(
      Animated.timing(spinVal, {
        toValue: 1,
        duration: 24000,
        easing: Easing.linear,
        useNativeDriver: useNative,
      })
    );

    animA.start();
    animB.start();
    animSpin.start();

    return () => {
      animA.stop();
      animB.stop();
      animSpin.stop();
    };
  }, [liveMotion]);

  if (liveMotion === 'static') return null;

  const orb1X = phaseA.interpolate({ inputRange: [0, 1], outputRange: [-40, 50] });
  const orb1Y = phaseA.interpolate({ inputRange: [0, 1], outputRange: [-25, 40] });
  const orb2X = phaseB.interpolate({ inputRange: [0, 1], outputRange: [45, -45] });
  const orb2Y = phaseB.interpolate({ inputRange: [0, 1], outputRange: [30, -30] });
  const waveShiftX = phaseA.interpolate({ inputRange: [0, 1], outputRange: [-60, 60] });
  const slowRotate = spinVal.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const kenBurnsScale = phaseA.interpolate({ inputRange: [0, 1], outputRange: [1.0, 1.12] });
  const kenBurnsX = phaseB.interpolate({ inputRange: [0, 1], outputRange: [-18, 18] });

  // Spider-Man Web Swing arc from Apartment A (left) to Apartment B (right)
  const swingX = phaseA.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-220, 0, 220] });
  const swingY = phaseA.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [10, 80, 110, 80, 10] });
  const swingTilt = phaseA.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['26deg', '0deg', '-26deg'] });

  const baseOpacity = mode === 'dark' ? 0.24 : 0.18;

  // Custom Live Wallpaper (User Image / GIF / URL)
  if (liveMotion === 'custom_wallpaper' && customWallpaper.uri) {
    const isMoving = customWallpaper.motion !== 'static';
    return (
      <View style={styles.container} pointerEvents="none">
        <Animated.View
          style={[
            styles.fullFill,
            {
              opacity: customWallpaper.opacity,
              transform: isMoving
                ? [
                    { scale: customWallpaper.motion === 'ken_burns' ? kenBurnsScale : 1.06 },
                    { translateX: kenBurnsX },
                  ]
                : [],
            },
          ]}
        >
          {Platform.OS === 'web' ? (
            <img
              src={customWallpaper.uri}
              alt="Custom Live Wallpaper"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          ) : (
            <Image
              source={{ uri: customWallpaper.uri }}
              style={styles.fullFill}
              resizeMode="cover"
            />
          )}
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={styles.container} pointerEvents="none">
      {/* 1. Standard Soft Drift */}
      {liveMotion === 'drift' && (
        <>
          <Animated.View style={[styles.orbLayer, styles.orbTopLeft, { opacity: baseOpacity, transform: [{ translateX: orb1X }, { translateY: orb1Y }] }]}>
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

          <Animated.View style={[styles.orbLayer, styles.orbBottomRight, { opacity: baseOpacity, transform: [{ translateX: orb2X }, { translateY: orb2Y }] }]}>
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

      {/* 2. Flowing Waves */}
      {liveMotion === 'waves' && (
        <Animated.View style={[styles.waveLayer, { opacity: mode === 'dark' ? 0.2 : 0.15, transform: [{ translateX: waveShiftX }] }]}>
          <Svg width="130%" height="100%" viewBox="0 0 1200 600" preserveAspectRatio="none">
            <Path d="M0,180 C300,90 600,270 900,180 C1050,135 1140,150 1200,170 L1200,600 L0,600 Z" fill={colors.primary} fillOpacity="0.24" />
            <Path d="M0,290 C280,370 620,200 920,290 C1080,335 1150,310 1200,280 L1200,600 L0,600 Z" fill={colors.accent} fillOpacity="0.2" />
          </Svg>
        </Animated.View>
      )}

      {/* 3. Constellation */}
      {liveMotion === 'constellation' && (
        <Animated.View style={[styles.fullFill, { opacity: mode === 'dark' ? 0.38 : 0.28, transform: [{ translateX: orb1X }, { translateY: orb2Y }] }]}>
          <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
            <Path d="M12,18 L34,12 L68,22 L88,14 M22,46 L52,42 L81,55 M14,76 L44,82 L74,86 L92,72 M34,12 L52,42 L44,82" stroke={colors.primary} strokeWidth="0.25" strokeOpacity="0.5" fill="none" />
            {CONSTELLATION_NODES.map((n, idx) => (
              <Circle key={idx} cx={n.cx} cy={n.cy} r={n.r} fill={idx % 2 === 0 ? colors.primary : colors.accent} />
            ))}
          </Svg>
        </Animated.View>
      )}

      {/* 3B. SPIDER-MAN NYC: Apartments + Corner Webs + Red Spider Swinging Building-to-Building */}
      {liveMotion === 'spiderman' && (
        <>
          {/* Corner Spiderwebs */}
          <View style={styles.webCornerTopLeft}>
            <Svg width="190" height="190" viewBox="0 0 120 120">
              <Line x1="0" y1="0" x2="110" y2="22" stroke="#E2E8F0" strokeWidth="1.2" strokeOpacity="0.32" />
              <Line x1="0" y1="0" x2="92" y2="62" stroke="#E2E8F0" strokeWidth="1.2" strokeOpacity="0.32" />
              <Line x1="0" y1="0" x2="62" y2="92" stroke="#E2E8F0" strokeWidth="1.2" strokeOpacity="0.32" />
              <Line x1="0" y1="0" x2="22" y2="110" stroke="#E2E8F0" strokeWidth="1.2" strokeOpacity="0.32" />
              <Path d="M35,7 Q30,22 22,28 Q16,33 7,35" fill="none" stroke="#E2E8F0" strokeWidth="1.1" strokeOpacity="0.32" />
              <Path d="M68,14 Q58,42 42,54 Q30,62 14,68" fill="none" stroke="#E2E8F0" strokeWidth="1.1" strokeOpacity="0.28" />
              <Path d="M98,20 Q84,58 60,76 Q44,88 20,98" fill="none" stroke="#E2E8F0" strokeWidth="1.1" strokeOpacity="0.22" />
            </Svg>
          </View>

          <View style={styles.webCornerTopRight}>
            <Svg width="180" height="180" viewBox="0 0 120 120">
              <Line x1="120" y1="0" x2="10" y2="25" stroke="#E2E8F0" strokeWidth="1.2" strokeOpacity="0.28" />
              <Line x1="120" y1="0" x2="32" y2="68" stroke="#E2E8F0" strokeWidth="1.2" strokeOpacity="0.28" />
              <Line x1="120" y1="0" x2="68" y2="95" stroke="#E2E8F0" strokeWidth="1.2" strokeOpacity="0.28" />
              <Path d="M84,9 Q90,26 100,32 Q108,36 114,38" fill="none" stroke="#E2E8F0" strokeWidth="1.1" strokeOpacity="0.28" />
              <Path d="M52,16 Q64,46 82,58 Q96,66 110,72" fill="none" stroke="#E2E8F0" strokeWidth="1.1" strokeOpacity="0.24" />
            </Svg>
          </View>

          {/* Apartment Buildings Skyline at Bottom */}
          <View style={styles.skylineBottom}>
            <Svg width="100%" height="210" viewBox="0 0 400 150" preserveAspectRatio="none">
              {/* Left Tall Apartment */}
              <Rect x="4" y="20" width="68" height="130" fill="#131C33" stroke="#263459" strokeWidth="1" />
              <Rect x="14" y="34" width="10" height="12" fill="#FBBF24" fillOpacity="0.45" />
              <Rect x="32" y="34" width="10" height="12" fill="#38BDF8" fillOpacity="0.3" />
              <Rect x="50" y="34" width="10" height="12" fill="#FBBF24" fillOpacity="0.45" />
              <Rect x="14" y="56" width="10" height="12" fill="#E11D48" fillOpacity="0.35" />
              <Rect x="32" y="56" width="10" height="12" fill="#FBBF24" fillOpacity="0.4" />
              <Rect x="50" y="56" width="10" height="12" fill="#38BDF8" fillOpacity="0.25" />
              <Rect x="14" y="78" width="10" height="12" fill="#FBBF24" fillOpacity="0.35" />
              <Rect x="50" y="78" width="10" height="12" fill="#FBBF24" fillOpacity="0.45" />

              {/* Mid-Left Apartment */}
              <Rect x="78" y="48" width="54" height="102" fill="#0F172A" stroke="#263459" strokeWidth="1" />
              <Rect x="88" y="60" width="10" height="12" fill="#38BDF8" fillOpacity="0.35" />
              <Rect x="108" y="60" width="10" height="12" fill="#FBBF24" fillOpacity="0.45" />
              <Rect x="88" y="84" width="10" height="12" fill="#FBBF24" fillOpacity="0.35" />

              {/* Center Lower Rooftop */}
              <Rect x="140" y="78" width="115" height="72" fill="#11192E" stroke="#263459" strokeWidth="1" />
              <Rect x="155" y="92" width="14" height="12" fill="#FBBF24" fillOpacity="0.35" />
              <Rect x="188" y="92" width="14" height="12" fill="#E11D48" fillOpacity="0.35" />
              <Rect x="222" y="92" width="14" height="12" fill="#38BDF8" fillOpacity="0.3" />

              {/* Mid-Right Apartment */}
              <Rect x="262" y="42" width="58" height="108" fill="#0F172A" stroke="#263459" strokeWidth="1" />
              <Rect x="274" y="56" width="10" height="12" fill="#FBBF24" fillOpacity="0.45" />
              <Rect x="294" y="56" width="10" height="12" fill="#38BDF8" fillOpacity="0.35" />
              <Rect x="274" y="80" width="10" height="12" fill="#E11D48" fillOpacity="0.35" />

              {/* Right Tall Apartment */}
              <Rect x="326" y="16" width="70" height="134" fill="#131C33" stroke="#263459" strokeWidth="1" />
              <Rect x="338" y="32" width="10" height="12" fill="#FBBF24" fillOpacity="0.5" />
              <Rect x="356" y="32" width="10" height="12" fill="#38BDF8" fillOpacity="0.3" />
              <Rect x="374" y="32" width="10" height="12" fill="#FBBF24" fillOpacity="0.4" />
              <Rect x="338" y="56" width="10" height="12" fill="#38BDF8" fillOpacity="0.35" />
              <Rect x="374" y="56" width="10" height="12" fill="#E11D48" fillOpacity="0.4" />
              <Rect x="356" y="80" width="10" height="12" fill="#FBBF24" fillOpacity="0.45" />
            </Svg>
          </View>

          {/* Moving Red Spider Swinging on Silk Web Between Apartments */}
          <Animated.View
            style={[
              styles.spiderSwinger,
              {
                transform: [
                  { translateX: swingX },
                  { translateY: swingY },
                  { rotate: swingTilt },
                ],
              },
            ]}
          >
            <Svg width="90" height="170" viewBox="0 0 90 170">
              {/* Web Silk Thread */}
              <Line x1="45" y1="0" x2="45" y2="108" stroke="#F8FAFC" strokeWidth="1.6" strokeOpacity="0.7" />
              {/* Red & Black Spider Emblem / Body */}
              <Circle cx="45" cy="116" r="9" fill="#E11D48" stroke="#090E1A" strokeWidth="1.5" />
              <Circle cx="45" cy="130" r="12" fill="#E11D48" stroke="#090E1A" strokeWidth="1.5" />
              {/* Spider Eyes */}
              <Polygon points="39,112 43,115 40,117" fill="#FFFFFF" />
              <Polygon points="51,112 47,115 50,117" fill="#FFFFFF" />
              {/* 8 Articulated Spider Legs */}
              <Path d="M36,118 L20,104 L12,116" stroke="#E11D48" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <Path d="M35,123 L16,120 L10,134" stroke="#E11D48" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <Path d="M35,129 L18,136 L14,150" stroke="#E11D48" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <Path d="M37,135 L25,148 L22,162" stroke="#E11D48" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <Path d="M54,118 L70,104 L78,116" stroke="#E11D48" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <Path d="M55,123 L74,120 L80,134" stroke="#E11D48" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <Path d="M55,129 L72,136 L76,150" stroke="#E11D48" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <Path d="M53,135 L65,148 L68,162" stroke="#E11D48" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            </Svg>
          </Animated.View>
        </>
      )}

      {/* 4. MARVEL HEROES UNIVERSE */}
      {liveMotion === 'marvel' && (
        <>
          <Animated.View style={[styles.motifTopRight, { opacity: 0.22, transform: [{ rotate: slowRotate }] }]}>
            <Svg width="240" height="240" viewBox="0 0 120 120">
              {/* Vibranium Shield Rings + Arc Reactor Core */}
              <Circle cx="60" cy="60" r="54" stroke="#E11D48" strokeWidth="6" fill="none" />
              <Circle cx="60" cy="60" r="42" stroke="#F8FAFC" strokeWidth="5" fill="none" />
              <Circle cx="60" cy="60" r="30" stroke="#E11D48" strokeWidth="5" fill="none" />
              <Circle cx="60" cy="60" r="18" fill="#2563EB" fillOpacity="0.5" />
              <Polygon points="60,44 64,55 76,55 66,62 70,73 60,66 50,73 54,62 44,55 56,55" fill="#F8FAFC" />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.motifBottomLeft, { opacity: 0.25, transform: [{ translateX: orb1X }, { translateY: orb1Y }] }]}>
            <Svg width="180" height="180" viewBox="0 0 100 100">
              {/* Arc Reactor & Lightning */}
              <Circle cx="50" cy="50" r="36" stroke="#38BDF8" strokeWidth="3" strokeDasharray="8 4" fill="none" />
              <Circle cx="50" cy="50" r="20" stroke="#F59E0B" strokeWidth="2.5" fill="none" />
              <Polygon points="54,26 40,52 52,52 46,74 62,48 50,48" fill="#F59E0B" />
            </Svg>
          </Animated.View>
        </>
      )}

      {/* 5. DORAEMON POCKET WORLD */}
      {liveMotion === 'doraemon' && (
        <>
          <Animated.View style={[styles.motifTopRight, { opacity: 0.26, transform: [{ translateX: orb1X }, { translateY: orb1Y }] }]}>
            <Svg width="210" height="210" viewBox="0 0 120 120">
              {/* Golden Bell + Bamboo Copter */}
              <Line x1="60" y1="12" x2="60" y2="30" stroke="#F59E0B" strokeWidth="4" />
              <Rect x="30" y="10" width="60" height="6" rx="3" fill="#FACC15" />
              <Circle cx="60" cy="68" r="34" fill="#0EA5E9" fillOpacity="0.35" stroke="#0EA5E9" strokeWidth="3" />
              <Circle cx="60" cy="86" r="14" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
              <Circle cx="60" cy="88" r="3" fill="#78350F" />
              <Line x1="60" y1="91" x2="60" y2="100" stroke="#78350F" strokeWidth="2.5" />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.motifBottomLeft, { opacity: 0.22, transform: [{ translateX: orb2X }, { translateY: orb2Y }] }]}>
            <Svg width="180" height="180" viewBox="0 0 120 120">
              {/* 4D Pocket */}
              <Path d="M24,55 L96,55 C96,95 24,95 24,55 Z" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="3" />
              <Circle cx="40" cy="30" r="6" fill="#FACC15" />
              <Circle cx="82" cy="24" r="4" fill="#0EA5E9" />
            </Svg>
          </Animated.View>
        </>
      )}

      {/* 6. SHINCHAN MISCHIEF */}
      {liveMotion === 'sinchan' && (
        <>
          <Animated.View style={[styles.motifTopRight, { opacity: 0.24, transform: [{ translateX: orb1X }, { translateY: orb1Y }] }]}>
            <Svg width="200" height="200" viewBox="0 0 120 120">
              {/* Action Mask Star + Crayon Shapes */}
              <Polygon points="60,15 72,44 103,44 78,62 87,92 60,74 33,92 42,62 17,44 48,44" fill="#FBBF24" stroke="#EF4444" strokeWidth="3" />
              <Circle cx="26" cy="95" r="10" fill="#EF4444" fillOpacity="0.6" />
              <Rect x="84" y="88" width="18" height="18" rx="4" fill="#3B82F6" fillOpacity="0.6" />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.motifBottomLeft, { opacity: 0.22, transform: [{ translateX: orb2X }, { translateY: orb2Y }] }]}>
            <Svg width="180" height="180" viewBox="0 0 120 120">
              <Path d="M15,60 Q40,20 65,60 T110,60" stroke="#EF4444" strokeWidth="5" fill="none" strokeLinecap="round" />
              <Circle cx="60" cy="88" r="14" fill="#FBBF24" />
            </Svg>
          </Animated.View>
        </>
      )}

      {/* 7. OGGY & COCKROACHES */}
      {liveMotion === 'oggy' && (
        <>
          <Animated.View style={[styles.motifTopRight, { opacity: 0.24, transform: [{ translateX: orb1X }, { translateY: orb1Y }] }]}>
            <Svg width="210" height="210" viewBox="0 0 120 120">
              {/* Playful Cat Ears + Nose + Mischief Zigzag */}
              <Path d="M26,52 L22,20 L48,38 Q60,34 72,38 L98,20 L94,52 Q102,88 60,94 Q18,88 26,52 Z" fill="#2563EB" fillOpacity="0.35" stroke="#38BDF8" strokeWidth="3" />
              <Circle cx="60" cy="64" r="9" fill="#EF4444" />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.motifBottomLeft, { opacity: 0.26, transform: [{ translateX: orb2X }, { translateY: orb2Y }] }]}>
            <Svg width="170" height="170" viewBox="0 0 120 120">
              <Path d="M20,80 L45,40 L65,75 L95,30" stroke="#84CC16" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <Circle cx="95" cy="30" r="7" fill="#EC4899" />
            </Svg>
          </Animated.View>
        </>
      )}

      {/* 8. CINDERELLA ROYAL */}
      {liveMotion === 'cinderella' && (
        <>
          <Animated.View style={[styles.motifTopRight, { opacity: 0.25, transform: [{ rotate: slowRotate }] }]}>
            <Svg width="220" height="220" viewBox="0 0 120 120">
              {/* Royal Carriage Wheel + Sparkles */}
              <Circle cx="60" cy="60" r="42" stroke="#38BDF8" strokeWidth="3" fill="none" />
              <Circle cx="60" cy="60" r="10" stroke="#C084FC" strokeWidth="3" fill="none" />
              <Line x1="60" y1="18" x2="60" y2="102" stroke="#38BDF8" strokeWidth="2" />
              <Line x1="18" y1="60" x2="102" y2="60" stroke="#38BDF8" strokeWidth="2" />
              <Line x1="30" y1="30" x2="90" y2="90" stroke="#C084FC" strokeWidth="2" />
              <Line x1="90" y1="30" x2="30" y2="90" stroke="#C084FC" strokeWidth="2" />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.motifBottomLeft, { opacity: 0.3, transform: [{ translateX: orb2X }, { translateY: orb2Y }] }]}>
            <Svg width="170" height="170" viewBox="0 0 100 100">
              {/* Crown / Tiara + Fairy Dust */}
              <Path d="M20,70 L28,35 L50,55 L72,35 L80,70 Z" fill="#38BDF8" fillOpacity="0.35" stroke="#BAE6FD" strokeWidth="2.5" />
              <Circle cx="50" cy="22" r="4" fill="#FDE047" />
              <Circle cx="24" cy="24" r="2.5" fill="#C084FC" />
              <Circle cx="76" cy="22" r="3" fill="#38BDF8" />
            </Svg>
          </Animated.View>
        </>
      )}

      {/* 9. BARBIE DREAMHOUSE */}
      {liveMotion === 'barbie' && (
        <>
          <Animated.View style={[styles.motifTopRight, { opacity: 0.25, transform: [{ translateX: orb1X }, { translateY: orb1Y }] }]}>
            <Svg width="210" height="210" viewBox="0 0 120 120">
              {/* Glam Sparkle Diamonds & Heart */}
              <Path d="M60,92 C60,92 22,68 22,44 C22,30 33,22 44,22 C52,22 57,27 60,32 C63,27 68,22 76,22 C87,22 98,30 98,44 C98,68 60,92 60,92 Z" fill="#EC4899" fillOpacity="0.3" stroke="#EC4899" strokeWidth="3" />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.motifBottomLeft, { opacity: 0.28, transform: [{ translateX: orb2X }, { translateY: orb2Y }] }]}>
            <Svg width="170" height="170" viewBox="0 0 100 100">
              <Polygon points="50,12 58,42 88,50 58,58 50,88 42,58 12,50 42,42" fill="#F472B6" fillOpacity="0.45" />
              <Circle cx="22" cy="22" r="5" fill="#FBBF24" fillOpacity="0.6" />
            </Svg>
          </Animated.View>
        </>
      )}

      {/* 10. BATMAN GOTHAM */}
      {liveMotion === 'batman' && (
        <>
          <Animated.View style={[styles.motifTopRight, { opacity: 0.24, transform: [{ translateX: orb1X }, { translateY: orb1Y }] }]}>
            <Svg width="230" height="190" viewBox="0 0 140 100">
              {/* Bat Signal Spotlight + Wing Silhouette */}
              <Circle cx="70" cy="50" r="44" fill="#F59E0B" fillOpacity="0.22" stroke="#F59E0B" strokeWidth="2.5" />
              <Path d="M70,34 L75,26 L79,36 Q98,32 112,44 Q96,48 92,62 Q80,54 70,68 Q60,54 48,62 Q44,48 28,44 Q42,32 61,36 L65,26 Z" fill="#090A0F" stroke="#F59E0B" strokeWidth="1.5" />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.motifBottomLeft, { opacity: 0.2, transform: [{ translateY: orb2Y }] }]}>
            <Svg width="160" height="160" viewBox="0 0 100 100">
              <Line x1="20" y1="10" x2="10" y2="50" stroke="#64748B" strokeWidth="2" />
              <Line x1="50" y1="20" x2="40" y2="65" stroke="#64748B" strokeWidth="2" />
              <Line x1="80" y1="15" x2="70" y2="60" stroke="#64748B" strokeWidth="2" />
            </Svg>
          </Animated.View>
        </>
      )}

      {/* 11. HARRY POTTER WIZARDING */}
      {liveMotion === 'harry_potter' && (
        <>
          <Animated.View style={[styles.motifTopRight, { opacity: 0.28, transform: [{ translateX: orb1X }, { translateY: orb1Y }] }]}>
            <Svg width="220" height="180" viewBox="0 0 140 100">
              {/* Golden Snitch with Wings */}
              <Path d="M56,50 Q25,22 14,42 Q34,48 54,54" fill="none" stroke="#FDE047" strokeWidth="2.5" />
              <Path d="M84,50 Q115,22 126,42 Q106,48 86,54" fill="none" stroke="#FDE047" strokeWidth="2.5" />
              <Circle cx="70" cy="52" r="14" fill="#FBBF24" fillOpacity="0.45" stroke="#FDE047" strokeWidth="2.5" />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.motifBottomLeft, { opacity: 0.26, transform: [{ translateX: orb2X }, { translateY: orb2Y }] }]}>
            <Svg width="170" height="170" viewBox="0 0 100 100">
              {/* Deathly Hallows + Lightning Spark */}
              <Polygon points="50,18 82,76 18,76" fill="none" stroke="#B91C1C" strokeWidth="3" />
              <Circle cx="50" cy="56" r="16" fill="none" stroke="#FBBF24" strokeWidth="2.5" />
              <Line x1="50" y1="18" x2="50" y2="76" stroke="#FBBF24" strokeWidth="2.5" />
            </Svg>
          </Animated.View>
        </>
      )}

      {/* 12. WEDNESDAY NEVERMORE */}
      {liveMotion === 'wednesday' && (
        <>
          <Animated.View style={[styles.motifTopRight, { opacity: 0.26, transform: [{ rotate: slowRotate }] }]}>
            <Svg width="220" height="220" viewBox="0 0 120 120">
              {/* Gothic Rose Window / Web */}
              <Circle cx="60" cy="60" r="48" stroke="#8B5CF6" strokeWidth="2" fill="none" />
              <Circle cx="60" cy="60" r="30" stroke="#A1A1AA" strokeWidth="1.5" fill="none" />
              <Circle cx="60" cy="60" r="12" stroke="#8B5CF6" strokeWidth="1.5" fill="none" />
              <Line x1="60" y1="12" x2="60" y2="108" stroke="#A1A1AA" strokeWidth="1.2" />
              <Line x1="12" y1="60" x2="108" y2="60" stroke="#A1A1AA" strokeWidth="1.2" />
              <Line x1="26" y1="26" x2="94" y2="94" stroke="#8B5CF6" strokeWidth="1.2" />
              <Line x1="94" y1="26" x2="26" y2="94" stroke="#8B5CF6" strokeWidth="1.2" />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.motifBottomLeft, { opacity: 0.28, transform: [{ translateX: orb2X }, { translateY: orb2Y }] }]}>
            <Svg width="160" height="160" viewBox="0 0 100 100">
              {/* Crescent Moon + Raven Wing */}
              <Path d="M62,24 A26,26 0 1,0 78,68 A20,20 0 1,1 62,24 Z" fill="#A1A1AA" fillOpacity="0.4" />
              <Circle cx="30" cy="72" r="3" fill="#8B5CF6" />
            </Svg>
          </Animated.View>
        </>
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
  fullFill: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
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
  motifTopRight: {
    position: 'absolute',
    top: -30,
    right: -30,
  },
  motifBottomLeft: {
    position: 'absolute',
    bottom: -20,
    left: -20,
  },
  webCornerTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  webCornerTopRight: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  skylineBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    opacity: 0.92,
  },
  spiderSwinger: {
    position: 'absolute',
    bottom: 120,
    alignSelf: 'center',
    opacity: 0.95,
  },
});
