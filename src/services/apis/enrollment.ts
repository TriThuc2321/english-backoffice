import type {
  CloseEnrollmentPayload,
  EnrollStudentPayload,
  Enrollment,
  EnrollmentResult,
  EnrollmentState,
  TransferEnrollmentPayload,
} from '@/types/enrollment';

import axiosInstance from '@/services/axios-instance';

const enrollmentApi = {
  listByClass: (
    classId: string,
    state?: EnrollmentState,
  ): Promise<Enrollment[]> =>
    axiosInstance.get(`/classes/${classId}/enrollments`, {
      params: state ? { state } : undefined,
    }),
  listByStudent: (studentId: string): Promise<Enrollment[]> =>
    axiosInstance.get(`/students/${studentId}/enrollments`),
  enroll: ({
    classId,
    ...payload
  }: EnrollStudentPayload): Promise<EnrollmentResult> =>
    axiosInstance.post(`/classes/${classId}/enrollments`, payload),
  transfer: ({
    id,
    ...payload
  }: TransferEnrollmentPayload): Promise<EnrollmentResult> =>
    axiosInstance.post(`/enrollments/${id}/transfer`, payload),
  close: ({ id, ...payload }: CloseEnrollmentPayload): Promise<Enrollment> =>
    axiosInstance.patch(`/enrollments/${id}`, payload),
};

export default enrollmentApi;
