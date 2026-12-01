import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { User } from '@/types/user';

import { useCan } from '@/configs/casl/can.config';
import { EMPTY_LIST } from '@/constants/common';
import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { roleApi, userApi } from '@/services/apis';
import { PermissionAction, SubjectName } from '@/types/auth';
import { Status } from '@/types/common';

const TEACHER_ROLE_CODE = 'TEACHER';

export const useCanReadTeacherUsers = () => {
  const ability = useCan();
  return (
    ability.can(PermissionAction.Read, SubjectName.Roles) &&
    ability.can(PermissionAction.Read, SubjectName.Users)
  );
};

const useGetTeacherUsers = (search: string) => {
  const canRead = useCanReadTeacherUsers();
  const rolesParams = { search: TEACHER_ROLE_CODE, take: 50 };
  const { data: roles, isLoading: isLoadingRoles } = useQuery({
    queryKey: [REACT_QUERY_KEYS.ROLE.LIST, rolesParams],
    queryFn: () => roleApi.getAll(rolesParams),
    staleTime: Infinity,
    enabled: canRead,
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
    enabled: canRead && roleId != null,
    placeholderData: keepPreviousData,
  });

  if (!canRead)
    return {
      data: EMPTY_LIST as User[],
      isLoading: false,
      isUnavailable: true,
    };

  return {
    data: (users?.data ?? EMPTY_LIST) as User[],
    isLoading: isLoadingRoles || (roleId != null && isLoadingUsers),
    isUnavailable: false,
  };
};

export default useGetTeacherUsers;
