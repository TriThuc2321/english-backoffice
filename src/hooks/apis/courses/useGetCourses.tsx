import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { GetCoursesParams } from '@/types/course';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { courseApi } from '@/services/apis';

const useGetCourses = (
  params: GetCoursesParams,
  options?: { enabled?: boolean },
) =>
  useQuery({
    queryKey: [REACT_QUERY_KEYS.COURSE.LIST, params],
    queryFn: () => courseApi.getAll(params),
    placeholderData: keepPreviousData,
    enabled: options?.enabled,
  });

export default useGetCourses;
