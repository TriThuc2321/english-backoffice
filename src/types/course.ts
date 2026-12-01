import type { Audit, EditableStatus, Params, Response, Status } from './common';

export type CourseLevel = {
  id: string;
  code: string;
  name: string;
  program: { id: string; code: string; name: string };
};

export type Course = {
  id: string;
  code: string;
  name: string;
  levelId: string;
  totalSessions: number | null;
  sessionsPerWeek: number | null;
  sessionMinutes: number | null;
  sortOrder: number;
  status: Status;
  level: CourseLevel;
  auditMetadata?: Audit;
};

export type GetCoursesParams = Params &
  Partial<{
    levelId: string;
    programId: string;
    status: EditableStatus;
  }>;

export type GetCoursesResponse = Response<Course[]>;

export type CreateCoursePayload = {
  levelId: string;
  code: string;
  name: string;
  totalSessions?: number | null;
  sessionsPerWeek?: number | null;
  sessionMinutes?: number | null;
  sortOrder?: number;
};

export type EditCoursePayload = Partial<
  Omit<CreateCoursePayload, 'levelId'>
> & {
  id: string;
  status?: EditableStatus;
};
