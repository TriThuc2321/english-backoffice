import * as yup from 'yup';

import { ClassState, ClassTeacherRole, DeliveryMode } from '@/types/class';

import { VALIDATION_MESSAGE } from './message';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const scheduleSchema = yup.object().shape({
  weekday: yup
    .number()
    .integer()
    .min(1)
    .max(7)
    .required(VALIDATION_MESSAGE.REQUIRED),
  startTime: yup
    .string()
    .required(VALIDATION_MESSAGE.REQUIRED)
    .matches(TIME, VALIDATION_MESSAGE.INVALID_TIME),
  endTime: yup
    .string()
    .required(VALIDATION_MESSAGE.REQUIRED)
    .matches(TIME, VALIDATION_MESSAGE.INVALID_TIME)
    .test(
      'after-start',
      VALIDATION_MESSAGE.END_TIME_AFTER_START,
      function (endTime) {
        const { startTime } = this.parent as { startTime?: string };
        return !startTime || !endTime || endTime > startTime;
      },
    ),
});

const teacherSchema = yup.object().shape({
  teacherId: yup.string().required(VALIDATION_MESSAGE.REQUIRED),
  role: yup
    .mixed<ClassTeacherRole>()
    .oneOf(Object.values(ClassTeacherRole))
    .required(VALIDATION_MESSAGE.REQUIRED),
  label: yup.string().defined(),
});

export const createEditClassSchema = yup.object().shape({
  code: yup
    .string()
    .required(VALIDATION_MESSAGE.REQUIRED)
    .max(50)
    .matches(/^[A-Z0-9_]+$/, 'Code must be uppercase letters, digits or "_"'),
  name: yup.string().required(VALIDATION_MESSAGE.REQUIRED).max(255),
  courseId: yup.string().required(VALIDATION_MESSAGE.REQUIRED),
  deliveryMode: yup
    .mixed<DeliveryMode>()
    .oneOf(Object.values(DeliveryMode))
    .required(VALIDATION_MESSAGE.REQUIRED),
  campusId: yup
    .string()
    .defined()
    .when('deliveryMode', {
      is: DeliveryMode.OFFLINE,
      then: (schema) => schema.required(VALIDATION_MESSAGE.REQUIRED),
    }),
  startDate: yup.string().required(VALIDATION_MESSAGE.REQUIRED),
  endDate: yup
    .string()
    .defined()
    .test(
      'after-start',
      VALIDATION_MESSAGE.END_DATE_AFTER_START,
      function (endDate) {
        const { startDate } = this.parent as { startDate?: string };
        return !startDate || !endDate || endDate >= startDate;
      },
    ),
  capacity: yup.number().integer().min(1).nullable().defined(),
  state: yup.mixed<ClassState>().oneOf(Object.values(ClassState)).optional(),
  note: yup.string().defined().max(5000),
  schedules: yup.array().of(scheduleSchema).defined(),
  teachers: yup
    .array()
    .of(teacherSchema)
    .defined()
    .test(
      'one-main',
      VALIDATION_MESSAGE.ONE_MAIN_TEACHER,
      (list) =>
        (list ?? []).filter((t) => t.role === ClassTeacherRole.MAIN).length <=
        1,
    )
    .test('unique-teacher', VALIDATION_MESSAGE.TEACHER_UNIQUE, (list) => {
      const ids = (list ?? []).map((t) => t.teacherId).filter(Boolean);
      return new Set(ids).size === ids.length;
    }),
});

export type CreateEditClassFormData = yup.InferType<
  typeof createEditClassSchema
>;
