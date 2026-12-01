import { describe, expect, it } from 'vitest';

import type { CreateEditClassFormData } from '@/schemas/class';
import type { ClassItem } from '@/types/class';

import { ClassState, ClassTeacherRole, DeliveryMode } from '@/types/class';
import { Status } from '@/types/common';

import {
  toClassFormValues,
  toClassPayload,
  toEditClassSteps,
} from './toClassPayload';

const classFixture: ClassItem = {
  id: 'cls1',
  code: 'Q1_MOVERS3',
  name: 'Movers 3',
  deliveryMode: DeliveryMode.OFFLINE,
  startDate: '2026-12-01',
  endDate: null,
  capacity: null,
  state: ClassState.PLANNED,
  note: null,
  status: Status.ACTIVE,
  course: { id: 'co1', code: 'MOVERS_3', name: 'Movers 3', totalSessions: 48 },
  campus: { id: 'c1', code: 'Q1', name: 'Quận 1' },
  schedules: [{ weekday: 2, startTime: '18:00:00', endTime: '19:30:00' }],
  teachers: [
    {
      id: 't1',
      firstName: 'Lan',
      lastName: 'Nguyen',
      email: 'lan@example.com',
      role: ClassTeacherRole.MAIN,
    },
  ],
  activeEnrollmentCount: 0,
};

const form: CreateEditClassFormData = {
  code: 'Q1_MOVERS3',
  name: 'Movers 3',
  courseId: 'co1',
  deliveryMode: DeliveryMode.OFFLINE,
  campusId: 'c1',
  startDate: '2026-12-01',
  endDate: '',
  capacity: null,
  note: '',
  schedules: [],
  teachers: [],
};

describe('toClassFormValues', () => {
  it('trims schedule seconds when prefilling', () => {
    const values = toClassFormValues({
      ...classFixture,
      schedules: [{ weekday: 2, startTime: '18:00:00', endTime: '19:30:00' }],
    });
    expect(values.schedules).toEqual([
      { weekday: 2, startTime: '18:00', endTime: '19:30' },
    ]);
  });

  it('maps teachers to picker rows', () => {
    expect(toClassFormValues(classFixture).teachers).toEqual([
      { teacherId: 't1', role: ClassTeacherRole.MAIN, label: 'Lan Nguyen' },
    ]);
  });
});

describe('toClassPayload', () => {
  it('drops the campus for online classes', () => {
    expect(
      toClassPayload({
        ...form,
        deliveryMode: DeliveryMode.ONLINE,
        campusId: 'c1',
      }).campusId,
    ).toBeNull();
  });

  it('sends empty optional fields as null and teachers without labels', () => {
    const payload = toClassPayload({
      ...form,
      teachers: [
        { teacherId: 't1', role: ClassTeacherRole.MAIN, label: 'Lan' },
      ],
    });
    expect(payload).toMatchObject({
      endDate: null,
      note: null,
      capacity: null,
    });
    expect(payload.teachers).toEqual([
      { teacherId: 't1', role: ClassTeacherRole.MAIN },
    ]);
  });
});

describe('toEditClassSteps', () => {
  it('skips every request when nothing changed', () => {
    expect(
      toEditClassSteps(toClassFormValues(classFixture), classFixture, {}),
    ).toEqual({ patch: null, schedules: null, teachers: null });
  });

  it('sends only the changed scalars', () => {
    const values = {
      ...toClassFormValues(classFixture),
      name: 'Movers 3B',
      state: ClassState.FINISHED,
    };
    expect(
      toEditClassSteps(values, classFixture, { name: true, state: true }).patch,
    ).toEqual({ id: 'cls1', name: 'Movers 3B', state: ClassState.FINISHED });
  });

  it('clears the campus when switching to online', () => {
    const values = {
      ...toClassFormValues(classFixture),
      deliveryMode: DeliveryMode.ONLINE,
      campusId: '',
    };
    expect(
      toEditClassSteps(values, classFixture, {
        deliveryMode: true,
        campusId: true,
      }).patch,
    ).toEqual({
      id: 'cls1',
      deliveryMode: DeliveryMode.ONLINE,
      campusId: null,
    });
  });

  it('replaces schedules with an empty list when the last row is removed', () => {
    const values = { ...toClassFormValues(classFixture), schedules: [] };
    expect(toEditClassSteps(values, classFixture, {}).schedules).toEqual([]);
  });

  it('replaces teachers only when they changed', () => {
    const values = {
      ...toClassFormValues(classFixture),
      teachers: [
        { teacherId: 't1', role: ClassTeacherRole.ASSISTANT, label: 'Lan' },
      ],
    };
    const steps = toEditClassSteps(values, classFixture, {});
    expect(steps.teachers).toEqual([
      { teacherId: 't1', role: ClassTeacherRole.ASSISTANT },
    ]);
    expect(steps.schedules).toBeNull();
  });
});
