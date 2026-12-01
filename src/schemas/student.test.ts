import { describe, expect, it } from 'vitest';

import { GuardianRelationship } from '@/types/student';

import { createEditStudentSchema } from './student';

const newGuardian = {
  guardianId: '',
  fullName: 'Lan',
  phone: '0901234567',
  email: '',
  relationship: GuardianRelationship.MOTHER,
  isPrimary: false,
};

const base = {
  code: '',
  firstName: 'An',
  lastName: '',
  dateOfBirth: '',
  gender: null,
  phone: '',
  email: '',
  homeCampusId: '',
  note: '',
  guardians: [newGuardian],
};

const valid = (value: unknown) => createEditStudentSchema.isValid(value);

describe('createEditStudentSchema', () => {
  it('accepts a valid student', async () => {
    await expect(valid(base)).resolves.toBe(true);
  });

  it('requires firstName', async () => {
    await expect(valid({ ...base, firstName: '' })).resolves.toBe(false);
  });

  it('accepts zero guardians', async () => {
    await expect(valid({ ...base, guardians: [] })).resolves.toBe(true);
  });

  it('requires fullName and phone on a new guardian', async () => {
    await expect(
      valid({ ...base, guardians: [{ ...newGuardian, fullName: '' }] }),
    ).resolves.toBe(false);
    await expect(
      valid({ ...base, guardians: [{ ...newGuardian, phone: '' }] }),
    ).resolves.toBe(false);
  });

  it('caps a guardian phone at 20 characters', async () => {
    await expect(
      valid({
        ...base,
        guardians: [{ ...newGuardian, phone: '1'.repeat(21) }],
      }),
    ).resolves.toBe(false);
  });

  it('does not require name or phone on a linked guardian', async () => {
    await expect(
      valid({
        ...base,
        guardians: [
          { ...newGuardian, guardianId: 'g1', fullName: '', phone: '' },
        ],
      }),
    ).resolves.toBe(true);
  });

  it('rejects two primary guardians', async () => {
    await expect(
      valid({
        ...base,
        guardians: [
          { ...newGuardian, isPrimary: true },
          { ...newGuardian, guardianId: 'g1', isPrimary: true },
        ],
      }),
    ).resolves.toBe(false);
  });

  it('rejects a malformed email', async () => {
    await expect(valid({ ...base, email: 'nope' })).resolves.toBe(false);
    await expect(
      valid({ ...base, guardians: [{ ...newGuardian, email: 'nope' }] }),
    ).resolves.toBe(false);
  });
});
