import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/stores/useThemeStore';
import { useGamificationStore } from '../../src/stores/useGamificationStore';
import { soundService } from '../../src/services/soundService';

export default function InsightsScreen() {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const profile = useGamificationStore((s) => s.profile);
  const challenges = useGamificationStore((s) => s.challenges);
  const leaderboard = useGamificationStore((s) => s.leaderboard);
  const shopItems = useGamificationStore((s) => s.shopItems);
  const studyBuddies = useGamificationStore((s) => s.studyBuddies);
  const openLootBox = useGamificationStore((s) => s.openLootBox);
  const purchaseShopItem = useGamificationStore((s) => s.purchaseShopItem);

  const [lootPopup, setLootPopup] = useState<string | null>(null);
  const [wrappedVisible, setWrappedVisible] = useState(false);

  const handleOpenLootBox = () => {
    const res = openLootBox();
    if (res) {
      soundService.playEffect('xp');
      soundService.triggerHaptic('success');
      setLootPopup(res.rewardText);
    }
  };

  const studyRatio = Math.round(
    (profile.totalFocusMinutes /
      Math.max(1, profile.totalFocusMinutes + profile.screenTimeMinutes)) *
      100
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: 'transparent' }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: currentTheme.colors.text }]}>
              Insights & Gamification
            </Text>
            <Text style={[styles.subtitle, { color: currentTheme.colors.textSecondary }]}>
              Analytics, Challenges, Leaderboard, Shop & Buddies
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setWrappedVisible(true)}
            style={[styles.wrappedBtn, { backgroundColor: currentTheme.colors.primary }]}
          >
            <Ionicons name="gift-outline" size={16} color="#FFFFFF" />
            <Text style={styles.wrappedBtnText}>Wrapped</Text>
          </TouchableOpacity>
        </View>

        {/* XP, Level, Coins & Loot Box (#87, #93, #122) */}
        <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.avatarBig}>{profile.selectedAvatar}</Text>
              <Text style={[styles.statVal, { color: currentTheme.colors.primary }]}>Lv {profile.level}</Text>
              <Text style={[styles.statLbl, { color: currentTheme.colors.textSecondary }]}>{profile.xp} XP</Text>
            </View>
            <View style={styles.statBox}>
              <Ionicons name="flame" size={26} color={currentTheme.colors.warning} />
              <Text style={[styles.statVal, { color: currentTheme.colors.text }]}>{profile.currentStreak}d</Text>
              <Text style={[styles.statLbl, { color: currentTheme.colors.textSecondary }]}>Streak</Text>
            </View>
            <View style={styles.statBox}>
              <Ionicons name="logo-bitcoin" size={26} color={currentTheme.colors.sand} />
              <Text style={[styles.statVal, { color: currentTheme.colors.text }]}>{profile.coins}</Text>
              <Text style={[styles.statLbl, { color: currentTheme.colors.textSecondary }]}>Coins</Text>
            </View>
          </View>

          {profile.lootBoxesAvailable > 0 && (
            <TouchableOpacity
              onPress={handleOpenLootBox}
              style={[styles.lootBtn, { backgroundColor: `${currentTheme.colors.warning}22`, borderColor: currentTheme.colors.warning }]}
            >
              <Ionicons name="cube" size={18} color={currentTheme.colors.warning} />
              <Text style={[styles.lootText, { color: currentTheme.colors.warning }]}>
                Open Mystery Loot Box ({profile.lootBoxesAvailable} available)
              </Text>
            </TouchableOpacity>
          )}
          {Boolean(lootPopup) && (
            <Text style={[styles.lootReward, { color: currentTheme.colors.success }]}>{lootPopup}</Text>
          )}
        </View>

        {/* Screen Time vs Study Time (#39) */}
        <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}>
          <Text style={[styles.cardTitle, { color: currentTheme.colors.text }]}>
            Digital Wellbeing: Study vs Screen Time (#39)
          </Text>
          <View style={styles.wellbeingRow}>
            <Text style={[styles.wbText, { color: currentTheme.colors.success }]}>
              Study: {profile.totalFocusMinutes}m ({studyRatio}%)
            </Text>
            <Text style={[styles.wbText, { color: currentTheme.colors.error }]}>
              Distraction: {profile.screenTimeMinutes}m ({100 - studyRatio}%)
            </Text>
          </View>
          <View style={[styles.barTrack, { backgroundColor: `${currentTheme.colors.error}44` }]}>
            <View style={[styles.barFill, { width: `${studyRatio}%`, backgroundColor: currentTheme.colors.success }]} />
          </View>
        </View>

        {/* Daily Challenges (#90) */}
        <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>Daily Challenges (#90)</Text>
        {challenges.map((ch) => (
          <View
            key={ch.id}
            style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}
          >
            <View style={styles.chRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.chTitle, { color: currentTheme.colors.text }]}>{ch.title}</Text>
                <Text style={[styles.chDesc, { color: currentTheme.colors.textSecondary }]}>{ch.description}</Text>
              </View>
              <Text style={[styles.chReward, { color: currentTheme.colors.primary }]}>+{ch.xpReward} XP</Text>
            </View>
            <View style={[styles.barTrack, { backgroundColor: currentTheme.colors.surfaceLight, marginTop: 8 }]}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.round((ch.progress / ch.target) * 100)}%`,
                    backgroundColor: ch.completed ? currentTheme.colors.success : currentTheme.colors.primary,
                  },
                ]}
              />
            </View>
          </View>
        ))}

        {/* Study Buddies (#115) */}
        <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>Study Buddies Live (#115)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.buddiesRow}>
          {studyBuddies.map((b) => (
            <View
              key={b.id}
              style={[styles.buddyCard, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}
            >
              <Text style={styles.buddyAvatar}>{b.avatar}</Text>
              <Text style={[styles.buddyName, { color: currentTheme.colors.text }]} numberOfLines={1}>{b.name}</Text>
              <Text style={[styles.buddyStatus, { color: b.status === 'focusing' ? currentTheme.colors.success : currentTheme.colors.textSecondary }]}>
                {b.status === 'focusing' ? `Focusing: ${b.currentSubject}` : b.status.toUpperCase()}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* Friends Leaderboard (#91) */}
        <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>Weekly Leaderboard (#91)</Text>
        <View style={[styles.card, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}>
          {leaderboard.map((entry, idx) => (
            <View
              key={entry.id}
              style={[
                styles.lbRow,
                entry.isCurrentUser && { backgroundColor: `${currentTheme.colors.primary}18`, borderRadius: 8 },
              ]}
            >
              <Text style={[styles.lbRank, { color: currentTheme.colors.textSecondary }]}>#{idx + 1}</Text>
              <Text style={styles.lbAvatar}>{entry.avatar}</Text>
              <Text style={[styles.lbName, { color: currentTheme.colors.text }]}>{entry.name}</Text>
              <Text style={[styles.lbXp, { color: currentTheme.colors.primary }]}>{entry.xp} XP</Text>
            </View>
          ))}
        </View>

        {/* Coins & Shop (#122) */}
        <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>Coins & Reward Shop (#122)</Text>
        <View style={styles.shopGrid}>
          {shopItems.map((item) => (
            <View
              key={item.id}
              style={[styles.shopTile, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}
            >
              <Text style={styles.shopIcon}>{item.icon}</Text>
              <Text style={[styles.shopName, { color: currentTheme.colors.text }]} numberOfLines={1}>{item.name}</Text>
              <Text style={[styles.shopDesc, { color: currentTheme.colors.textSecondary }]} numberOfLines={2}>{item.description}</Text>
              <TouchableOpacity
                disabled={item.owned || profile.coins < item.cost}
                onPress={() => {
                  const ok = purchaseShopItem(item.id);
                  if (ok) soundService.playEffect('xp');
                }}
                style={[
                  styles.buyBtn,
                  {
                    backgroundColor: item.owned
                      ? currentTheme.colors.success
                      : profile.coins >= item.cost
                      ? currentTheme.colors.primary
                      : currentTheme.colors.surfaceLight,
                  },
                ]}
              >
                <Text style={styles.buyText}>
                  {item.owned ? 'Owned' : `${item.cost} Coins`}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Monthly Wrapped Modal (#113) */}
      <Modal visible={wrappedVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.wrappedCard, { backgroundColor: currentTheme.colors.card, borderColor: currentTheme.colors.primary }]}>
            <Text style={[styles.wrappedTag, { color: currentTheme.colors.primary }]}>TIMEWISE WRAPPED ✨</Text>
            <Text style={[styles.wrappedHeading, { color: currentTheme.colors.text }]}>Your Study Recap</Text>
            <Text style={[styles.wrappedStat, { color: currentTheme.colors.text }]}>
              ⏱️ {profile.totalFocusMinutes} Total Focus Minutes
            </Text>
            <Text style={[styles.wrappedStat, { color: currentTheme.colors.text }]}>
              🔥 {profile.longestStreak}-Day Best Streak
            </Text>
            <Text style={[styles.wrappedStat, { color: currentTheme.colors.text }]}>
              🏆 {profile.badges.length} Badges Unlocked
            </Text>
            <TouchableOpacity
              onPress={() => setWrappedVisible(false)}
              style={[styles.closeWrapped, { backgroundColor: currentTheme.colors.primary }]}
            >
              <Text style={styles.buyText}>Awesome!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40, gap: 12, width: '100%', maxWidth: 920, alignSelf: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 12, marginTop: 2 },
  wrappedBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  wrappedBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  card: { borderRadius: 14, borderWidth: 1, padding: 14 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  statBox: { alignItems: 'center', gap: 4 },
  avatarBig: { fontSize: 26 },
  statVal: { fontSize: 18, fontWeight: '900' },
  statLbl: { fontSize: 11, fontWeight: '600' },
  lootBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12, paddingVertical: 10, borderRadius: 10, borderWidth: 1 },
  lootText: { fontSize: 13, fontWeight: '700' },
  lootReward: { marginTop: 8, textAlign: 'center', fontSize: 12, fontWeight: '700' },
  cardTitle: { fontSize: 14, fontWeight: '800', marginBottom: 8 },
  wellbeingRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  wbText: { fontSize: 12, fontWeight: '700' },
  barTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginTop: 6 },
  chRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chTitle: { fontSize: 14, fontWeight: '700' },
  chDesc: { fontSize: 12, marginTop: 2 },
  chReward: { fontSize: 12, fontWeight: '800' },
  buddiesRow: { flexDirection: 'row' },
  buddyCard: { width: 125, borderRadius: 12, borderWidth: 1, padding: 12, alignItems: 'center', marginRight: 10, gap: 4 },
  buddyAvatar: { fontSize: 24 },
  buddyName: { fontSize: 13, fontWeight: '700' },
  buddyStatus: { fontSize: 10, fontWeight: '700' },
  lbRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 8, gap: 10 },
  lbRank: { width: 24, fontSize: 13, fontWeight: '800' },
  lbAvatar: { fontSize: 18 },
  lbName: { flex: 1, fontSize: 13, fontWeight: '700' },
  lbXp: { fontSize: 13, fontWeight: '800' },
  shopGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  shopTile: { width: '48%', borderRadius: 12, borderWidth: 1, padding: 12, alignItems: 'center', gap: 4 },
  shopIcon: { fontSize: 28 },
  shopName: { fontSize: 13, fontWeight: '800' },
  shopDesc: { fontSize: 11, textAlign: 'center', marginBottom: 6 },
  buyBtn: { width: '100%', paddingVertical: 7, borderRadius: 8, alignItems: 'center' },
  buyText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: 24 },
  wrappedCard: { borderRadius: 20, borderWidth: 2, padding: 24, alignItems: 'center', gap: 12 },
  wrappedTag: { fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  wrappedHeading: { fontSize: 22, fontWeight: '900' },
  wrappedStat: { fontSize: 15, fontWeight: '700' },
  closeWrapped: { marginTop: 10, paddingHorizontal: 28, paddingVertical: 10, borderRadius: 12 },
});
