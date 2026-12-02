import { addDays, format } from 'date-fns';
import {
  EffectiveSlot,
  OverrideType,
  Subject,
} from '../types/timetable';
import {
  formatDisplayTime,
  minutesToTime,
  timeToMinutes,
} from '../utils/time';

export type VoicePersonality = 'supportive' | 'energetic' | 'calm';

export interface ProposedScheduleChange {
  id: string;
  description: string;
  date: string;
  recurringSlotId?: string;
  overrideType: OverrideType;
  oldTimeLabel?: string;
  newStartTime?: string;
  newEndTime?: string;
  newSubjectId?: string;
  subjectName: string;
  reason: string;
}

export interface AiResponse {
  text: string;
  emotion: 'happy' | 'encouraging' | 'alert' | 'playful';
  proposedChange?: ProposedScheduleChange;
  freeSlots?: { startTime: string; endTime: string; durationMins: number }[];
  themeSuggestion?: string;
  playSongQuery?: string;
}

const MOTIVATIONAL_QUOTES = [
  'Small consistent study blocks beat all-nighters every single time!',
  'Every focused 25-minute hourglass session compounds your mastery.',
  'Future you is already thanking you for showing up today.',
  'Discipline is choosing between what you want now and what you want most.',
];

const EASTER_EGGS: Record<string, string> = {
  'chai': '☕ Chai break detected! Remember: Hydrate + 10 min stretch = peak brainpower!',
  'bunk': '👀 Bunking? I will not snitch, but your streak flame might get nervous! 🔥',
  'hello': 'Hey there! Ready to crush today’s timetable? Ask me in English or Hinglish!',
  'hi': 'Namaste! Tell me what changed in your schedule—e.g. "Kal viva 2 ghante delay hai".',
  'motivation': `💡 ${MOTIVATIONAL_QUOTES[0]}`,
};

export function getRandomMotivationalQuote(): string {
  return MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
}

/**
 * Finds free gaps of >= minGapMinutes between 08:00 and 20:00 on a given day.
 */
export function suggestFreeSlots(
  slots: EffectiveSlot[],
  minGapMinutes = 45
): { startTime: string; endTime: string; durationMins: number }[] {
  const dayStart = 8 * 60;
  const dayEnd = 20 * 60;
  const sorted = [...slots].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );

  const gaps: { startTime: string; endTime: string; durationMins: number }[] = [];
  let cursor = dayStart;

  for (const slot of sorted) {
    const sStart = timeToMinutes(slot.startTime);
    const sEnd = timeToMinutes(slot.endTime);
    if (sStart - cursor >= minGapMinutes) {
      gaps.push({
        startTime: minutesToTime(cursor),
        endTime: minutesToTime(sStart),
        durationMins: sStart - cursor,
      });
    }
    cursor = Math.max(cursor, sEnd);
  }

  if (dayEnd - cursor >= minGapMinutes) {
    gaps.push({
      startTime: minutesToTime(cursor),
      endTime: minutesToTime(dayEnd),
      durationMins: dayEnd - cursor,
    });
  }

  return gaps.slice(0, 3);
}

/**
 * Natural Language Parser for English + Hinglish commands (#26, #27, #28, #86, #108)
 */
