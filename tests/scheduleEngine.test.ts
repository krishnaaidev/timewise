import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveScheduleForDate,
  getNowAndNextSlots,
  detectSlotConflicts,
  autoRearrangeSlots,
} from '../src/services/scheduleEngine';
import {
  parseNaturalLanguageCommand,
  suggestFreeSlots,
} from '../src/services/aiAssistant';
import {
  RecurringSlot,
  ScheduleException,
} from '../src/types/timetable';

const SAMPLE_RECURRING_SLOTS: RecurringSlot[] = [
  {
    id: 'slot-viva-1',
    dayOfWeek: 1, // Monday
    startTime: '09:00',
    endTime: '10:00',
    subjectId: 'sub-cn',
    slotType: 'lab',
    room: 'Lab 301',
    notes: 'Computer Networks Lab',
  },
  {
    id: 'slot-algo-2',
    dayOfWeek: 1, // Monday
    startTime: '10:30',
    endTime: '11:30',
    subjectId: 'sub-daa',
    slotType: 'lecture',
    room: 'Hall B',
  },
  {
    id: 'slot-tue-1',
    dayOfWeek: 2, // Tuesday
    startTime: '09:00',
    endTime: '10:00',
    subjectId: 'sub-dbms',
    slotType: 'lecture',
  },
];

test('ScheduleEngine: resolves recurring slots for a given day of week', () => {
  // 2026-11-23 is a Monday (dayOfWeek: 1)
  const schedule = resolveScheduleForDate('2026-11-23', SAMPLE_RECURRING_SLOTS, []);

  assert.equal(schedule.dayOfWeek, 1);
  assert.equal(schedule.slots.length, 2);
  assert.equal(schedule.slots[0].startTime, '09:00');
  assert.equal(schedule.slots[0].isException, false);
  assert.equal(schedule.slots[1].startTime, '10:30');
});

test('ScheduleEngine USP: One-Time Exception reschedules slot for specific date only', () => {
  const targetDate = '2026-11-23'; // Monday
  const exception: ScheduleException = {
    id: 'exc-delay-viva',
    date: targetDate,
    recurringSlotId: 'slot-viva-1',
    overrideType: 'reschedule',
    newStartTime: '11:00',
    newEndTime: '12:00',
    reason: 'Kal viva 2 ghante delay hai',
    createdAt: new Date().toISOString(),
  };

  // 1. On exception date (2026-11-23)
  const overriddenSchedule = resolveScheduleForDate(
    targetDate,
    SAMPLE_RECURRING_SLOTS,
    [exception]
  );

  assert.equal(overriddenSchedule.slots.length, 2);
  // slot-algo-2 at 10:30 is now first, viva rescheduled to 11:00 is second!
  assert.equal(overriddenSchedule.slots[0].id.includes('slot-algo-2'), true);
  assert.equal(overriddenSchedule.slots[0].startTime, '10:30');

  const delayedSlot = overriddenSchedule.slots[1];
  assert.equal(delayedSlot.originalSlotId, 'slot-viva-1');
  assert.equal(delayedSlot.startTime, '11:00');
  assert.equal(delayedSlot.endTime, '12:00');
  assert.equal(delayedSlot.isException, true);
  assert.equal(delayedSlot.exceptionReason, 'Kal viva 2 ghante delay hai');

  // 2. AUTO REVERT TEST: Next Monday (2026-11-30) MUST automatically revert to 09:00!
  const nextWeekSchedule = resolveScheduleForDate(
    '2026-11-30',
    SAMPLE_RECURRING_SLOTS,
    [exception] // exception is still in DB, but has date: 2026-11-23
  );

  assert.equal(nextWeekSchedule.slots.length, 2);
  assert.equal(nextWeekSchedule.slots[0].originalSlotId, 'slot-viva-1');
  assert.equal(nextWeekSchedule.slots[0].startTime, '09:00'); // Back to original time!
  assert.equal(nextWeekSchedule.slots[0].endTime, '10:00');
  assert.equal(nextWeekSchedule.slots[0].isException, false); // Not an exception
});

test('ScheduleEngine USP: One-Time Exception cancels slot for specific date only', () => {
  const targetDate = '2026-11-23'; // Monday
  const cancelException: ScheduleException = {
    id: 'exc-cancel-viva',
    date: targetDate,
    recurringSlotId: 'slot-viva-1',
    overrideType: 'cancel',
    reason: 'Lab maintenance',
    createdAt: new Date().toISOString(),
  };

  // On target date, slot-viva-1 is omitted
  const schedule = resolveScheduleForDate(
    targetDate,
    SAMPLE_RECURRING_SLOTS,
    [cancelException]
  );
  assert.equal(schedule.slots.length, 1);
  assert.equal(schedule.slots[0].id.includes('slot-algo-2'), true);

  // Next week, slot-viva-1 reappears automatically
  const nextWeekSchedule = resolveScheduleForDate(
    '2026-11-30',
    SAMPLE_RECURRING_SLOTS,
    [cancelException]
  );
  assert.equal(nextWeekSchedule.slots.length, 2);
});

