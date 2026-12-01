import { describe, expect, it } from 'vitest';

import { ClassTeacherRole, DeliveryMode } from '@/types/class';

import type { CreateEditClassFormData } from './class';

import { createEditClassSchema } from './class';

const base: CreateEditClassFormData = {
  code: 'Q1_MOVERS3_2612',
  name: 'Movers 3',
  courseId: 'course-1',
  deliveryMode: DeliveryMode.OFFLINE,
  campusId: 'campus-1',
  startDate: '2026-12-01',
  endDate: '2027-01-31',
  capacity: 12,
  note: '',
  schedules: [{ weekday: 2, startTime: '18:00', endTime: '19:30' }],
  teachers: [
    { teacherId: 't1', role: ClassTeacherRole.MAIN, label: 'Lan' },
    { teacherId: 't2', role: ClassTeacherRole.ASSISTANT, label: 'Minh' },
  ],
};

const isValid = (values: Partial<CreateEditClassFormData>) =>
  createEditClassSchema.isValid({ ...base, ...values });

describe('createEditClassSchema', () => {
  it('accepts a valid class', async () => {
    await expect(isValid({})).resolves.toBe(true);
  });

  it('requires a campus for offline classes only', async () => {
    await expect(isValid({ campusId: '' })).resolves.toBe(false);
    await expect(
      isValid({ campusId: '', deliveryMode: DeliveryMode.ONLINE }),
    ).resolves.toBe(true);
  });

  it('rejects a schedule row ending at or before its start', async () => {
    await expect(
      isValid({
        schedules: [{ weekday: 2, startTime: '18:00', endTime: '18:00' }],
      }),
    ).resolves.toBe(false);
    await expect(
      isValid({
        schedules: [{ weekday: 2, startTime: '18:00', endTime: '17:30' }],
      }),
    ).resolves.toBe(false);
  });

  it('rejects an end date before the start date', async () => {
    await expect(isValid({ endDate: '2026-11-30' })).resolves.toBe(false);
    await expect(isValid({ endDate: '2026-12-01' })).resolves.toBe(true);
    await expect(isValid({ endDate: '' })).resolves.toBe(true);
  });

  it('rejects two main teachers', async () => {
    await expect(
      isValid({
        teachers: [
          { teacherId: 't1', role: ClassTeacherRole.MAIN, label: '' },
          { teacherId: 't2', role: ClassTeacherRole.MAIN, label: '' },
        ],
      }),
    ).resolves.toBe(false);
  });

  it('rejects the same teacher twice', async () => {
    await expect(
      isValid({
        teachers: [
          { teacherId: 't1', role: ClassTeacherRole.MAIN, label: '' },
          { teacherId: 't1', role: ClassTeacherRole.ASSISTANT, label: '' },
        ],
      }),
    ).resolves.toBe(false);
  });

  it('accepts an unlimited capacity and rejects zero', async () => {
    await expect(isValid({ capacity: null })).resolves.toBe(true);
    await expect(isValid({ capacity: 0 })).resolves.toBe(false);
  });

  it('rejects a weekday outside Monday to Sunday', async () => {
    await expect(
      isValid({
        schedules: [{ weekday: 8, startTime: '18:00', endTime: '19:30' }],
      }),
    ).resolves.toBe(false);
  });
});
