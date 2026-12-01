import type {
  ClassItem,
  ClassMutationResult,
  CreateClassPayload,
  EditClassPayload,
  GetClassesParams,
  GetClassesResponse,
  ReplaceClassSchedulesPayload,
  ReplaceClassTeachersPayload,
} from '@/types/class';
import type { DeleteResult } from '@/types/common';

import axiosInstance from '@/services/axios-instance';

const classApi = {
  getAll: (params: GetClassesParams): Promise<GetClassesResponse> =>
    axiosInstance.get('/classes', { params }),
  getById: (id: string): Promise<ClassItem> =>
    axiosInstance.get(`/classes/${id}`),
  create: (payload: CreateClassPayload): Promise<ClassMutationResult> =>
    axiosInstance.post('/classes', payload),
  edit: ({ id, ...payload }: EditClassPayload): Promise<ClassItem> =>
    axiosInstance.patch(`/classes/${id}`, payload),
  delete: (ids: string[]): Promise<DeleteResult> =>
    axiosInstance.delete('/classes', { data: { ids } }),
  replaceSchedules: ({
    id,
    schedules,
  }: ReplaceClassSchedulesPayload): Promise<ClassMutationResult> =>
    axiosInstance.put(`/classes/${id}/schedules`, { schedules }),
  replaceTeachers: ({
    id,
    teachers,
  }: ReplaceClassTeachersPayload): Promise<ClassMutationResult> =>
    axiosInstance.put(`/classes/${id}/teachers`, { teachers }),
};

export default classApi;
