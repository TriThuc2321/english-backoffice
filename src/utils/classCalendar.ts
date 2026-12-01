import dayjs, { type Dayjs } from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';

import type { ClassItem } from '@/types/class';

dayjs.extend(isoWeek);

export type CalendarMode = 'month' | 'week';

export const DATE_FORMAT = 'YYYY-MM-DD';

export type Occurrence = {
  key: string;
  classItem: ClassItem;
  date: string;
  startTime: string;
  endTime: string;
  startMin: number;
  endMin: number;
};

export type PositionedOccurrence = Occurrence & {
  column: number;
  columns: number;
};

export const isoWeekdayOf = (date: string) => dayjs(date).isoWeekday();

export const toMinutes = (time: string) => {
  const [h = 0, m = 0] = time.split(':').map(Number);
  return h * 60 + m;
};

export const minutesToTime = (minutes: number) => {
  const clamped = Math.max(0, Math.min(minutes, 24 * 60 - 1));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const getCalendarRange = (mode: CalendarMode, anchor: Dayjs) => {
  const start =
    mode === 'month'
      ? anchor.startOf('month').startOf('isoWeek')
      : anchor.startOf('isoWeek');
  const end =
    mode === 'month'
      ? anchor.endOf('month').endOf('isoWeek').startOf('day')
      : start.add(6, 'day');
  const days: Dayjs[] = [];
  for (let d = start; !d.isAfter(end, 'day'); d = d.add(1, 'day')) days.push(d);
  return { start, end, days };
};

/** Expands each class's weekly schedule into dated sessions within [from, to]. */
export const expandOccurrences = (
  classes: ClassItem[],
  from: string,
  to: string,
): Occurrence[] => {
  const rangeStart = dayjs(from);
  const rangeEnd = dayjs(to);
  const result: Occurrence[] = [];

  for (const classItem of classes) {
    if (!classItem.schedules.length) continue;
    const classStart = dayjs(classItem.startDate);
    const classEnd = classItem.endDate ? dayjs(classItem.endDate) : null;
    // An open-ended class stops after its course's session count, if it has one.
    const sessionCap = classEnd ? null : classItem.course.totalSessions;
    const last = classEnd && classEnd.isBefore(rangeEnd) ? classEnd : rangeEnd;
    const first =
      sessionCap == null && classStart.isBefore(rangeStart)
        ? rangeStart
        : classStart;

    const sorted = [...classItem.schedules].sort(
      (a, b) => toMinutes(a.startTime) - toMinutes(b.startTime),
    );
    let sessionCount = 0;

    for (let d = first; !d.isAfter(last, 'day'); d = d.add(1, 'day')) {
      const weekday = d.isoWeekday();
      for (const s of sorted) {
        if (s.weekday !== weekday) continue;
        sessionCount += 1;
        if (sessionCap != null && sessionCount > sessionCap) break;
        if (d.isBefore(rangeStart, 'day')) continue;
        const date = d.format(DATE_FORMAT);
        const startTime = s.startTime.slice(0, 5);
        const endTime = s.endTime.slice(0, 5);
        result.push({
          key: `${classItem.id}-${date}-${startTime}`,
          classItem,
          date,
          startTime,
          endTime,
          startMin: toMinutes(startTime),
          endMin: toMinutes(endTime),
        });
      }
      if (sessionCap != null && sessionCount >= sessionCap) break;
    }
  }

  return result.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.startMin - b.startMin ||
      a.classItem.code.localeCompare(b.classItem.code),
  );
};

export const groupByDate = (occurrences: Occurrence[]) => {
  const map = new Map<string, Occurrence[]>();
  for (const o of occurrences) {
    const list = map.get(o.date);
    if (list) list.push(o);
    else map.set(o.date, [o]);
  }
  return map;
};

/** Assigns side-by-side columns to sessions that overlap in time on one day. */
export const layoutDayEvents = (
  occurrences: Occurrence[],
): PositionedOccurrence[] => {
  const sorted = [...occurrences].sort(
    (a, b) => a.startMin - b.startMin || b.endMin - a.endMin,
  );
  const result: PositionedOccurrence[] = [];
  let cluster: PositionedOccurrence[] = [];
  let columnEnds: number[] = [];
  let clusterEnd = -1;

  const flush = () => {
    for (const item of cluster) item.columns = columnEnds.length;
    result.push(...cluster);
    cluster = [];
    columnEnds = [];
  };

  for (const o of sorted) {
    if (o.startMin >= clusterEnd) flush();
    let column = columnEnds.findIndex((end) => end <= o.startMin);
    if (column === -1) {
      column = columnEnds.length;
      columnEnds.push(o.endMin);
    } else {
      columnEnds[column] = o.endMin;
    }
    cluster.push({ ...o, column, columns: 1 });
    clusterEnd = Math.max(clusterEnd, o.endMin);
  }
  flush();
  return result;
};
