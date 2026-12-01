import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';

import type { ClassItem } from '@/types/class';

import { ClassState, DeliveryMode } from '@/types/class';
import { Status } from '@/types/common';

import {
  expandOccurrences,
  getCalendarRange,
  layoutDayEvents,
  type Occurrence,
} from './classCalendar';

const makeClass = (overrides: Partial<ClassItem> = {}): ClassItem => ({
  id: 'c1',
  code: 'IELTS01',
  name: 'Ielts 01',
  deliveryMode: DeliveryMode.OFFLINE,
  startDate: '2026-12-01',
  endDate: '2027-01-01',
  capacity: 30,
  state: ClassState.PLANNED,
  note: null,
  status: Status.ACTIVE,
  course: { id: 'k1', code: 'K1', name: 'Course', totalSessions: null },
  campus: null,
  schedules: [
    { weekday: 1, startTime: '20:30:00', endTime: '21:30:00' },
    { weekday: 2, startTime: '20:30:00', endTime: '21:30:00' },
  ],
  teachers: [],
  activeEnrollmentCount: 0,
  ...overrides,
});

describe('getCalendarRange', () => {
  it('pads a month to whole Monday-first weeks', () => {
    const { start, end, days } = getCalendarRange('month', dayjs('2026-12-15'));
    expect(start.format('YYYY-MM-DD')).toBe('2026-11-30');
    expect(end.format('YYYY-MM-DD')).toBe('2027-01-03');
    expect(days).toHaveLength(35);
  });

  it('returns Monday to Sunday for a week', () => {
    const { days } = getCalendarRange('week', dayjs('2026-12-03'));
    expect(days.map((d) => d.format('DD'))).toEqual([
      '30',
      '01',
      '02',
      '03',
      '04',
      '05',
      '06',
    ]);
  });
});

describe('expandOccurrences', () => {
  it('creates sessions on matching weekdays inside the class dates', () => {
    const result = expandOccurrences(
      [makeClass({ startDate: '2026-12-02' })],
      '2026-11-30',
      '2026-12-13',
    );
    expect(result.map((o) => o.date)).toEqual(['2026-12-07', '2026-12-08']);
    expect(result[0]).toMatchObject({ startTime: '20:30', endTime: '21:30' });
  });

  it('stops at the end date', () => {
    const result = expandOccurrences(
      [makeClass({ endDate: '2026-12-07' })],
      '2026-11-30',
      '2026-12-13',
    );
    expect(result.map((o) => o.date)).toEqual(['2026-12-01', '2026-12-07']);
  });

  it('caps an open-ended class at the course session count', () => {
    const classItem = makeClass({
      endDate: null,
      course: { id: 'k1', code: 'K1', name: 'Course', totalSessions: 3 },
    });
    const result = expandOccurrences([classItem], '2026-12-08', '2027-01-31');
    // Sessions: 01/12 (Tue), 07/12 (Mon), 08/12 (Tue) — only the third is in range.
    expect(result.map((o) => o.date)).toEqual(['2026-12-08']);
  });

  it('skips classes without schedules', () => {
    expect(
      expandOccurrences(
        [makeClass({ schedules: [] })],
        '2026-12-01',
        '2026-12-31',
      ),
    ).toEqual([]);
  });
});

describe('layoutDayEvents', () => {
  const occ = (key: string, start: number, end: number): Occurrence =>
    ({ key, startMin: start, endMin: end }) as Occurrence;

  it('puts overlapping sessions side by side and keeps others full width', () => {
    const result = layoutDayEvents([
      occ('a', 600, 660),
      occ('b', 630, 690),
      occ('c', 720, 780),
    ]);
    const byKey = Object.fromEntries(result.map((r) => [r.key, r]));
    expect(byKey.a).toMatchObject({ column: 0, columns: 2 });
    expect(byKey.b).toMatchObject({ column: 1, columns: 2 });
    expect(byKey.c).toMatchObject({ column: 0, columns: 1 });
  });

  it('reuses a free column inside a cluster', () => {
    const result = layoutDayEvents([
      occ('a', 600, 720),
      occ('b', 600, 630),
      occ('c', 640, 700),
    ]);
    const byKey = Object.fromEntries(result.map((r) => [r.key, r]));
    expect(byKey.c.column).toBe(1);
    expect(byKey.a.columns).toBe(2);
  });
});
