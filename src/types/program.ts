import type { Audit, EditableStatus, Params, Response, Status } from './common';

export type Program = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  sortOrder: number;
  status: Status;
  auditMetadata?: Audit;
};

export type GetProgramsParams = Params &
  Partial<{
    status: EditableStatus;
  }>;

export type GetProgramsResponse = Response<Program[]>;

export type CreateProgramPayload = {
  code: string;
  name: string;
  description?: string | null;
  sortOrder?: number;
};

export type EditProgramPayload = Partial<CreateProgramPayload> & {
  id: string;
  status?: EditableStatus;
};
