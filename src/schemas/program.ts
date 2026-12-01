import * as yup from 'yup';

import { Status, type EditableStatus } from '@/types/common';

import { VALIDATION_MESSAGE } from './message';

export const createEditProgramSchema = yup.object().shape({
  code: yup
    .string()
    .required(VALIDATION_MESSAGE.REQUIRED)
    .max(50)
    .matches(/^[A-Z0-9_]+$/, 'Code must be uppercase letters, digits or "_"'),
  name: yup.string().required(VALIDATION_MESSAGE.REQUIRED).max(255),
  description: yup.string().max(1000).optional(),
  sortOrder: yup.number().integer().min(0).optional(),
  status: yup
    .mixed<EditableStatus>()
    .oneOf([Status.ACTIVE, Status.INACTIVE])
    .optional(),
});

export type CreateEditProgramFormData = yup.InferType<
  typeof createEditProgramSchema
>;
