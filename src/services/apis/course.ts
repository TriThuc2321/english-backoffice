import type { DeleteResult } from '@/types/common';
import type {
  CreateCoursePayload,
  EditCoursePayload,
  GetCoursesParams,
  GetCoursesResponse,
  Course,
} from '@/types/course';

import axiosInstance from '@/services/axios-instance';

const courseApi = {
  getAll: (params: GetCoursesParams): Promise<GetCoursesResponse> =>
    axiosInstance.get('/courses', { params }),
  getById: (id: string): Promise<Course> => axiosInstance.get(`/courses/${id}`),
  create: (payload: CreateCoursePayload): Promise<Course> =>
    axiosInstance.post('/courses', payload),
  edit: ({ id, ...payload }: EditCoursePayload): Promise<Course> =>
    axiosInstance.patch(`/courses/${id}`, payload),
  delete: (ids: string[]): Promise<DeleteResult> =>
    axiosInstance.delete('/courses', { data: { ids } }),
};

export default courseApi;
