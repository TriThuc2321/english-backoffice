import type { DeliveryMode } from '@/types/class';
import type { SkillType } from '@/types/test';

export type Period = '7d' | '30d' | '90d';

export type KpiKey =
  | 'activeStudents'
  | 'ongoingClasses'
  | 'attempts'
  | 'pendingGrading'
  | 'avgBand';

export type KpiMetric = {
  key: KpiKey;
  value: number;
  deltaPct: number;
  // pendingGrading going up is bad, so the delta tone flips
  higherIsBetter: boolean;
  trend: number[];
};

export type SessionItem = {
  id: string;
  start: string;
  end: string;
  classCode: string;
  className: string;
  course: string;
  campus: string | null;
  deliveryMode: DeliveryMode;
  teacher: string;
  room: string | null;
};

export type GradingQueueItem = {
  id: string;
  student: string;
  test: string;
  skill: SkillType.WRITING | SkillType.SPEAKING;
  submittedAt: string;
};

export type CampusCapacity = {
  campus: string;
  enrolled: number;
  capacity: number;
};

export type ActivityType =
  | 'enrollment'
  | 'attemptSubmitted'
  | 'sectionGraded'
  | 'classCreated';

export type ActivityEvent = {
  id: string;
  type: ActivityType;
  actor: string;
  target: string;
  at: string;
};

export type TopClass = {
  code: string;
  name: string;
  avgBand: number;
  completionPct: number;
};

export type NewStudent = {
  id: string;
  name: string;
  campus: string;
  joinedAt: string;
};

export type DashboardData = {
  kpis: KpiMetric[];
  sessions: SessionItem[];
  gradingQueue: GradingQueueItem[];
  campusCapacity: CampusCapacity[];
  activity: ActivityEvent[];
  topClasses: TopClass[];
  signups: { date: string; count: number }[];
  newStudents: NewStudent[];
};
