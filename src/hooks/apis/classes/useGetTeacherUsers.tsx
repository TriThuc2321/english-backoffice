import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { User } from '@/types/user';

import { EMPTY_LIST } from '@/constants/common';
import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { roleApi, userApi } from '@/services/apis';
import { Status } from '@/types/common';

const TEACHER_ROLE_CODE = 'TEACHER';

const useGetTeacherUsers = (search: string) => {
  const rolesParams = { search: TEACHER_ROLE_CODE, take: 50 };
  const { data: roles, isLoading: isLoadingRoles } = useQuery({
    queryKey: [REACT_QUERY_KEYS.ROLE.LIST, rolesParams],
    queryFn: () => roleApi.getAll(rolesParams),
    staleTime: Infinity,
  });
  const roleId = roles?.data?.find((r) => r.code === TEACHER_ROLE_CODE)?.id;

  const usersParams = {
    roleId,
    status: Status.ACTIVE as const,
    search: search || undefined,
    take: 20,
  };
  const { data: users, isLoading: isLoadingUsers } = useQuery({
    queryKey: [REACT_QUERY_KEYS.USER.LIST, usersParams],
    queryFn: () => userApi.getAll(usersParams),
    enabled: roleId != null,
    placeholderData: keepPreviousData,
  });

  return {
    data: (users?.data ?? EMPTY_LIST) as User[],
    isLoading: isLoadingRoles || (roleId != null && isLoadingUsers),
  };
};

export default useGetTeacherUsers;