test('ScheduleEngine: Ad-hoc one-time slot addition', () => {
  const targetDate = '2026-11-23';
  const adhocException: ScheduleException = {
    id: 'exc-adhoc-remedial',
    date: targetDate,
    overrideType: 'adhoc',
    newStartTime: '14:00',
    newEndTime: '15:30',
    newSubjectId: 'sub-cn',
    reason: 'Surprise Remedial Session',
    createdAt: new Date().toISOString(),
  };

  const schedule = resolveScheduleForDate(
    targetDate,
    SAMPLE_RECURRING_SLOTS,
    [adhocException]
  );
  assert.equal(schedule.slots.length, 3);
  assert.equal(schedule.slots[2].startTime, '14:00');
  assert.equal(schedule.slots[2].overrideType, 'adhoc');

  // Next week, adhoc slot is NOT present
  const nextWeekSchedule = resolveScheduleForDate(
    '2026-11-30',
    SAMPLE_RECURRING_SLOTS,
    [adhocException]
  );
  assert.equal(nextWeekSchedule.slots.length, 2);
});

test('ScheduleEngine: getNowAndNextSlots accurately detects current & upcoming slots', () => {
  const schedule = resolveScheduleForDate('2026-11-23', SAMPLE_RECURRING_SLOTS, []);

  // At 09:30 (570 mins), slot 1 (09:00 - 10:00) is now, slot 2 (10:30 - 11:30) is next
  const { nowSlot, nextSlot } = getNowAndNextSlots(schedule.slots, 570);
  assert.ok(nowSlot);
  assert.equal(nowSlot?.startTime, '09:00');
  assert.ok(nextSlot);
  assert.equal(nextSlot?.startTime, '10:30');

  // At 10:10 (610 mins), in between classes: no nowSlot, nextSlot is slot 2
  const breakResult = getNowAndNextSlots(schedule.slots, 610);
  assert.equal(breakResult.nowSlot, null);
  assert.equal(breakResult.nextSlot?.startTime, '10:30');
});

test('ScheduleEngine: detectSlotConflicts detects overlapping slots', () => {
  const overlappingSlots: RecurringSlot[] = [
    {
      id: 'slot-1',
      dayOfWeek: 1,
      startTime: '09:00',
      endTime: '10:30',
      subjectId: 'sub-1',
      slotType: 'lecture',
    },
    {
      id: 'slot-2',
      dayOfWeek: 1,
      startTime: '10:00', // Overlaps with slot-1
      endTime: '11:00',
      subjectId: 'sub-2',
      slotType: 'lecture',
    },
  ];

  const schedule = resolveScheduleForDate('2026-11-23', overlappingSlots, []);
  const conflicts = detectSlotConflicts(schedule.slots);

  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].slotA.startTime, '09:00');
  assert.equal(conflicts[0].slotB.startTime, '10:00');
});

test('ScheduleEngine: autoRearrangeSlots resolves overlaps with 5m buffer', () => {
  const overlappingSlots: RecurringSlot[] = [
    { id: 's1', dayOfWeek: 1, startTime: '09:00', endTime: '10:30', subjectId: 'sub-cn', slotType: 'lab' },
    { id: 's2', dayOfWeek: 1, startTime: '10:00', endTime: '11:00', subjectId: 'sub-daa', slotType: 'lecture' },
  ];
  const schedule = resolveScheduleForDate('2026-11-23', overlappingSlots, []);
  const arranged = autoRearrangeSlots(schedule.slots);

  assert.equal(arranged[0].endTime, '10:30');
  assert.equal(arranged[1].startTime, '10:35');
  assert.equal(arranged[1].endTime, '11:35');
  assert.equal(detectSlotConflicts(arranged).length, 0);
});

test('AIAssistant: parses Hinglish command "Kal viva 2 ghante delay hai" into preview diff', () => {
  const subjects = [{ id: 'sub-cn', name: 'Computer Networks', shortCode: 'CN', color: '#6366F1' }];
  const res = parseNaturalLanguageCommand(
    'Kal viva 2 ghante delay hai',
    '2026-11-22', // Sunday -> tomorrow is Monday 2026-11-23
    (date) => resolveScheduleForDate(date, SAMPLE_RECURRING_SLOTS, []),
    subjects
  );

  assert.ok(res.proposedChange);
  assert.equal(res.proposedChange?.date, '2026-11-23');
  assert.equal(res.proposedChange?.overrideType, 'reschedule');
  assert.equal(res.proposedChange?.newStartTime, '11:00');
  assert.equal(res.proposedChange?.newEndTime, '12:00');
});

test('AIAssistant: suggestFreeSlots finds open gaps in schedule', () => {
  const schedule = resolveScheduleForDate('2026-11-23', SAMPLE_RECURRING_SLOTS, []);
  const gaps = suggestFreeSlots(schedule.slots, 45);
  assert.ok(gaps.length > 0);
  assert.equal(gaps[0].startTime, '08:00');
  assert.equal(gaps[0].endTime, '09:00');
});
