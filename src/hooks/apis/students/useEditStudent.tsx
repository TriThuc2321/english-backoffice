import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { studentApi } from '@/services/apis';
import { errorMessage } from '@/utils/apiFeedback';

const useEditStudent = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: studentApi.edit,
    onSuccess: (_, { id }) => {
      toast.success(t('students.toast.updateSuccess'));
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STUDENT.BY_ID, id],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STUDENT.LIST],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.ENROLLMENT.BY_CLASS],
      });
    },
    onError: (err) => {
      toast.danger(t('students.toast.updateError'), {
        description: errorMessage(
          err as ApiError,
          'students.toast.updateError',
        ),
      });
    },
  });
};

export default useEditStudent;
