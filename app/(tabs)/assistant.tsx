import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useThemeStore } from '../../src/stores/useThemeStore';
import { useTimetableStore } from '../../src/stores/useTimetableStore';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { useMusicStore } from '../../src/stores/useMusicStore';
import {
  getPersonalizedSuggestions,
  parseNaturalLanguageCommand,
  ProposedScheduleChange,
  speakText,
  VOICE_LANGUAGES,
  VoicePersonality,
} from '../../src/services/aiAssistant';
import { getTodayDateString } from '../../src/utils/time';
import { soundService } from '../../src/services/soundService';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  emotion?: string;
  proposedChange?: ProposedScheduleChange;
  confirmed?: boolean;
}

export default function AssistantScreen() {
  const params = useLocalSearchParams<{ voicePrompt?: string }>();
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const applyCharacterLiveTheme = useThemeStore((s) => s.applyCharacterLiveTheme);
  const user = useAuthStore((s) => s.user);
  const subjects = useTimetableStore((s) => s.subjects);
  const getScheduleForDate = useTimetableStore((s) => s.getScheduleForDate);
  const createException = useTimetableStore((s) => s.createException);
  const playSong = useMusicStore((s) => s.playSong);
  const stopSong = useMusicStore((s) => s.stopSong);

  const [input, setInput] = useState('');
  const [personality, setPersonality] = useState<VoicePersonality>('supportive');
  const [voiceLang, setVoiceLang] = useState<string>(user?.voiceLang || 'en-IN');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: 'Hi! I am your TimeWise AI Buddy. Talk to me in English, Hinglish, or your preferred language — or say "Play Kesariya" to listen to any song!',
      emotion: 'happy',
    },
  ]);

  const sendMessage = (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
    };

    const aiRes = parseNaturalLanguageCommand(
      query,
      getTodayDateString(),
      getScheduleForDate,
      subjects
    );

    if (aiRes.themeSuggestion) {
      applyCharacterLiveTheme(aiRes.themeSuggestion as any);
    }

    if (aiRes.playSongQuery) {
      if (aiRes.playSongQuery === '__STOP__') {
        stopSong();
      } else {
        soundService.stopAmbient();
        playSong(aiRes.playSongQuery);
      }
    }

    const aiMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'ai',
      text: aiRes.text,
      emotion: aiRes.emotion,
      proposedChange: aiRes.proposedChange,
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    if (!textOverride) setInput('');
    soundService.triggerHaptic('light');

    if (voiceEnabled) {
      speakText(aiRes.text, personality, voiceLang);
    }
  };

  useEffect(() => {
    if (params.voicePrompt && typeof params.voicePrompt === 'string') {
      sendMessage(params.voicePrompt);
    }
  }, [params.voicePrompt]);

  const handleConfirmChange = (msgId: string, change: ProposedScheduleChange) => {
    createException({
      date: change.date,
      recurringSlotId: change.recurringSlotId,
      overrideType: change.overrideType,
      newStartTime: change.newStartTime,
      newEndTime: change.newEndTime,
      newSubjectId: change.newSubjectId,
      reason: change.reason,
    });

    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, confirmed: true } : m))
    );
    soundService.playEffect('complete');
    soundService.triggerHaptic('success');
  };

  const handleVoiceMic = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const SpeechRec =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        const rec = new SpeechRec();
        rec.lang = voiceLang;
        setIsListening(true);
        rec.onresult = (e: any) => {
          const transcript = e.results?.[0]?.[0]?.transcript || '';
          setIsListening(false);
          if (transcript) sendMessage(transcript);
        };
        rec.onerror = () => setIsListening(false);
        rec.onend = () => setIsListening(false);
        rec.start();
        return;
      }
    }
    // Graceful fallback simulation for environments without mic permission
    sendMessage('Kal viva 2 ghante delay hai');
  };

  const todaySchedule = getScheduleForDate(getTodayDateString());
  const quickPrompts = getPersonalizedSuggestions(
    user?.workspaceMode || 'college',
    subjects,
    todaySchedule.slots
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: 'transparent' }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: currentTheme.colors.border }]}>
        <View style={styles.headerLeft}>
          <View style={[styles.mascotBadge, { backgroundColor: currentTheme.colors.primary }]}>
            <Ionicons name="sparkles" size={18} color="#FFFFFF" />
          </View>
          <View>
            <Text style={[styles.title, { color: currentTheme.colors.text }]}>
              AI & Voice Assistant
            </Text>
            <Text style={[styles.subtitle, { color: currentTheme.colors.textSecondary }]}>
              Hinglish + English • Safe Diff Previews
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setVoiceEnabled(!voiceEnabled)}
          style={[
            styles.voiceToggle,
            {
              backgroundColor: voiceEnabled
                ? `${currentTheme.colors.primary}22`
                : currentTheme.colors.surfaceLight,
              borderColor: currentTheme.colors.border,
            },
          ]}
        >
          <Ionicons
            name={voiceEnabled ? 'volume-high' : 'volume-mute'}
            size={18}
            color={voiceEnabled ? currentTheme.colors.primary : currentTheme.colors.textMuted}
          />
        </TouchableOpacity>
      </View>

      {/* Voice Personality & Multi-Language Selector */}
      <View style={[styles.personalityBar, { backgroundColor: currentTheme.colors.surface, borderBottomColor: currentTheme.colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', gap: 6 }}>
          <Text style={[styles.persLabel, { color: currentTheme.colors.textSecondary }]}>VOICE:</Text>
          {(['supportive', 'energetic', 'calm'] as VoicePersonality[]).map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPersonality(p)}
              style={[
                styles.persChip,
                {
                  backgroundColor:
                    personality === p ? currentTheme.colors.primary : currentTheme.colors.surfaceLight,
                },
              ]}
            >
              <Text
                style={[
                  styles.persText,
                  { color: personality === p ? '#FFFFFF' : currentTheme.colors.text },
                ]}
              >
                {p.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
          <Text style={[styles.persLabel, { color: currentTheme.colors.textSecondary, marginLeft: 8 }]}>LANG:</Text>
          {VOICE_LANGUAGES.map((vl) => (
            <TouchableOpacity
              key={vl.code}
              onPress={() => setVoiceLang(vl.code)}
              style={[
                styles.persChip,
                {
                  backgroundColor:
                    voiceLang === vl.code ? currentTheme.colors.primary : currentTheme.colors.surfaceLight,
                },
              ]}
            >
              <Text
                style={[
                  styles.persText,
                  { color: voiceLang === vl.code ? '#FFFFFF' : currentTheme.colors.text },
                ]}
              >
                {vl.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Chat Messages */}
      <ScrollView contentContainerStyle={styles.chatScroll} showsVerticalScrollIndicator={false}>
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <View
              key={msg.id}
              style={[
                styles.msgBubble,
                isUser ? styles.userBubble : styles.aiBubble,
                {
                  backgroundColor: isUser
                    ? currentTheme.colors.primary
                    : currentTheme.colors.surface,
                  borderColor: currentTheme.colors.border,
                },
              ]}
            >
              <Text style={[styles.msgText, { color: isUser ? '#FFFFFF' : currentTheme.colors.text }]}>
                {msg.text}
              </Text>

              {/* Change Preview & Confirmation Card (#27) */}
              {msg.proposedChange && (
                <View
                  style={[
                    styles.diffCard,
                    {
                      backgroundColor: currentTheme.colors.card,
                      borderColor: msg.confirmed
                        ? currentTheme.colors.success
                        : currentTheme.colors.warning,
                    },
                  ]}
                >
                  <Text style={[styles.diffTitle, { color: currentTheme.colors.text }]}>
                    {msg.proposedChange.description}
                  </Text>
                  <Text style={[styles.diffMeta, { color: currentTheme.colors.textSecondary }]}>
                    Date: {msg.proposedChange.date} (One-Time Only)
                  </Text>
                  {msg.proposedChange.oldTimeLabel && (
                    <Text style={[styles.diffOld, { color: currentTheme.colors.error }]}>
                      Before: {msg.proposedChange.oldTimeLabel}
                    </Text>
                  )}
                  {msg.proposedChange.newStartTime && (
                    <Text style={[styles.diffNew, { color: currentTheme.colors.success }]}>
                      After: {msg.proposedChange.newStartTime} – {msg.proposedChange.newEndTime}
                    </Text>
                  )}

                  {msg.confirmed ? (
                    <View style={styles.confirmedRow}>
                      <Ionicons name="checkmark-circle" size={16} color={currentTheme.colors.success} />
                      <Text style={[styles.confirmedText, { color: currentTheme.colors.success }]}>
                        Applied to {msg.proposedChange.date}
                      </Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={() => handleConfirmChange(msg.id, msg.proposedChange!)}
                      style={[styles.confirmBtn, { backgroundColor: currentTheme.colors.primary }]}
                    >
                      <Text style={styles.confirmBtnText}>Confirm & Apply Exception</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Quick Prompts */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.promptsBar} contentContainerStyle={styles.promptsContent}>
        {quickPrompts.map((qp) => (
          <TouchableOpacity
            key={qp}
            onPress={() => sendMessage(qp)}
            style={[styles.promptChip, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}
          >
            <Text style={[styles.promptText, { color: currentTheme.colors.primary }]}>{qp}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Input Bar */}
      <View style={[styles.inputBar, { backgroundColor: currentTheme.colors.surface, borderTopColor: currentTheme.colors.border }]}>
        <TouchableOpacity
          onPress={handleVoiceMic}
          style={[
            styles.micBtn,
            {
              backgroundColor: isListening
                ? currentTheme.colors.error
                : currentTheme.colors.surfaceLight,
            },
          ]}
        >
          <Ionicons
            name={isListening ? 'radio' : 'mic'}
            size={20}
            color={isListening ? '#FFFFFF' : currentTheme.colors.primary}
          />
        </TouchableOpacity>

        <TextInput
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => sendMessage()}
          placeholder="Type in English or Hinglish..."
          placeholderTextColor={currentTheme.colors.textMuted}
          style={[styles.textInput, { color: currentTheme.colors.text, backgroundColor: currentTheme.colors.surfaceLight }]}
        />

        <TouchableOpacity
          onPress={() => sendMessage()}
          style={[styles.sendBtn, { backgroundColor: currentTheme.colors.primary }]}
        >
          <Ionicons name="send" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: 1 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mascotBadge: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 17, fontWeight: '800' },
  subtitle: { fontSize: 11 },
  voiceToggle: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  personalityBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: 1, gap: 8 },
  persLabel: { fontSize: 10, fontWeight: '800' },
  persChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  persText: { fontSize: 10, fontWeight: '700' },
  chatScroll: { padding: 14, gap: 12 },
  msgBubble: { maxWidth: '88%', padding: 12, borderRadius: 14, borderWidth: 1 },
  userBubble: { alignSelf: 'flex-end', borderWidth: 0 },
  aiBubble: { alignSelf: 'flex-start' },
  msgText: { fontSize: 14, lineHeight: 20 },
  diffCard: { marginTop: 10, padding: 12, borderRadius: 10, borderWidth: 1.5, gap: 4 },
  diffTitle: { fontSize: 14, fontWeight: '800' },
  diffMeta: { fontSize: 11 },
  diffOld: { fontSize: 12, textDecorationLine: 'line-through', marginTop: 4 },
  diffNew: { fontSize: 13, fontWeight: '700' },
  confirmBtn: { marginTop: 8, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  confirmBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  confirmedRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  confirmedText: { fontSize: 12, fontWeight: '700' },
  promptsBar: { maxHeight: 46 },
  promptsContent: { paddingHorizontal: 12, alignItems: 'center', gap: 8 },
  promptChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
  promptText: { fontSize: 12, fontWeight: '600' },
  inputBar: { flexDirection: 'row', alignItems: 'center', padding: 10, borderTopWidth: 1, gap: 8 },
  micBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  textInput: { flex: 1, height: 40, borderRadius: 20, paddingHorizontal: 14, fontSize: 14 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
});
