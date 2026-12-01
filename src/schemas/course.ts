import * as yup from 'yup';

import { Status, type EditableStatus } from '@/types/common';

import { VALIDATION_MESSAGE } from './message';

const sessionField = yup.number().integer().min(1).nullable().optional();

export const createEditCourseSchema = yup.object().shape({
  levelId: yup.string().uuid().required(VALIDATION_MESSAGE.REQUIRED),
  code: yup
    .string()
    .required(VALIDATION_MESSAGE.REQUIRED)
    .max(50)
    .matches(/^[A-Z0-9_]+$/, 'Code must be uppercase letters, digits or "_"'),
  name: yup.string().required(VALIDATION_MESSAGE.REQUIRED).max(255),
  totalSessions: sessionField,
  sessionsPerWeek: sessionField,
  sessionMinutes: sessionField,
  sortOrder: yup.number().integer().min(0).optional(),
  status: yup
    .mixed<EditableStatus>()
    .oneOf([Status.ACTIVE, Status.INACTIVE])
    .optional(),
});

export type CreateEditCourseFormData = yup.InferType<
  typeof createEditCourseSchema
>;
