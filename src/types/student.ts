import type { Audit, EditableStatus, Params, Response, Status } from './common';

import { Gender } from './common';

export { Gender };

export enum GuardianRelationship {
  FATHER = 'FATHER',
  MOTHER = 'MOTHER',
  OTHER = 'OTHER',
}

export type StudentGuardian = {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  relationship: GuardianRelationship;
  isPrimary: boolean;
};

export type Student = {
  id: string;
  code: string;
  firstName: string;
  lastName: string | null;
  dateOfBirth: string | null;
  gender: Gender | null;
  phone: string | null;
  email: string | null;
  note: string | null;
  status: Status;
  hasAccount: boolean;
  homeCampus: { id: string; code: string; name: string } | null;
  guardians: StudentGuardian[];
  auditMetadata?: Audit;
};

export type GetStudentsParams = Params &
  Partial<{
    homeCampusId: string;
    classId: string;
    status: EditableStatus;
  }>;

export type GetStudentsResponse = Response<Student[]>;

export type GuardianInput = {
  guardianId?: string;
  fullName?: string;
  phone?: string;
  email?: string | null;
  relationship: GuardianRelationship;
  isPrimary?: boolean;
};

export type CreateStudentPayload = {
  code?: string;
  firstName: string;
  lastName?: string | null;
  dateOfBirth?: string | null;
  gender?: Gender | null;
  phone?: string | null;
  email?: string | null;
  homeCampusId?: string | null;
  note?: string | null;
  guardians?: GuardianInput[];
};

export type EditStudentPayload = Partial<CreateStudentPayload> & {
  id: string;
  status?: EditableStatus;
};
