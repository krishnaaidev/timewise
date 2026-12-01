import {
  RecurringSlot,
  ScheduleException,
  EffectiveSlot,
  DaySchedule,
} from '../types/timetable';
import {
  getDayOfWeekFromDate,
  minutesToTime,
  timeToMinutes,
} from '../utils/time';

/**
 * Pure Schedule Resolver Engine.
 * Combines recurring weekly templates with one-time date-specific exceptions.
 * The recurring template is never mutated.
 */
export function resolveScheduleForDate(
  date: string, // 'YYYY-MM-DD'
  recurringSlots: RecurringSlot[],
  exceptions: ScheduleException[]
): DaySchedule {
  const dayOfWeek = getDayOfWeekFromDate(date);

  // 1. Recurring slots for this day of week
  const dayRecurring = recurringSlots.filter((slot) => slot.dayOfWeek === dayOfWeek);

  // 2. Exceptions specifically tied to this exact date
  const dateExceptions = exceptions.filter((exc) => exc.date === date);
  const exceptionMapBySlotId = new Map<string, ScheduleException>();
  const adhocExceptions: ScheduleException[] = [];

  for (const exc of dateExceptions) {
    if (exc.recurringSlotId) {
      exceptionMapBySlotId.set(exc.recurringSlotId, exc);
    } else if (exc.overrideType === 'adhoc') {
      adhocExceptions.push(exc);
    }
  }

  const effectiveSlots: EffectiveSlot[] = [];

  // 3. Process base recurring slots
  for (const slot of dayRecurring) {
    const override = exceptionMapBySlotId.get(slot.id);

    if (override) {
      if (override.overrideType === 'cancel') {
        // Suppress this slot for this date only
        continue;
      }

      if (override.overrideType === 'reschedule') {
        effectiveSlots.push({
          id: `eff-${slot.id}-${date}`,
          date,
          dayOfWeek,
          startTime: override.newStartTime || slot.startTime,
          endTime: override.newEndTime || slot.endTime,
          subjectId: slot.subjectId,
          slotType: slot.slotType,
          room: slot.room,
          building: slot.building,
          notes: slot.notes,
          isException: true,
          overrideType: 'reschedule',
          originalSlotId: slot.id,
          exceptionReason: override.reason,
        });
        continue;
      }

      if (override.overrideType === 'substitute') {
        effectiveSlots.push({
          id: `eff-${slot.id}-${date}`,
          date,
          dayOfWeek,
          startTime: slot.startTime,
          endTime: slot.endTime,
          subjectId: override.newSubjectId || slot.subjectId,
          slotType: slot.slotType,
          room: slot.room,
          building: slot.building,
          notes: slot.notes,
          isException: true,
          overrideType: 'substitute',
          originalSlotId: slot.id,
          exceptionReason: override.reason,
        });
        continue;
      }
    }

    // Default: normal recurring slot
    effectiveSlots.push({
      id: `eff-${slot.id}-${date}`,
      date,
      dayOfWeek,
      startTime: slot.startTime,
      endTime: slot.endTime,
      subjectId: slot.subjectId,
      slotType: slot.slotType,
      room: slot.room,
      building: slot.building,
      notes: slot.notes,
      isException: false,
      originalSlotId: slot.id,
    });
  }

  // 4. Process adhoc one-time slots added for this date
  for (const adhoc of adhocExceptions) {
    if (adhoc.newStartTime && adhoc.newEndTime && adhoc.newSubjectId) {
      effectiveSlots.push({
        id: `eff-adhoc-${adhoc.id}-${date}`,
        date,
        dayOfWeek,
        startTime: adhoc.newStartTime,
        endTime: adhoc.newEndTime,
        subjectId: adhoc.newSubjectId,
        slotType: 'lecture',
        isException: true,
        overrideType: 'adhoc',
        exceptionReason: adhoc.reason,
      });
    }
  }

  // 5. Sort chronologically by start time
  effectiveSlots.sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  return {
    date,
    dayOfWeek,
    slots: effectiveSlots,
  };
}

/**
 * Finds the currently active slot and the next upcoming slot for a given list of effective slots.
 */
export function getNowAndNextSlots(
  slots: EffectiveSlot[],
  currentMinutes: number
): { nowSlot: EffectiveSlot | null; nextSlot: EffectiveSlot | null } {
  let nowSlot: EffectiveSlot | null = null;
  let nextSlot: EffectiveSlot | null = null;

  for (const slot of slots) {
    const startMins = timeToMinutes(slot.startTime);
    const endMins = timeToMinutes(slot.endTime);

    if (currentMinutes >= startMins && currentMinutes < endMins) {
      nowSlot = slot;
    } else if (currentMinutes < startMins) {
      if (!nextSlot || startMins < timeToMinutes(nextSlot.startTime)) {
        nextSlot = slot;
      }
    }
  }

  return { nowSlot, nextSlot };
}

/**
 * Detects conflicts (overlapping times) between slots on the same day.
 */
export function detectSlotConflicts(slots: EffectiveSlot[]): { slotA: EffectiveSlot; slotB: EffectiveSlot }[] {
  const conflicts: { slotA: EffectiveSlot; slotB: EffectiveSlot }[] = [];
  for (let i = 0; i < slots.length; i++) {
    for (let j = i + 1; j < slots.length; j++) {
      const aStart = timeToMinutes(slots[i].startTime);
      const aEnd = timeToMinutes(slots[i].endTime);
      const bStart = timeToMinutes(slots[j].startTime);
      const bEnd = timeToMinutes(slots[j].endTime);

      if (Math.max(aStart, bStart) < Math.min(aEnd, bEnd)) {
        conflicts.push({ slotA: slots[i], slotB: slots[j] });
      }
    }
  }
  return conflicts;
}

/**
 * Auto-rearranges subsequent slots when an exception causes a time overlap (#7).
 * Pushes overlapping slots forward while preserving their original duration.
 */
export function autoRearrangeSlots(slots: EffectiveSlot[]): EffectiveSlot[] {
  if (slots.length <= 1) return slots;
  const sorted = [...slots].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );
  const result: EffectiveSlot[] = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const prev = result[i - 1];
    const curr = { ...sorted[i] };
    const prevEnd = timeToMinutes(prev.endTime);
    const currStart = timeToMinutes(curr.startTime);
    const currDuration = timeToMinutes(curr.endTime) - currStart;

    if (currStart < prevEnd) {
      const shiftedStart = prevEnd + 5; // 5-min transition buffer
      curr.startTime = minutesToTime(shiftedStart);
      curr.endTime = minutesToTime(shiftedStart + currDuration);
      curr.isException = true;
      curr.exceptionReason = curr.exceptionReason || 'Auto-rearranged to avoid overlap';
    }
    result.push(curr);
  }
  return result;
}
