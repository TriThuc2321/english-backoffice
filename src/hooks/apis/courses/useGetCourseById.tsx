import { useQuery } from '@tanstack/react-query';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { courseApi } from '@/services/apis';

const useGetCourseById = (id: string) =>
  useQuery({
    queryKey: [REACT_QUERY_KEYS.COURSE.BY_ID, id],
    queryFn: () => courseApi.getById(id),
    enabled: !!id,
  });

export default useGetCourseById;
