import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import { create } from 'zustand';
import { useThemeStore } from '../../stores/useThemeStore';
import { SpiderMan3DCanvas } from './SpiderMan3DCanvas';
import { Character3DCanvas } from './Character3DCanvas';

interface SpiderState {
  isPaused: boolean;
  isFalling: boolean;
  togglePause: () => void;
  setFalling: (val: boolean) => void;
}

const useSpiderState = create<SpiderState>((set) => ({
  isPaused: false,
  isFalling: false,
  togglePause: () => set((s) => (s.isFalling ? s : { isPaused: !s.isPaused })),
  setFalling: (val) => set({ isFalling: val, isPaused: false }),
}));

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

  const isPaused = useSpiderState((s) => s.isPaused);
  const [blinkStep, setBlinkStep] = useState(0);

  // Blinking apartment window lights
  useEffect(() => {
    if (liveMotion !== 'spiderman') return;
    const iv = setInterval(() => {
      setBlinkStep((s) => (s + 1) % 4);
    }, 900);
    return () => clearInterval(iv);
  }, [liveMotion]);

  useEffect(() => {
    if (liveMotion === 'static' || isPaused) {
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
  }, [liveMotion, isPaused]);

  if (liveMotion === 'static') return null;

  const orb1X = phaseA.interpolate({ inputRange: [0, 1], outputRange: [-40, 50] });
  const orb1Y = phaseA.interpolate({ inputRange: [0, 1], outputRange: [-25, 40] });
  const orb2X = phaseB.interpolate({ inputRange: [0, 1], outputRange: [45, -45] });
  const orb2Y = phaseB.interpolate({ inputRange: [0, 1], outputRange: [30, -30] });
  const waveShiftX = phaseA.interpolate({ inputRange: [0, 1], outputRange: [-60, 60] });
  const slowRotate = spinVal.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const kenBurnsScale = phaseA.interpolate({ inputRange: [0, 1], outputRange: [1.0, 1.12] });
  const kenBurnsX = phaseB.interpolate({ inputRange: [0, 1], outputRange: [-18, 18] });

  // Spider-Man Web Swing arc + Parallax City Scroll
  const swingX = phaseA.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-180, 0, 180] });
  const swingY = phaseA.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [-35, 10, 28, 10, -35] });
  const swingTilt = phaseA.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['22deg', '0deg', '-22deg'] });
  const cityScrollX = spinVal.interpolate({ inputRange: [0, 1], outputRange: [0, -400] });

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
    <View style={styles.container} pointerEvents="box-none">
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

      {/* 3B. SPIDER-MAN NYC: 3D Extruded Parallax Skyline + Realistic Two-Handed Building-Attached Web Swing */}
      {liveMotion === 'spiderman' && (
        <>
          {/* Corner Spiderwebs */}
          <View style={styles.webCornerTopLeft} pointerEvents="none">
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

          <View style={styles.webCornerTopRight} pointerEvents="none">
            <Svg width="180" height="180" viewBox="0 0 120 120">
              <Line x1="120" y1="0" x2="10" y2="25" stroke="#E2E8F0" strokeWidth="1.2" strokeOpacity="0.28" />
              <Line x1="120" y1="0" x2="32" y2="68" stroke="#E2E8F0" strokeWidth="1.2" strokeOpacity="0.28" />
              <Line x1="120" y1="0" x2="68" y2="95" stroke="#E2E8F0" strokeWidth="1.2" strokeOpacity="0.28" />
              <Path d="M84,9 Q90,26 100,32 Q108,36 114,38" fill="none" stroke="#E2E8F0" strokeWidth="1.1" strokeOpacity="0.28" />
              <Path d="M52,16 Q64,46 82,58 Q96,66 110,72" fill="none" stroke="#E2E8F0" strokeWidth="1.1" strokeOpacity="0.24" />
            </Svg>
          </View>

          {Platform.OS === 'web' ? (
            <SpiderMan3DCanvas />
          ) : (
            <>

          {/* 3D Far Skyline Layer (Atmospheric Depth) */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.skylineFar,
              { width: '200%', flexDirection: 'row', transform: [{ translateX: orb2X }] },
            ]}
          >
            {[0, 1].map((copyIdx) => (
              <Svg key={`far-${copyIdx}`} width="50%" height="100%" viewBox="0 0 400 320" preserveAspectRatio="none">
                <Rect x="20" y="30" width="52" height="290" fill="#0B1222" />
                <Polygon points="72,30 86,38 86,320 72,320" fill="#060A14" />
                <Rect x="115" y="18" width="60" height="302" fill="#0C1426" />
                <Polygon points="175,18 190,26 190,320 175,320" fill="#070B16" />
                <Rect x="235" y="48" width="58" height="272" fill="#0B1222" />
                <Polygon points="293,48 308,56 308,320 293,320" fill="#060A14" />
                <Rect x="340" y="24" width="50" height="296" fill="#0C1426" />
              </Svg>
            ))}
          </Animated.View>

          {/* 3D Near Extruded Apartment Buildings Skyline with Blinking Lights */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.skylineBottom,
              { width: '200%', flexDirection: 'row', transform: [{ translateX: cityScrollX }] },
            ]}
          >
            {[0, 1].map((copyIdx) => (
              <Svg key={copyIdx} width="50%" height="100%" viewBox="0 0 400 320" preserveAspectRatio="none">
                {/* Left Tall 3D Apartment (Front + Shaded 3D Side Wall + Roof) */}
                <Rect x="4" y="16" width="60" height="304" fill="#15203B" stroke="#2D3E6B" strokeWidth="1" />
                <Polygon points="64,16 78,24 78,320 64,320" fill="#0A1020" stroke="#1E2B4D" strokeWidth="1" />
                <Polygon points="4,16 18,8 78,24 64,16" fill="#23335C" />
                <Rect x="12" y="32" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 0 ? 0.9 : 0.25} />
                <Rect x="29" y="32" width="10" height="15" fill="#38BDF8" fillOpacity={blinkStep === 1 ? 0.85 : 0.2} />
                <Rect x="46" y="32" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 2 ? 0.9 : 0.35} />
                <Rect x="12" y="64" width="10" height="15" fill="#E11D48" fillOpacity={blinkStep === 3 ? 0.85 : 0.25} />
                <Rect x="29" y="64" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 0 ? 0.2 : 0.9} />
                <Rect x="46" y="64" width="10" height="15" fill="#38BDF8" fillOpacity={blinkStep === 2 ? 0.85 : 0.2} />
                <Rect x="12" y="98" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 1 ? 0.9 : 0.25} />
                <Rect x="46" y="98" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 3 ? 0.9 : 0.3} />
                <Rect x="12" y="134" width="10" height="15" fill="#38BDF8" fillOpacity={blinkStep === 0 ? 0.8 : 0.2} />
                <Rect x="29" y="134" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 2 ? 0.9 : 0.25} />
                <Rect x="12" y="172" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 3 ? 0.9 : 0.25} />
                <Rect x="46" y="172" width="10" height="15" fill="#E11D48" fillOpacity={blinkStep === 1 ? 0.85 : 0.25} />

                {/* Mid-Left 3D Apartment */}
                <Rect x="84" y="48" width="48" height="272" fill="#10182E" stroke="#263459" strokeWidth="1" />
                <Polygon points="132,48 144,56 144,320 132,320" fill="#080D1A" stroke="#1A2542" strokeWidth="1" />
                <Rect x="92" y="66" width="10" height="15" fill="#38BDF8" fillOpacity={blinkStep === 2 ? 0.9 : 0.2} />
                <Rect x="112" y="66" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 1 ? 0.9 : 0.3} />
                <Rect x="92" y="102" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 0 ? 0.9 : 0.2} />
                <Rect x="112" y="138" width="10" height="15" fill="#E11D48" fillOpacity={blinkStep === 3 ? 0.85 : 0.25} />
                <Rect x="92" y="178" width="10" height="15" fill="#38BDF8" fillOpacity={blinkStep === 1 ? 0.85 : 0.25} />

                {/* Center 3D Apartment */}
                <Rect x="150" y="74" width="102" height="246" fill="#131C36" stroke="#293A66" strokeWidth="1" />
                <Polygon points="252,74 266,84 266,320 252,320" fill="#090E1C" stroke="#1E2B4D" strokeWidth="1" />
                <Rect x="162" y="94" width="14" height="16" fill="#FBBF24" fillOpacity={blinkStep === 1 ? 0.9 : 0.25} />
                <Rect x="194" y="94" width="14" height="16" fill="#E11D48" fillOpacity={blinkStep === 2 ? 0.85 : 0.25} />
                <Rect x="226" y="94" width="14" height="16" fill="#38BDF8" fillOpacity={blinkStep === 0 ? 0.9 : 0.2} />
                <Rect x="162" y="134" width="14" height="16" fill="#38BDF8" fillOpacity={blinkStep === 3 ? 0.85 : 0.2} />
                <Rect x="226" y="134" width="14" height="16" fill="#FBBF24" fillOpacity={blinkStep === 1 ? 0.9 : 0.25} />
                <Rect x="194" y="174" width="14" height="16" fill="#FBBF24" fillOpacity={blinkStep === 0 ? 0.9 : 0.25} />

                {/* Mid-Right 3D Apartment */}
                <Rect x="270" y="38" width="50" height="282" fill="#10182E" stroke="#263459" strokeWidth="1" />
                <Polygon points="320,38 332,46 332,320 320,320" fill="#080D1A" stroke="#1A2542" strokeWidth="1" />
                <Rect x="280" y="58" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 3 ? 0.9 : 0.25} />
                <Rect x="300" y="58" width="10" height="15" fill="#38BDF8" fillOpacity={blinkStep === 0 ? 0.9 : 0.2} />
                <Rect x="280" y="98" width="10" height="15" fill="#E11D48" fillOpacity={blinkStep === 1 ? 0.85 : 0.25} />
                <Rect x="300" y="138" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 2 ? 0.9 : 0.25} />

                {/* Right Tall 3D Apartment + Water Tower */}
                <Rect x="336" y="14" width="58" height="306" fill="#15203B" stroke="#2D3E6B" strokeWidth="1" />
                <Polygon points="394,14 406,22 406,320 394,320" fill="#0A1020" stroke="#1E2B4D" strokeWidth="1" />
                <Rect x="352" y="2" width="24" height="12" fill="#1E293B" stroke="#334155" strokeWidth="1" />
                <Rect x="344" y="34" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 2 ? 0.9 : 0.3} />
                <Rect x="360" y="34" width="10" height="15" fill="#38BDF8" fillOpacity={blinkStep === 3 ? 0.9 : 0.2} />
                <Rect x="376" y="34" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 0 ? 0.9 : 0.25} />
                <Rect x="344" y="70" width="10" height="15" fill="#38BDF8" fillOpacity={blinkStep === 1 ? 0.9 : 0.2} />
                <Rect x="376" y="70" width="10" height="15" fill="#E11D48" fillOpacity={blinkStep === 2 ? 0.85 : 0.25} />
                <Rect x="360" y="106" width="10" height="15" fill="#FBBF24" fillOpacity={blinkStep === 3 ? 0.9 : 0.3} />
              </Svg>
            ))}
          </Animated.View>
            </>
          )}
        </>
      )}

      {/* 3D CANVAS FOR ALL OTHER 9 CHARACTER THEMES ON WEB */}
      {Platform.OS === 'web' &&
        (liveMotion === 'marvel' ||
          liveMotion === 'doraemon' ||
          liveMotion === 'sinchan' ||
          liveMotion === 'oggy' ||
          liveMotion === 'cinderella' ||
          liveMotion === 'barbie' ||
          liveMotion === 'batman' ||
          liveMotion === 'harry_potter' ||
          liveMotion === 'wednesday') && <Character3DCanvas preset={liveMotion} />}

      {/* 4. MARVEL HEROES UNIVERSE (Native Fallback) */}
      {Platform.OS !== 'web' && liveMotion === 'marvel' && (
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
      {Platform.OS !== 'web' && liveMotion === 'doraemon' && (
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
      {Platform.OS !== 'web' && liveMotion === 'sinchan' && (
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
      {Platform.OS !== 'web' && liveMotion === 'oggy' && (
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
      {Platform.OS !== 'web' && liveMotion === 'cinderella' && (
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
      {Platform.OS !== 'web' && liveMotion === 'barbie' && (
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
      {Platform.OS !== 'web' && liveMotion === 'batman' && (
        <>
          <Animated.View style={[styles.motifTopRight, { opacity: 0.34, transform: [{ translateX: orb1X }, { translateY: orb1Y }] }]}>
            <Svg width="240" height="200" viewBox="0 0 140 110">
              {/* Bat Signal Spotlight */}
              <Circle cx="75" cy="48" r="42" fill="#F59E0B" fillOpacity="0.22" stroke="#F59E0B" strokeWidth="2.2" />
              {/* Human Caped Batman Silhouette */}
              <Path d="M75,18 L78,24 L82,18 L82,30 L96,40 L108,68 L84,60 L75,78 L66,60 L42,68 L54,40 L68,30 L68,18 L72,24 Z" fill="#090A0F" stroke="#F59E0B" strokeWidth="1.5" />
              <Polygon points="71,27 74,28 71,29" fill="#FFFFFF" />
              <Polygon points="79,27 76,28 79,29" fill="#FFFFFF" />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.motifBottomLeft, { opacity: 0.24, transform: [{ translateY: orb2Y }] }]}>
            <Svg width="160" height="160" viewBox="0 0 100 100">
              <Line x1="20" y1="10" x2="10" y2="50" stroke="#64748B" strokeWidth="2" />
              <Line x1="50" y1="20" x2="40" y2="65" stroke="#64748B" strokeWidth="2" />
              <Line x1="80" y1="15" x2="70" y2="60" stroke="#64748B" strokeWidth="2" />
            </Svg>
          </Animated.View>
        </>
      )}

      {/* 11. HARRY POTTER WIZARDING */}
      {Platform.OS !== 'web' && liveMotion === 'harry_potter' && (
        <>
          <Animated.View style={[styles.motifTopRight, { opacity: 0.34, transform: [{ translateX: orb1X }, { translateY: orb1Y }] }]}>
            <Svg width="240" height="190" viewBox="0 0 160 110">
              {/* Broomstick + Wizard in Flying Robes */}
              <Line x1="20" y1="78" x2="128" y2="52" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
              <Path d="M20,78 L6,72 L10,86 Z" fill="#D97706" />
              {/* Wizard Body & Cape */}
              <Path d="M68,62 L84,42 L94,54 L80,68 Z" fill="#7F1D1D" stroke="#FBBF24" strokeWidth="1.2" />
              <Circle cx="86" cy="34" r="7" fill="#FDE68A" />
              {/* Golden Snitch Ahead */}
              <Path d="M128,32 Q116,18 110,28" fill="none" stroke="#FDE047" strokeWidth="2" />
              <Path d="M138,32 Q150,18 154,28" fill="none" stroke="#FDE047" strokeWidth="2" />
              <Circle cx="133" cy="34" r="6" fill="#FBBF24" />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.motifBottomLeft, { opacity: 0.26, transform: [{ translateX: orb2X }, { translateY: orb2Y }] }]}>
            <Svg width="170" height="170" viewBox="0 0 100 100">
              <Polygon points="50,18 82,76 18,76" fill="none" stroke="#B91C1C" strokeWidth="3" />
              <Circle cx="50" cy="56" r="16" fill="none" stroke="#FBBF24" strokeWidth="2.5" />
              <Line x1="50" y1="18" x2="50" y2="76" stroke="#FBBF24" strokeWidth="2.5" />
            </Svg>
          </Animated.View>
        </>
      )}

      {/* 12. WEDNESDAY NEVERMORE */}
      {Platform.OS !== 'web' && liveMotion === 'wednesday' && (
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
  skylineFar: {
    position: 'absolute',
    top: 65,
    bottom: 0,
    left: 0,
    right: 0,
    opacity: 0.55,
    zIndex: 0,
  },
  skylineBottom: {
    position: 'absolute',
    top: 85,
    bottom: 0,
    left: 0,
    right: 0,
    opacity: 0.78,
    zIndex: 0,
  },
  spiderSwinger: {
    position: 'absolute',
    bottom: 140,
    alignSelf: 'center',
    opacity: 0.98,
  },
});

export const InteractiveSpiderOverlay: React.FC = () => {
  const liveMotion = useThemeStore((s) => s.liveMotion);
  const isPaused = useSpiderState((s) => s.isPaused);
  const isFalling = useSpiderState((s) => s.isFalling);
  const togglePause = useSpiderState((s) => s.togglePause);
  const setFalling = useSpiderState((s) => s.setFalling);

  const swingPhase = useRef(new Animated.Value(0)).current;
  const fallY = useRef(new Animated.Value(0)).current;
  const respawnRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (respawnRef.current) clearTimeout(respawnRef.current);
    };
  }, []);

  useEffect(() => {
    if (liveMotion !== 'spiderman' || isPaused) {
      swingPhase.stopAnimation();
      return;
    }
    const useNative = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(swingPhase, {
          toValue: 1,
          duration: 4500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
        Animated.timing(swingPhase, {
          toValue: 0,
          duration: 4500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [liveMotion, isPaused]);

  if (liveMotion !== 'spiderman' || Platform.OS === 'web') return null;

  // True pendulum swing around the top tip of the rope (anchored to the building!)
  // True pendulum swing + 3D banking around the top anchor on the building
  const swingAngle = swingPhase.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['38deg', '0deg', '-38deg'],
  });
  const bank3DY = swingPhase.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['-22deg', '0deg', '22deg'],
  });
  const jumpArcY = swingPhase.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [-28, 8, -28],
  });
  const depthScale = swingPhase.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.92, 1.08, 0.92],
  });

  const handleCutRope = () => {
    if (isFalling) return;
    setFalling(true);
    fallY.setValue(0);
    Animated.timing(fallY, {
      toValue: 480,
      duration: 650,
      easing: Easing.in(Easing.quad),
      useNativeDriver: Platform.OS !== 'web',
    }).start();

    if (respawnRef.current) clearTimeout(respawnRef.current);
    respawnRef.current = setTimeout(() => {
      fallY.setValue(0);
      setFalling(false);
    }, 5000);
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      {/* 760px tall container centered at top-of-rope (y=380) so rotate() pivots directly on the building anchor */}
      <Animated.View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          top: -275,
          alignSelf: 'center',
          width: 220,
          height: 760,
          opacity: 0.98,
          transform: [
            { perspective: 900 },
            { translateY: isFalling ? fallY : jumpArcY },
            { rotate: isFalling ? '36deg' : swingAngle },
            { rotateY: isFalling ? '0deg' : bank3DY },
            { scale: isFalling ? 1 : depthScale },
          ],
        }}
      >
        <View style={{ position: 'absolute', top: 380, left: 0, width: 220, height: 380 }} pointerEvents="box-none">
          <Svg width="220" height="380" viewBox="0 0 220 380">
            <Defs>
              <RadialGradient id="spideySuit3D" cx="40%" cy="35%" r="65%">
                <Stop offset="0%" stopColor="#FB7185" />
                <Stop offset="55%" stopColor="#E11D48" />
                <Stop offset="100%" stopColor="#881337" />
              </RadialGradient>
              <LinearGradient id="spideyBlue3D" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#3B82F6" />
                <Stop offset="100%" stopColor="#1E3A8A" />
              </LinearGradient>
            </Defs>

            {/* BOTH HANDS Shooting & Gripping Two Silk Web Lines Anchored to Buildings */}
            {!isFalling && (
              <>
                <Circle cx="76" cy="6" r="5" fill="#F8FAFC" fillOpacity="0.9" />
                <Circle cx="144" cy="6" r="5" fill="#F8FAFC" fillOpacity="0.9" />
                <Line x1="76" y1="6" x2="72" y2="246" stroke="#F8FAFC" strokeWidth="2.3" strokeOpacity="0.9" />
                <Line x1="144" y1="6" x2="148" y2="246" stroke="#F8FAFC" strokeWidth="2.3" strokeOpacity="0.9" />
              </>
            )}

            {/* Left Raised Arm Holding Left Web */}
            <Path d="M98,274 L80,258 L72,246" stroke="url(#spideySuit3D)" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Circle cx="72" cy="246" r="4.5" fill="#E11D48" />

            {/* Right Raised Arm Holding Right Web */}
            <Path d="M122,274 L140,258 L148,246" stroke="url(#spideySuit3D)" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Circle cx="148" cy="246" r="4.5" fill="#E11D48" />

            {/* 3D Volumetric Torso (Red & Blue Suit) */}
            <Path d="M97,270 L123,270 L118,308 L102,308 Z" fill="url(#spideySuit3D)" stroke="#1E3A8A" strokeWidth="1.8" />
            <Path d="M97,274 L103,274 L104,306 L100,306 Z" fill="url(#spideyBlue3D)" />
            <Path d="M117,274 L123,274 L120,306 L116,306 Z" fill="url(#spideyBlue3D)" />
            <Circle cx="110" cy="285" r="3.2" fill="#090E1A" />

            {/* 3D Shaded Masked Head with White Angular Lenses */}
            <Circle cx="110" cy="257" r="12" fill="url(#spideySuit3D)" stroke="#090E1A" strokeWidth="1.4" />
            <Polygon points="102,254 109,256 105,260" fill="#FFFFFF" />
            <Polygon points="118,254 111,256 115,260" fill="#FFFFFF" />

            {/* Bent Jumping Left Leg */}
            <Path d="M104,307 L86,324 L94,344" stroke="url(#spideyBlue3D)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Path d="M90,334 L94,346 L86,348" stroke="url(#spideySuit3D)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />

            {/* Bent Jumping Right Leg */}
            <Path d="M116,307 L134,322 L126,342" stroke="url(#spideyBlue3D)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Path d="M130,332 L126,344 L134,346" stroke="url(#spideySuit3D)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </Svg>

          {/* Left & Right Rope Cut Hitboxes */}
          {!isFalling && (
            <Pressable
              onPress={handleCutRope}
              style={{
                position: 'absolute',
                top: 0,
                left: 58,
                width: 108,
                height: 242,
              }}
            />
          )}

          {/* Spider-Man Body Pause/Resume Hitbox */}
          <Pressable
            onPress={togglePause}
            style={{
              position: 'absolute',
              top: 242,
              left: 60,
              width: 100,
              height: 120,
            }}
          />
        </View>
      </Animated.View>
    </View>
  );
};
