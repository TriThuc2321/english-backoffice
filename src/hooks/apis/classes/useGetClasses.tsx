import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { GetClassesParams } from '@/types/class';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { classApi } from '@/services/apis';

const useGetClasses = (params: GetClassesParams, enabled = true) =>
  useQuery({
    queryKey: [REACT_QUERY_KEYS.CLASS.LIST, params],
    queryFn: () => classApi.getAll(params),
    placeholderData: keepPreviousData,
    enabled,
  });

export default useGetClasses;
