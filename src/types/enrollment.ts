import type { ApiWarning } from './common';

export enum EnrollmentState {
  ACTIVE = 'ACTIVE',
  TRANSFERRED = 'TRANSFERRED',
  DROPPED = 'DROPPED',
  COMPLETED = 'COMPLETED',
}

export type EnrollmentClosingState =
  | EnrollmentState.DROPPED
  | EnrollmentState.COMPLETED;

export type Enrollment = {
  id: string;
  state: EnrollmentState;
  enrolledAt: string;
  endedAt: string | null;
  transferredToId: string | null;
  note: string | null;
  class: {
    id: string;
    code: string;
    name: string;
    course: { id: string; code: string; name: string };
  };
  student: {
    id: string;
    code: string;
    firstName: string;
    lastName: string | null;
  };
};

export type EnrollmentResult = {
  enrollment: Enrollment;
  warnings: ApiWarning[];
};

export type EnrollStudentPayload = {
  classId: string;
  studentId: string;
  enrolledAt?: string;
  note?: string | null;
};

export type TransferEnrollmentPayload = {
  id: string;
  classId: string;
  date?: string;
};

export type CloseEnrollmentPayload = {
  id: string;
  state: EnrollmentClosingState;
  endedAt?: string;
  note?: string | null;
};
