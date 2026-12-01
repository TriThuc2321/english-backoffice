import type { Audit, EditableStatus, Params, Response, Status } from './common';

export type LevelProgram = {
  id: string;
  code: string;
  name: string;
};

export type Level = {
  id: string;
  code: string;
  name: string;
  programId: string;
  minAge: number | null;
  maxAge: number | null;
  sortOrder: number;
  status: Status;
  program: LevelProgram;
  auditMetadata?: Audit;
};

export type GetLevelsParams = Params &
  Partial<{
    programId: string;
    status: EditableStatus;
  }>;

export type GetLevelsResponse = Response<Level[]>;

export type CreateLevelPayload = {
  programId: string;
  code: string;
  name: string;
  minAge?: number | null;
  maxAge?: number | null;
  sortOrder?: number;
};

export type EditLevelPayload = Partial<
  Omit<CreateLevelPayload, 'programId'>
> & {
  id: string;
  status?: EditableStatus;
};
