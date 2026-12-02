import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMusicStore } from '../../stores/useMusicStore';
import { useThemeStore } from '../../stores/useThemeStore';

export const YouTubeAudioPlayer: React.FC = () => {
  const isPlaying = useMusicStore((s) => s.isPlaying);
  const query = useMusicStore((s) => s.query);
  const videoId = useMusicStore((s) => s.videoId);
  const stopSong = useMusicStore((s) => s.stopSong);
  const { colors } = useThemeStore((s) => s.currentTheme);

  if (!isPlaying || !query) return null;

  const embedSrc = videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&enablejsapi=1`
    : `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(query + ' audio song')}&autoplay=1`;

  const externalUrl = videoId
    ? `https://www.youtube.com/watch?v=${videoId}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

  return (
    <View style={[styles.bar, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
      {Platform.OS === 'web' && (
        <View style={styles.hiddenAudioFrame} pointerEvents="none">
          {/* Audio-only hidden iframe (1x1) so only audio plays */}
          {React.createElement('iframe', {
            src: embedSrc,
            width: 1,
            height: 1,
            allow: 'autoplay; encrypted-media',
            title: 'TimeWise YouTube Audio',
            style: { border: 0, opacity: 0, position: 'absolute', pointerEvents: 'none' },
          })}
        </View>
      )}

      <Ionicons name="musical-notes" size={16} color={colors.primary} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.label, { color: colors.textMuted }]}>YOUTUBE AUDIO</Text>
        <Text style={[styles.songTitle, { color: colors.text }]} numberOfLines={1}>
          {query}
        </Text>
      </View>

      <TouchableOpacity
        onPress={() => {
          if (Platform.OS === 'web' && typeof window !== 'undefined') {
            window.open(externalUrl, '_blank', 'noopener,noreferrer');
          } else {
            Linking.openURL(externalUrl);
          }
        }}
        style={[styles.iconBtn, { backgroundColor: colors.surfaceLight }]}
      >
        <Ionicons name="open-outline" size={14} color={colors.textSecondary} />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={stopSong}
        style={[styles.iconBtn, { backgroundColor: `${colors.error}20` }]}
      >
        <Ionicons name="stop" size={14} color={colors.error} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    bottom: 74,
    left: 16,
    zIndex: 45,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: 280,
    minWidth: 210,
  },
  hiddenAudioFrame: {
    width: 1,
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    opacity: 0,
  },
  label: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  songTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  iconBtn: {
    width: 26,
    height: 26,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
