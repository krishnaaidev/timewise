import { Linking, Platform } from 'react-native';
import { EffectiveSlot, Subject } from '../types/timetable';
import { WorkspaceMode } from '../types/auth';
import { formatDisplayTime } from '../utils/time';

export function buildDailyScheduleWhatsAppText(
  userName: string,
  mode: WorkspaceMode,
  dateStr: string,
  slots: EffectiveSlot[],
  subjects: Subject[]
): string {
  const modeLabel =
    mode === 'office'
      ? 'Office Schedule'
      : mode === 'school'
      ? 'School Timetable'
      : mode === 'competitive'
      ? 'Exam Prep Timetable'
      : 'College Timetable';

  const header = `*TimeWise ${modeLabel}* (${dateStr})\nHi ${userName || 'there'}, here is your schedule:\n`;

  if (slots.length === 0) {
    return `${header}\nNo sessions scheduled for today.`;
  }

  const lines = slots.map((slot, idx) => {
    const sub = subjects.find((s) => s.id === slot.subjectId);
    const title = sub ? `${sub.shortCode} - ${sub.name}` : 'Session';
    const time = `${formatDisplayTime(slot.startTime)} - ${formatDisplayTime(slot.endTime)}`;
    const loc = slot.room ? ` (${slot.room})` : '';
    const status = slot.isCompleted ? ' [Done]' : '';
    return `${idx + 1}. *${title}* | ${time}${loc}${status}`;
  });

  return `${header}\n${lines.join('\n')}\n\nSent via TimeWise`;
}

export function buildReminderWhatsAppText(
  title: string,
  timeLabel: string,
  note?: string
): string {
  return `*TimeWise Reminder*\n*${title}*\nTime: ${timeLabel}${note ? `\nNote: ${note}` : ''}\n\nStay on track with TimeWise!`;
}

export async function openWhatsAppShare(phoneNumber: string | undefined, message: string): Promise<boolean> {
  const digits = (phoneNumber || '').replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(message);
  const url = digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://api.whatsapp.com/send?text=${encoded}`;

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
    return true;
  }

  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}