export function parseNaturalLanguageCommand(
  input: string,
  todayDate: string,
  getScheduleForDate: (date: string) => { slots: EffectiveSlot[] },
  subjects: Subject[]
): AiResponse {
  const clean = input.trim();
  const lower = clean.toLowerCase();

  // 1. Check Easter Eggs (#108)
  for (const [key, reply] of Object.entries(EASTER_EGGS)) {
    if (lower === key || lower.includes(` ${key}`) || lower.startsWith(`${key} `)) {
      if (key === 'chai' || key === 'bunk' || key === 'motivation' || lower.length < 10) {
        return { text: reply, emotion: 'playful' };
      }
    }
  }

  // 1B. YouTube Audio-Only Song Playback Commands
  if (
    lower === 'stop song' ||
    lower === 'stop music' ||
    lower.includes('gaana band') ||
    lower.includes('music band')
  ) {
    return {
      text: 'Stopped the background song audio.',
      emotion: 'happy',
      playSongQuery: '__STOP__',
    };
  }

  const youtubeUrlMatch = clean.match(/https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)[^\s]+/i);
  if (youtubeUrlMatch) {
    return {
      text: 'Playing audio-only from your YouTube link!',
      emotion: 'happy',
      playSongQuery: youtubeUrlMatch[0],
    };
  }

  const playSongMatch = clean.match(/^(?:please\s+)?(?:play|bajao|chalao|sunao)\s+(?:the\s+)?(?:song\s+|music\s+|gaana\s+)?(.+)/i);
  if (playSongMatch && playSongMatch[1]) {
    const songName = playSongMatch[1].replace(/\s+(?:song|on youtube|audio|please)$/i, '').trim();
    if (songName) {
      return {
        text: `Playing "${songName}" (audio only via YouTube) in the background player!`,
        emotion: 'happy',
        playSongQuery: songName,
      };
    }
  }

  // 2. Character / Live Theme Switching by Name (Spiderman, Batman, Doraemon, etc.)
  const characterThemeMatches: { keywords: string[]; id: string; label: string }[] = [
    { keywords: ['spiderman', 'spider-man', 'spider man', 'spidey'], id: 'spiderman', label: 'Spider-Man NYC' },
    { keywords: ['marvel', 'ironman', 'iron man', 'avengers'], id: 'marvel', label: 'Marvel Heroes' },
    { keywords: ['doraemon'], id: 'doraemon', label: 'Doraemon World' },
    { keywords: ['shinchan', 'sinchan'], id: 'sinchan', label: 'Shinchan Vibes' },
    { keywords: ['oggy', 'cockroach'], id: 'oggy', label: 'Oggy & Roaches' },
    { keywords: ['cinderella', 'cindrella'], id: 'cinderella', label: 'Cinderella Royal' },
    { keywords: ['barbie'], id: 'barbie', label: 'Barbie Dream' },
    { keywords: ['batman', 'gotham'], id: 'batman', label: 'Batman Gotham' },
    { keywords: ['harry potter', 'hogwarts', 'wizarding'], id: 'harry_potter', label: 'Harry Potter' },
    { keywords: ['wednesday', 'nevermore'], id: 'wednesday', label: 'Wednesday' },
  ];

  for (const ct of characterThemeMatches) {
    if (ct.keywords.some((kw) => lower.includes(kw))) {
      return {
        text: `Switched your entire workspace to the **${ct.label}** live animated theme!`,
        emotion: 'happy',
        themeSuggestion: ct.id,
      };
    }
  }

  // 2B. Generic Theme Suggestion query (#31)
  if (lower.includes('theme') || lower.includes('color')) {
    return {
      text: 'Try typing any character name like "Spiderman", "Batman", "Doraemon", "Harry Potter", or "Wednesday" to transform the entire theme!',
      emotion: 'encouraging',
    };
  }

  // 3. Determine target date ("kal" / "tomorrow" vs "aaj" / "today")
  const isTomorrow = lower.includes('kal') || lower.includes('tomorrow');
  const targetDate = isTomorrow
    ? format(addDays(new Date(todayDate + 'T00:00:00'), 1), 'yyyy-MM-dd')
    : todayDate;

  const daySchedule = getScheduleForDate(targetDate);

  // 4. Free-slot suggestion (#28)
  if (lower.includes('free') || lower.includes('khali') || lower.includes('gap')) {
    const gaps = suggestFreeSlots(daySchedule.slots);
    if (gaps.length === 0) {
      return {
        text: `Your schedule on ${targetDate} is packed! Try a 15-minute micro-review before bed.`,
        emotion: 'alert',
      };
    }
    const formatted = gaps
      .map((g) => `• ${formatDisplayTime(g.startTime)} – ${formatDisplayTime(g.endTime)} (${g.durationMins}m)`)
      .join('\n');
    return {
      text: `Here are your best free study slots on ${targetDate}:\n${formatted}`,
      emotion: 'happy',
      freeSlots: gaps,
    };
  }

  // 5. Match target subject or slot
  let matchedSlot: EffectiveSlot | undefined = daySchedule.slots.find((slot) => {
    const sub = subjects.find((s) => s.id === slot.subjectId);
    if (!sub) return false;
    return (
      lower.includes(sub.shortCode.toLowerCase()) ||
      lower.includes(sub.name.toLowerCase()) ||
      (lower.includes('viva') && (slot.slotType === 'lab' || slot.notes?.toLowerCase().includes('viva'))) ||
      (lower.includes('lab') && slot.slotType === 'lab')
    );
  });

  if (!matchedSlot && daySchedule.slots.length > 0) {
    matchedSlot = daySchedule.slots[0];
  }

  // 6. Cancel intent
  if (lower.includes('cancel') || lower.includes('nahi hai') || lower.includes('off')) {
    if (!matchedSlot) {
      return {
        text: `No scheduled slots found on ${targetDate} to cancel.`,
        emotion: 'alert',
      };
    }
    const sub = subjects.find((s) => s.id === matchedSlot!.subjectId);
    return {
      text: `Got it! I prepared a one-time cancellation preview for ${targetDate}. Review & confirm below:`,
      emotion: 'encouraging',
      proposedChange: {
        id: `prop-${Date.now()}`,
        description: `Cancel ${sub?.name || 'Class'} on ${targetDate}`,
        date: targetDate,
        recurringSlotId: matchedSlot.originalSlotId,
        overrideType: 'cancel',
        oldTimeLabel: `${formatDisplayTime(matchedSlot.startTime)} – ${formatDisplayTime(matchedSlot.endTime)}`,
        subjectName: sub?.name || 'Class',
        reason: clean,
      },
    };
  }

  // 7. Delay / Postpone intent (e.g., "Kal viva 2 ghante delay hai")
  if (lower.includes('delay') || lower.includes('postpone') || lower.includes('late') || lower.includes('shift')) {
    if (!matchedSlot) {
      return {
        text: `I couldn't find a matching slot on ${targetDate} to reschedule.`,
        emotion: 'alert',
      };
    }

    // Parse hours or minutes
    let deltaMins = 60; // default 1 hour
    const hrMatch = lower.match(/(\d+)\s*(ghante|ghanta|hour|hr|hrs|h)/);
    const minMatch = lower.match(/(\d+)\s*(min|mins|minute|minutes|m)/);
    if (hrMatch) {
      deltaMins = parseInt(hrMatch[1], 10) * 60;
    } else if (minMatch) {
      deltaMins = parseInt(minMatch[1], 10);
    }

    const newStart = minutesToTime(timeToMinutes(matchedSlot.startTime) + deltaMins);
    const newEnd = minutesToTime(timeToMinutes(matchedSlot.endTime) + deltaMins);
    const sub = subjects.find((s) => s.id === matchedSlot!.subjectId);

    return {
      text: `Samajh gaya! Shifting **${sub?.name || 'your class'}** by **+${deltaMins} mins** ONLY for **${targetDate}** (next week stays unchanged). Please confirm:`,
      emotion: 'happy',
      proposedChange: {
        id: `prop-${Date.now()}`,
        description: `Reschedule ${sub?.shortCode || 'Slot'} (+${deltaMins}m)`,
        date: targetDate,
        recurringSlotId: matchedSlot.originalSlotId,
        overrideType: 'reschedule',
        oldTimeLabel: `${formatDisplayTime(matchedSlot.startTime)} – ${formatDisplayTime(matchedSlot.endTime)}`,
        newStartTime: newStart,
        newEndTime: newEnd,
        subjectName: sub?.name || 'Class',
        reason: clean,
      },
    };
  }

  // 8. Ad-hoc slot intent
  if (lower.includes('add') || lower.includes('jod') || lower.includes('extra')) {
    const matchedSub =
      subjects.find(
        (s) =>
          lower.includes(s.shortCode.toLowerCase()) ||
          lower.includes(s.name.toLowerCase())
      ) || subjects[0];

    return {
      text: `Ready to add a one-time **${matchedSub.name}** session on **${targetDate}** from 4:00 PM to 5:00 PM. Confirm below:`,
      emotion: 'happy',
      proposedChange: {
        id: `prop-${Date.now()}`,
        description: `Add ${matchedSub.shortCode} Ad-Hoc Session`,
        date: targetDate,
        overrideType: 'adhoc',
        newStartTime: '16:00',
        newEndTime: '17:00',
        newSubjectId: matchedSub.id,
        subjectName: matchedSub.name,
        reason: clean,
      },
    };
  }

  return {
    text: `I can help manage your schedule! Try saying:\n• "Kal viva 2 ghante delay hai"\n• "Cancel DAA today"\n• "Find free slots today"\n• "Add extra AI study session tomorrow"`,
    emotion: 'encouraging',
  };
}

