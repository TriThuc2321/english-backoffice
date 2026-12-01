import { useQuery } from '@tanstack/react-query';

import { EMPTY_LIST } from '@/constants/common';
import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { enrollmentApi } from '@/services/apis';

const useGetStudentEnrollments = (studentId: string) => {
  const query = useQuery({
    queryKey: [REACT_QUERY_KEYS.ENROLLMENT.BY_STUDENT, studentId],
    queryFn: () => enrollmentApi.listByStudent(studentId),
  });
  return { ...query, data: query.data ?? EMPTY_LIST };
};

export default useGetStudentEnrollments;
