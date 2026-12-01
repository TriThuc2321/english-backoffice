import * as yup from 'yup';

import { Status, type EditableStatus } from '@/types/common';

import { VALIDATION_MESSAGE } from './message';

export const createEditLevelSchema = yup.object().shape({
  code: yup
    .string()
    .required(VALIDATION_MESSAGE.REQUIRED)
    .max(50)
    .matches(/^[A-Z0-9_]+$/, 'Code must be uppercase letters, digits or "_"'),
  name: yup.string().required(VALIDATION_MESSAGE.REQUIRED).max(255),
  sortOrder: yup.number().integer().min(0).optional(),
  minAge: yup.number().integer().min(0).max(99).nullable().optional(),
  maxAge: yup
    .number()
    .integer()
    .min(0)
    .max(99)
    .nullable()
    .optional()
    .when('minAge', ([minAge], schema) =>
      minAge != null
        ? schema.min(minAge, 'Must be greater than or equal to the min age')
        : schema,
    ),
  status: yup
    .mixed<EditableStatus>()
    .oneOf([Status.ACTIVE, Status.INACTIVE])
    .optional(),
});

export type CreateEditLevelFormData = yup.InferType<
  typeof createEditLevelSchema
>;
