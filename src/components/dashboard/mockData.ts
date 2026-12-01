import dayjs from 'dayjs';

import { DeliveryMode } from '@/types/class';
import { SkillType } from '@/types/test';

import type { DashboardData, KpiMetric, Period } from './types';

const POINTS: Record<Period, number> = { '7d': 7, '30d': 30, '90d': 13 };
const STEP: Record<Period, 'day' | 'week'> = {
  '7d': 'day',
  '30d': 'day',
  '90d': 'week',
};

const seeded = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const series = (
  n: number,
  start: number,
  end: number,
  noise: number,
  seed: number,
) => {
  const rand = seeded(seed);
  return Array.from({ length: n }, (_, i) => {
    const base = start + ((end - start) * i) / Math.max(n - 1, 1);
    return Math.max(0, Math.round(base + (rand() - 0.5) * 2 * noise));
  });
};

const KPI_SHAPE: Record<
  Period,
  Record<KpiMetric['key'], [value: number, delta: number]>
> = {
  '7d': {
    activeStudents: [1284, 3.2],
    ongoingClasses: [46, 4.5],
    attempts: [612, 8.1],
    pendingGrading: [37, -12.4],
    avgBand: [6.4, 1.6],
  },
  '30d': {
    activeStudents: [1284, 9.8],
    ongoingClasses: [46, 12.2],
    attempts: [2548, 14.6],
    pendingGrading: [37, 5.7],
    avgBand: [6.4, 3.2],
  },
  '90d': {
    activeStudents: [1284, 21.4],
    ongoingClasses: [46, 17.9],
    attempts: [7310, 26.3],
    pendingGrading: [37, -18.2],
    avgBand: [6.4, 4.9],
  },
};

const buildKpis = (period: Period): KpiMetric[] => {
  const n = POINTS[period];
  const s = KPI_SHAPE[period];
  const prev = (v: number, d: number) => v / (1 + d / 100);
  return [
    {
      key: 'activeStudents',
      value: s.activeStudents[0],
      deltaPct: s.activeStudents[1],
      higherIsBetter: true,
      trend: series(n, prev(...s.activeStudents), s.activeStudents[0], 6, 3),
    },
    {
      key: 'ongoingClasses',
      value: s.ongoingClasses[0],
      deltaPct: s.ongoingClasses[1],
      higherIsBetter: true,
      trend: series(n, prev(...s.ongoingClasses), s.ongoingClasses[0], 1, 7),
    },
    {
      key: 'attempts',
      value: s.attempts[0],
      deltaPct: s.attempts[1],
      higherIsBetter: true,
      trend: series(n, 70, 95, 8, 11),
    },
    {
      key: 'pendingGrading',
      value: s.pendingGrading[0],
      deltaPct: s.pendingGrading[1],
      higherIsBetter: false,
      trend: series(n, prev(...s.pendingGrading), s.pendingGrading[0], 2, 19),
    },
    {
      key: 'avgBand',
      value: s.avgBand[0],
      deltaPct: s.avgBand[1],
      higherIsBetter: true,
      trend: series(n, 60, 64, 1, 23).map((v) => v / 10),
    },
  ];
};

// Anchored to now so the demo always shows done, live and upcoming sessions
const slot = (offsetMinutes: number) => {
  const now = dayjs();
  const quarter = now.minute(Math.floor(now.minute() / 15) * 15).second(0);
  return quarter.add(offsetMinutes, 'minute').toISOString();
};
const ago = (amount: number, unit: 'minute' | 'hour' | 'day') =>
  dayjs().subtract(amount, unit).toISOString();

const SESSIONS: DashboardData['sessions'] = [
  {
    id: 's1',
    start: slot(-240),
    end: slot(-150),
    classCode: 'IE-F-0912',
    className: 'IELTS Foundation A',
    course: 'IELTS Foundation 4.0–5.0',
    campus: 'District 1',
    deliveryMode: DeliveryMode.OFFLINE,
    teacher: 'Nguyen Minh Anh',
    room: 'R.203',
  },
  {
    id: 's2',
    start: slot(-120),
    end: slot(-30),
    classCode: 'IE-I-1004',
    className: 'IELTS Intensive 6.5+',
    course: 'IELTS Intensive 6.0–7.0',
    campus: null,
    deliveryMode: DeliveryMode.ONLINE,
    teacher: 'James Carter',
    room: null,
  },
  {
    id: 's3',
    start: slot(-45),
    end: slot(45),
    classCode: 'IE-W-1101',
    className: 'Writing Task 2 Clinic',
    course: 'IELTS Writing Mastery',
    campus: 'Thu Duc',
    deliveryMode: DeliveryMode.OFFLINE,
    teacher: 'Tran Thu Ha',
    room: 'Lab 1',
  },
  {
    id: 's4',
    start: slot(60),
    end: slot(150),
    classCode: 'IE-S-1015',
    className: 'Speaking Club Evening',
    course: 'IELTS Speaking Booster',
    campus: 'District 7',
    deliveryMode: DeliveryMode.OFFLINE,
    teacher: 'Emily Watson',
    room: 'R.101',
  },
  {
    id: 's5',
    start: slot(165),
    end: slot(255),
    classCode: 'IE-P-1020',
    className: 'IELTS Pre-Intermediate B',
    course: 'IELTS Pre-Intermediate 5.0–5.5',
    campus: null,
    deliveryMode: DeliveryMode.ONLINE,
    teacher: 'Le Quang Huy',
    room: null,
  },
];

