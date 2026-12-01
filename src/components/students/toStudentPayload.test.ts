import { describe, expect, it } from 'vitest';

import type { CreateEditStudentFormData } from '@/schemas/student';
import type { Student, StudentGuardian } from '@/types/student';

import { Status } from '@/types/common';
import { GuardianRelationship } from '@/types/student';

import {
  findGuardiansByPhone,
  toEditStudentPayload,
  toStudentFormValues,
  toStudentPayload,
} from './toStudentPayload';

const base: CreateEditStudentFormData = {
  code: '',
  firstName: 'An',
  lastName: '',
  dateOfBirth: '2018-05-01',
  gender: null,
  phone: '',
  email: '',
  homeCampusId: '',
  note: '',
  guardians: [],
};

describe('toStudentPayload', () => {
  it('keeps guardianId for linked guardians', () => {
    const payload = toStudentPayload({
      ...base,
      guardians: [
        {
          guardianId: 'g1',
          fullName: 'Lan',
          phone: '0901',
          email: '',
          relationship: GuardianRelationship.MOTHER,
          isPrimary: true,
        },
        {
          guardianId: '',
          fullName: 'Minh',
          phone: '0902',
          email: '',
          relationship: GuardianRelationship.FATHER,
          isPrimary: false,
        },
      ],
    });
    expect(payload.guardians).toEqual([
      { guardianId: 'g1', relationship: 'MOTHER', isPrimary: true },
      {
        fullName: 'Minh',
        phone: '0902',
        email: null,
        relationship: 'FATHER',
        isPrimary: false,
      },
    ]);
  });

  it('sends empty optional fields as null and omits an empty code', () => {
    const payload = toStudentPayload({ ...base, phone: '', dateOfBirth: '' });
    expect(payload).toMatchObject({ phone: null, dateOfBirth: null });
    expect(payload.code).toBeUndefined();
  });
});

const guardian = (id: string, phone: string): StudentGuardian => ({
  id,
  fullName: `G ${id}`,
  phone,
  email: null,
  relationship: GuardianRelationship.MOTHER,
  isPrimary: true,
});

const student = (id: string, guardians: StudentGuardian[]) =>
  ({ id, guardians }) as Student;

describe('findGuardiansByPhone', () => {
  const shared = guardian('g1', '0901234567');
  const students = [
    student('s1', [shared]),
    student('s2', [shared, guardian('g2', '0987654321')]),
  ];

  it('returns a guardian shared by siblings once', () => {
    expect(findGuardiansByPhone(students, '0901')).toEqual([shared]);
  });

  it('excludes guardians whose phone does not match', () => {
    expect(
      findGuardiansByPhone(students, '0901').map((g) => g.id),
    ).not.toContain('g2');
    expect(findGuardiansByPhone(students, '0555')).toEqual([]);
  });
});

describe('findGuardiansByPhone digits matching', () => {
  it('ignores spaces and punctuation in the query and the phone', () => {
    const g = guardian('g1', '090.123 4567');
    expect(findGuardiansByPhone([student('s1', [g])], '090 123')).toEqual([g]);
  });
});

describe('toEditStudentPayload', () => {
  const lan = guardian('g1', '0901');
  const minh = { ...guardian('g2', '0902'), isPrimary: false };
  const existing = {
    id: 's1',
    code: 'HV000001',
    firstName: 'An',
    lastName: null,
    dateOfBirth: null,
    gender: null,
    phone: null,
    email: null,
    note: null,
    status: Status.ACTIVE,
    hasAccount: false,
    homeCampus: null,
    guardians: [lan],
  } as Student;

  it('omits guardians when untouched', () => {
    const payload = toEditStudentPayload(
      toStudentFormValues(existing),
      existing,
      {},
    );
    expect(payload).toEqual({ id: 's1' });
  });

  it('sends an empty array when the last guardian is removed', () => {
    const values = { ...toStudentFormValues(existing), guardians: [] };
    expect(toEditStudentPayload(values, existing, {}).guardians).toEqual([]);
  });

  it('sends linked guardians as ids only', () => {
    const values = toStudentFormValues({
      ...existing,
      guardians: [lan, minh],
    });
    expect(toEditStudentPayload(values, existing, {}).guardians).toEqual([
      { guardianId: 'g1', relationship: 'MOTHER', isPrimary: true },
      { guardianId: 'g2', relationship: 'MOTHER', isPrimary: false },
    ]);
  });

  it('sends only the changed scalar fields', () => {
    const values = { ...toStudentFormValues(existing), firstName: 'Binh' };
    expect(toEditStudentPayload(values, existing, { firstName: true })).toEqual(
      { id: 's1', firstName: 'Binh' },
    );
  });
});