export function getPersonalizedSuggestions(
  role: 'college' | 'school' | 'office',
  subjects: Subject[],
  todaySlots: EffectiveSlot[]
): string[] {
  const firstSub = subjects[0]?.shortCode || (role === 'office' ? 'Standup' : 'Maths');
  const secondSub = subjects[1]?.shortCode || (role === 'office' ? 'Deep Work' : 'Science');

  if (role === 'office') {
    return [
      `Delay ${firstSub} by 1 hour`,
      'Find free slots today',
      `Add extra ${secondSub} session tomorrow`,
      'Play Lo-Fi chill song',
      'Switch to Batman theme',
    ];
  }

  if (role === 'school') {
    return [
      `Cancel ${firstSub} today`,
      'Find free slots today',
      `Add extra ${secondSub} session tomorrow`,
      'Play Kesariya song',
      'Switch to Doraemon theme',
    ];
  }

  return [
    todaySlots.length > 0 ? `Delay ${firstSub} by 1 hour` : 'Find free slots today',
    'Kal viva 2 ghante delay hai',
    `Cancel ${firstSub} today`,
    'Play Kesariya song',
    'Switch to Spider-Man theme',
  ];
}

export const VOICE_LANGUAGES: { code: string; label: string }[] = [
  { code: 'en-IN', label: 'EN (IN)' },
  { code: 'hi-IN', label: 'हिंदी' },
  { code: 'en-US', label: 'EN (US)' },
  { code: 'te-IN', label: 'తెలుగు' },
  { code: 'ta-IN', label: 'தமிழ்' },
  { code: 'ja-JP', label: '日本語' },
  { code: 'es-ES', label: 'ES' },
  { code: 'fr-FR', label: 'FR' },
];

