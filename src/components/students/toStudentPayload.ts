import type { CreateEditStudentFormData } from '@/schemas/student';
import type {
  CreateStudentPayload,
  EditStudentPayload,
  GuardianInput,
  Student,
  StudentGuardian,
} from '@/types/student';

import { Status } from '@/types/common';
import { dirtyPayload } from '@/utils/dirtyPayload';

const digitsOf = (value: string) => value.replace(/\D/g, '');

const orNull = (value: string | null | undefined) => value || null;

type GuardianFormData = CreateEditStudentFormData['guardians'][number];

const toGuardianInput = (g: GuardianFormData): GuardianInput =>
  g.guardianId
    ? {
        guardianId: g.guardianId,
        relationship: g.relationship,
        isPrimary: g.isPrimary,
      }
    : {
        fullName: g.fullName,
        phone: g.phone,
        email: orNull(g.email),
        relationship: g.relationship,
        isPrimary: g.isPrimary,
      };

export const toStudentPayload = (
  form: CreateEditStudentFormData,
): CreateStudentPayload => ({
  code: form.code || undefined,
  firstName: form.firstName,
  lastName: orNull(form.lastName),
  dateOfBirth: orNull(form.dateOfBirth),
  gender: form.gender ?? null,
  phone: orNull(form.phone),
  email: orNull(form.email),
  homeCampusId: orNull(form.homeCampusId),
  note: orNull(form.note),
  guardians: form.guardians.map(toGuardianInput),
});

export const findGuardiansByPhone = (
  students: Student[],
  phone: string,
): StudentGuardian[] => {
  const query = digitsOf(phone);
  if (!query) return [];
  const found = new Map<string, StudentGuardian>();
  students.forEach((student) =>
    student.guardians.forEach((guardian) => {
      if (digitsOf(guardian.phone).includes(query) && !found.has(guardian.id))
        found.set(guardian.id, guardian);
    }),
  );
  return [...found.values()];
};

export const toStudentFormValues = (
  student: Student,
): CreateEditStudentFormData => ({
  code: student.code,
  firstName: student.firstName,
  lastName: student.lastName ?? '',
  dateOfBirth: student.dateOfBirth ?? '',
  gender: student.gender,
  phone: student.phone ?? '',
  email: student.email ?? '',
  homeCampusId: student.homeCampus?.id ?? '',
  note: student.note ?? '',
  status: student.status === Status.INACTIVE ? Status.INACTIVE : Status.ACTIVE,
  guardians: student.guardians.map((g) => ({
    guardianId: g.id,
    fullName: g.fullName,
    phone: g.phone,
    email: g.email ?? '',
    relationship: g.relationship,
    isPrimary: g.isPrimary,
  })),
});

export const toEditStudentPayload = (
  values: CreateEditStudentFormData,
  student: Student,
  dirtyFields: Partial<Record<string, unknown>>,
): EditStudentPayload => {
  const { guardians, ...scalars } = toStudentPayload(values);
  const initialGuardians = toStudentPayload(
    toStudentFormValues(student),
  ).guardians;
  // PATCH replaces every guardian link, so send the array only when it changed.
  const guardiansChanged =
    JSON.stringify(guardians) !== JSON.stringify(initialGuardians);

  return {
    id: student.id,
    ...dirtyPayload(scalars, dirtyFields),
    ...(dirtyFields.status ? { status: values.status } : {}),
    ...(guardiansChanged ? { guardians } : {}),
  };
};
