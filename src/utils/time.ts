import { format, parse, startOfWeek, addDays, getDay, isSameDay } from 'date-fns';

export function timeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

export function formatDisplayTime(timeStr: string, use12Hour: boolean = true): string {
  if (!timeStr) return '';
  if (!use12Hour) return timeStr;
  try {
    const parsed = parse(timeStr, 'HH:mm', new Date());
    return format(parsed, 'h:mm a');
  } catch {
    return timeStr;
  }
}

export function getTodayDateString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function getDayOfWeekFromDate(dateStr: string): number {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return getDay(d); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
}

export function getDayName(dayOfWeek: number, short: boolean = false): string {
  const days = short
    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayOfWeek % 7];
}

export function getCurrentMinutesOfDay(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export function isTimeInRange(currentMins: number, startTime: string, endTime: string): boolean {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  return currentMins >= start && currentMins < end;
}

export interface WeekDayInfo {
  date: string;
  dayOfWeek: number;
  dayName: string;
  dayShort: string;
  dayNumber: number;
  isToday: boolean;
}

export function getWeekDays(referenceDate: Date = new Date()): WeekDayInfo[] {
  // Start week on Monday (weekStartsOn: 1)
  const monday = startOfWeek(referenceDate, { weekStartsOn: 1 });
  const today = new Date();

  return Array.from({ length: 7 }).map((_, index) => {
    const dateObj = addDays(monday, index);
    const dateStr = format(dateObj, 'yyyy-MM-dd');
    const dow = getDay(dateObj);

    return {
      date: dateStr,
      dayOfWeek: dow,
      dayName: format(dateObj, 'EEEE'),
      dayShort: format(dateObj, 'EEE'),
      dayNumber: dateObj.getDate(),
      isToday: isSameDay(dateObj, today),
    };
  });
}
