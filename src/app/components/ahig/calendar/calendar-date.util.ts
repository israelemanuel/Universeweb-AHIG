export interface AhigCalendarCell {
  readonly key: string;
  readonly date: Date;
  readonly dayNumber: number;
  readonly isCurrentMonth: boolean;
  readonly isWeekend: boolean;
  readonly isToday: boolean;
  readonly isDisabled: boolean;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toDayKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseLocalDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
  }
  const isoDateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (isoDateOnly) {
    const year = Number(isoDateOnly[1]);
    const month = Number(isoDateOnly[2]) - 1;
    const day = Number(isoDateOnly[3]);
    return new Date(year, month, day);
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function addDays(date: Date, deltaDays: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + deltaDays);
}

export function addMonths(date: Date, deltaMonths: number): Date {
  const targetMonth = date.getMonth() + deltaMonths;
  const candidate = new Date(date.getFullYear(), targetMonth, 1);
  const maxDay = new Date(candidate.getFullYear(), candidate.getMonth() + 1, 0).getDate();
  return new Date(candidate.getFullYear(), candidate.getMonth(), Math.min(date.getDate(), maxDay));
}

export function getWeekdayShortLabels(locale: string, weekStartsOn: 0 | 1 = 0): readonly string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  // 2024-01-07 is a Sunday
  const labels: string[] = [];
  for (let i = 0; i < 7; i++) {
    const dayOffset = (weekStartsOn + i) % 7;
    const ref = new Date(2024, 0, 7 + dayOffset);
    labels.push(formatter.format(ref).replace(/\.$/, ''));
  }
  return labels;
}

export function formatMonthYear(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
}

export function formatFullDayLabel(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatDisplayDate(date: Date, locale: string, withTime: boolean): string {
  if (withTime) {
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function buildMonthWeeks(
  anchor: Date,
  todayKey: string,
  minKey: string | null,
  maxKey: string | null,
  weekStartsOn: 0 | 1 = 0,
): readonly (readonly AhigCalendarCell[])[] {
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const offset = (firstOfMonth.getDay() - weekStartsOn + 7) % 7;
  const gridStart = new Date(year, month, 1 - offset);

  const weeks: AhigCalendarCell[][] = [];
  for (let w = 0; w < 6; w++) {
    const row: AhigCalendarCell[] = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = addDays(gridStart, w * 7 + d);
      const key = toDayKey(cellDate);
      const dayOfWeek = cellDate.getDay();
      const disabled = Boolean((minKey && key < minKey) || (maxKey && key > maxKey));
      row.push({
        key,
        date: cellDate,
        dayNumber: cellDate.getDate(),
        isCurrentMonth: cellDate.getMonth() === month && cellDate.getFullYear() === year,
        isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
        isToday: key === todayKey,
        isDisabled: disabled,
      });
    }
    weeks.push(row);
  }
  return weeks;
}

export function buildWeekRow(
  anchor: Date,
  todayKey: string,
  minKey: string | null,
  maxKey: string | null,
  weekStartsOn: 0 | 1 = 0,
): readonly AhigCalendarCell[] {
  const offset = (anchor.getDay() - weekStartsOn + 7) % 7;
  const start = addDays(anchor, -offset);
  const cells: AhigCalendarCell[] = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(start, i);
    const key = toDayKey(date);
    const dayOfWeek = date.getDay();
    cells.push({
      key,
      date,
      dayNumber: date.getDate(),
      isCurrentMonth: date.getMonth() === anchor.getMonth(),
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
      isToday: key === todayKey,
      isDisabled: Boolean((minKey && key < minKey) || (maxKey && key > maxKey)),
    });
  }
  return cells;
}
