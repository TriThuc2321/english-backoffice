import * as yup from 'yup';

import { Gender, Status, type EditableStatus } from '@/types/common';
import { GuardianRelationship } from '@/types/student';

import { VALIDATION_MESSAGE } from './message';

const guardianSchema = yup.object().shape({
  guardianId: yup.string().defined(),
  fullName: yup
    .string()
    .defined()
    .max(255)
    .when('guardianId', {
      is: (id: string) => !id,
      then: (schema) => schema.required(VALIDATION_MESSAGE.REQUIRED),
    }),
  phone: yup
    .string()
    .defined()
    .max(20)
    .when('guardianId', {
      is: (id: string) => !id,
      then: (schema) => schema.required(VALIDATION_MESSAGE.REQUIRED),
    }),
  email: yup
    .string()
    .email(VALIDATION_MESSAGE.INVALID_EMAIL)
    .defined()
    .default(''),
  relationship: yup
    .mixed<GuardianRelationship>()
    .oneOf(Object.values(GuardianRelationship))
    .required(VALIDATION_MESSAGE.REQUIRED),
  isPrimary: yup.boolean().required(),
});

export const createEditStudentSchema = yup.object().shape({
  code: yup
    .string()
    .defined()
    .max(50)
    .matches(/^[A-Z0-9_]*$/, 'Code must be uppercase letters, digits or "_"'),
  firstName: yup.string().required(VALIDATION_MESSAGE.REQUIRED).max(255),
  lastName: yup.string().defined().max(255),
  dateOfBirth: yup.string().defined(),
  gender: yup
    .mixed<Gender>()
    .oneOf(Object.values(Gender))
    .nullable()
    .optional(),
  phone: yup.string().defined().max(20),
  email: yup
    .string()
    .email(VALIDATION_MESSAGE.INVALID_EMAIL)
    .defined()
    .default(''),
  homeCampusId: yup.string().defined(),
  note: yup.string().defined().max(5000),
  status: yup
    .mixed<EditableStatus>()
    .oneOf([Status.ACTIVE, Status.INACTIVE])
    .optional(),
  guardians: yup
    .array()
    .of(guardianSchema)
    .defined()
    .test(
      'one-primary',
      VALIDATION_MESSAGE.ONE_PRIMARY_GUARDIAN,
      (list) => (list ?? []).filter((g) => g.isPrimary).length <= 1,
    ),
});

export type CreateEditStudentFormData = yup.InferType<
  typeof createEditStudentSchema
>;
