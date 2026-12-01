import type { User } from './user';

export enum ThemeMode {
  LIGHT = 'light',
  DARK = 'dark',
  SYSTEM = 'system',
}

export enum SortDirection {
  ASC = 'ascending',
  DESC = 'descending',
}

export enum Provider {
  GOOGLE = 'google',
  FACEBOOK = 'facebook',
  LOCAL = 'local',
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export type CookieStoreObj = {
  name: string;
  value: string;
};

export type Metadata = Partial<{
  page: number;
  take: number;
  totalCount: number;
}>;

export type Params = Partial<{
  page: number;
  take: number;
  search: string;
  sort: string;
  direction: SortDirection;
}>;

export type Response<T> = Partial<{
  data: T;
  meta: Metadata;
}>;

export type Nullable<T> = T | null;

export type Audit = Partial<{
  createdAt: string;
  createdById: string;
  createdBy: User;
  updatedAt: string;
  updatedById: string;
  updatedBy: User;
  deletedAt: string;
  deletedById: string;
}>;

export type Message = Partial<{
  message: string;
  statusCode: number;
}>;

export type Color =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning';

export type Placement =
  | 'top'
  | 'top-end'
  | 'top-start'
  | 'right'
  | 'right-end'
  | 'right-start'
  | 'bottom'
  | 'bottom-end'
  | 'bottom-start'
  | 'left'
  | 'left-end'
  | 'left-start';

export enum DurationUnit {
  DAY = 'day',
  HOUR = 'hour',
  WEEK = 'week',
  MONTH = 'month',
}

export enum FileType {
  IMAGE = 'image',
  DOC = 'doc',
  PDF = 'pdf',
}

export interface IGetDisplayRange {
  page?: number;
  itemsLength: number;
  total: number;
  take?: number;
}

export enum MarkedBy {
  ALPHABET = 'ALPHABET',
  NUMBER = 'NUMBER',
  NONE = 'NONE',
}

export enum Status {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  DELETED = 'DELETED',
}

export type EditableStatus = Status.ACTIVE | Status.INACTIVE;

export enum TestType {
  PRACTICE_TEST = 'PRACTICE_TEST',
  FULL_TEST = 'FULL_TEST',
}

// Rejection body of the axios interceptor (ErrorResponseDto)
export type ApiError = Partial<{
  message: string | string[];
  statusCode: number;
  error: string;
  code: string;
}>;

export type DeleteResult = { deleted: number };

export enum WarningCode {
  CLASS_FULL = 'CLASS_FULL',
  TEACHER_OVERLAP = 'TEACHER_OVERLAP',
}

export type ApiWarning = { code: WarningCode; message: string };