/**
 * Cross-platform Natural Multi-Language Text-to-Speech
 */
export async function speakText(
  text: string,
  personality: VoicePersonality = 'supportive',
  voiceLang: string = 'en-IN'
) {
  const cleanText = text.replace(/\*\*/g, '').replace(/[•💡☕👀🔥🤖✨]/g, '');
  const pitch = personality === 'energetic' ? 1.12 : personality === 'calm' ? 0.94 : 1.02;
  const rate = personality === 'energetic' ? 1.06 : personality === 'calm' ? 0.93 : 0.99;

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = voiceLang;
      utter.pitch = pitch;
      utter.rate = rate;

      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        const langPrefix = voiceLang.split('-')[0].toLowerCase();
        const exactMatches = voices.filter((v) => v.lang.toLowerCase() === voiceLang.toLowerCase());
        const prefixMatches = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
        const pool = exactMatches.length > 0 ? exactMatches : prefixMatches;
        const preferred =
          pool.find((v) => /google|natural|neural|samantha|rishi|lekha|veena|siri/i.test(v.name)) ||
          pool[0];
        if (preferred) utter.voice = preferred;
      }

      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore
    }
    return;
  }

  try {
    // @ts-ignore optional native dependency
    const Speech = await import('expo-speech');
    Speech.speak(cleanText, { language: voiceLang, pitch, rate });
  } catch {
    // Ignore
  }
}
