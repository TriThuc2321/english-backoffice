import type {
  ApiWarning,
  Audit,
  EditableStatus,
  Params,
  Response,
  Status,
} from './common';

export enum DeliveryMode {
  OFFLINE = 'OFFLINE',
  ONLINE = 'ONLINE',
}

export enum ClassState {
  PLANNED = 'PLANNED',
  ONGOING = 'ONGOING',
  FINISHED = 'FINISHED',
  CANCELLED = 'CANCELLED',
}

export enum ClassTeacherRole {
  MAIN = 'MAIN',
  ASSISTANT = 'ASSISTANT',
}

export type ClassSchedule = {
  weekday: number;
  startTime: string;
  endTime: string;
};

export type ClassTeacher = {
  id: string;
  firstName: string;
  lastName: string | null;
  email: string | null;
  role: ClassTeacherRole;
};

export type ClassItem = {
  id: string;
  code: string;
  name: string;
  deliveryMode: DeliveryMode;
  startDate: string;
  endDate: string | null;
  capacity: number | null;
  state: ClassState;
  note: string | null;
  status: Status;
  course: {
    id: string;
    code: string;
    name: string;
    totalSessions: number | null;
  };
  campus: { id: string; code: string; name: string } | null;
  schedules: ClassSchedule[];
  teachers: ClassTeacher[];
  activeEnrollmentCount: number;
  auditMetadata?: Audit;
};

export type ClassMutationResult = {
  class: ClassItem;
  warnings: ApiWarning[];
};

export type ClassTeacherInput = {
  teacherId: string;
  role: ClassTeacherRole;
};

export type CreateClassPayload = {
  code: string;
  name: string;
  courseId: string;
  campusId?: string | null;
  deliveryMode: DeliveryMode;
  startDate: string;
  endDate?: string | null;
  capacity?: number | null;
  note?: string | null;
  schedules?: ClassSchedule[];
  teachers?: ClassTeacherInput[];
};

export type EditClassPayload = Partial<
  Omit<CreateClassPayload, 'schedules' | 'teachers'>
> & {
  id: string;
  state?: ClassState;
  status?: EditableStatus;
};

export type ReplaceClassSchedulesPayload = {
  id: string;
  schedules: ClassSchedule[];
};

export type ReplaceClassTeachersPayload = {
  id: string;
  teachers: ClassTeacherInput[];
};

export type GetClassesParams = Params &
  Partial<{
    campusId: string;
    courseId: string;
    teacherId: string;
    state: ClassState;
    from: string;
    to: string;
    status: EditableStatus;
  }>;

export type GetClassesResponse = Response<ClassItem[]>;
