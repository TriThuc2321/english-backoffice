import { useQuery } from '@tanstack/react-query';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { classApi } from '@/services/apis';

const useGetClassById = (id: string) =>
  useQuery({
    queryKey: [REACT_QUERY_KEYS.CLASS.BY_ID, id],
    queryFn: () => classApi.getById(id),
    enabled: !!id,
  });

export default useGetClassById;