const GRADING_QUEUE: DashboardData['gradingQueue'] = [
  {
    id: 'g1',
    student: 'Pham Gia Bao',
    test: 'Cambridge IELTS 18 – Test 2',
    skill: SkillType.WRITING,
    submittedAt: ago(3, 'day'),
  },
  {
    id: 'g2',
    student: 'Vo Ngoc Lan',
    test: 'Mock Test – November',
    skill: SkillType.SPEAKING,
    submittedAt: ago(2, 'day'),
  },
  {
    id: 'g3',
    student: 'Hoang Duc Tri',
    test: 'Cambridge IELTS 17 – Test 4',
    skill: SkillType.WRITING,
    submittedAt: ago(30, 'hour'),
  },
  {
    id: 'g4',
    student: 'Dang Mai Phuong',
    test: 'Mock Test – November',
    skill: SkillType.WRITING,
    submittedAt: ago(9, 'hour'),
  },
  {
    id: 'g5',
    student: 'Bui Thanh Long',
    test: 'Speaking Part 2 Drill',
    skill: SkillType.SPEAKING,
    submittedAt: ago(4, 'hour'),
  },
];

const CAMPUS_CAPACITY: DashboardData['campusCapacity'] = [
  { campus: 'District 1', enrolled: 342, capacity: 380 },
  { campus: 'District 7', enrolled: 268, capacity: 340 },
  { campus: 'Thu Duc', enrolled: 214, capacity: 300 },
  { campus: 'Binh Thanh', enrolled: 131, capacity: 240 },
  { campus: 'Online', enrolled: 329, capacity: 400 },
];

const ACTIVITY: DashboardData['activity'] = [
  {
    id: 'a1',
    type: 'attemptSubmitted',
    actor: 'Bui Thanh Long',
    target: 'Speaking Part 2 Drill',
    at: ago(4, 'minute'),
  },
  {
    id: 'a2',
    type: 'sectionGraded',
    actor: 'Tran Thu Ha',
    target: 'Writing · Nguyen Bao Chau',
    at: ago(26, 'minute'),
  },
  {
    id: 'a3',
    type: 'enrollment',
    actor: 'Do Khanh Linh',
    target: 'IELTS Intensive 6.5+',
    at: ago(1, 'hour'),
  },
  {
    id: 'a4',
    type: 'classCreated',
    actor: 'Admin',
    target: 'IE-F-1201 · IELTS Foundation C',
    at: ago(3, 'hour'),
  },
  {
    id: 'a5',
    type: 'sectionGraded',
    actor: 'James Carter',
    target: 'Speaking · Tran Quoc Viet',
    at: ago(5, 'hour'),
  },
  {
    id: 'a6',
    type: 'enrollment',
    actor: 'Ngo Thi Hong',
    target: 'Writing Task 2 Clinic',
    at: ago(8, 'hour'),
  },
];

const TOP_CLASSES: DashboardData['topClasses'] = [
  {
    code: 'IE-I-1004',
    name: 'IELTS Intensive 6.5+',
    avgBand: 7.1,
    completionPct: 94,
  },
  {
    code: 'IE-W-1101',
    name: 'Writing Task 2 Clinic',
    avgBand: 6.8,
    completionPct: 89,
  },
  {
    code: 'IE-S-1015',
    name: 'Speaking Club Evening',
    avgBand: 6.6,
    completionPct: 91,
  },
  {
    code: 'IE-P-1020',
    name: 'IELTS Pre-Intermediate B',
    avgBand: 5.9,
    completionPct: 86,
  },
  {
    code: 'IE-F-0912',
    name: 'IELTS Foundation A',
    avgBand: 5.4,
    completionPct: 82,
  },
];

const NEW_STUDENTS: DashboardData['newStudents'] = [
  {
    id: 'n1',
    name: 'Do Khanh Linh',
    campus: 'Online',
    joinedAt: ago(1, 'hour'),
  },
  {
    id: 'n2',
    name: 'Ngo Thi Hong',
    campus: 'Thu Duc',
    joinedAt: ago(8, 'hour'),
  },
  {
    id: 'n3',
    name: 'Truong Minh Khoa',
    campus: 'District 1',
    joinedAt: ago(1, 'day'),
  },
  {
    id: 'n4',
    name: 'Ly Bao Ngoc',
    campus: 'District 7',
    joinedAt: ago(2, 'day'),
  },
];

const buildSignups = (period: Period) => {
  const n = POINTS[period];
  const unit = STEP[period];
  const counts =
    unit === 'week' ? series(n, 38, 62, 5, 31) : series(n, 5, 9, 2, 37);
  return counts.map((count, i) => ({
    date: dayjs()
      .subtract(n - 1 - i, unit)
      .format('YYYY-MM-DD'),
    count,
  }));
};

export const getDashboardMock = (period: Period): DashboardData => ({
  kpis: buildKpis(period),
  sessions: SESSIONS,
  gradingQueue: GRADING_QUEUE,
  campusCapacity: CAMPUS_CAPACITY,
  activity: ACTIVITY,
  topClasses: TOP_CLASSES,
  signups: buildSignups(period),
  newStudents: NEW_STUDENTS,
});
