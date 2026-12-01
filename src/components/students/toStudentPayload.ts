import type { CreateEditStudentFormData } from '@/schemas/student';
import type {
  CreateStudentPayload,
  GuardianInput,
  Student,
  StudentGuardian,
} from '@/types/student';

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
  const query = phone.trim();
  if (!query) return [];
  const found = new Map<string, StudentGuardian>();
  students.forEach((student) =>
    student.guardians.forEach((guardian) => {
      if (guardian.phone.includes(query) && !found.has(guardian.id))
        found.set(guardian.id, guardian);
    }),
  );
  return [...found.values()];
};
