import { useQuery } from '@tanstack/react-query';

import type { EnrollmentState } from '@/types/enrollment';

import { EMPTY_LIST } from '@/constants/common';
import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { enrollmentApi } from '@/services/apis';

const useGetClassEnrollments = (classId: string, state?: EnrollmentState) => {
  const query = useQuery({
    queryKey: [REACT_QUERY_KEYS.ENROLLMENT.BY_CLASS, classId, state],
    queryFn: () => enrollmentApi.listByClass(classId, state),
  });
  return { ...query, data: query.data ?? EMPTY_LIST };
};

export default useGetClassEnrollments;
