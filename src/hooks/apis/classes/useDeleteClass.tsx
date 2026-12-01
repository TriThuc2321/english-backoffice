import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { classApi } from '@/services/apis';
import { errorMessage } from '@/utils/apiFeedback';

const useDeleteClass = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: classApi.delete,
    onSuccess: () => {
      toast.success(t('classes.toast.deleteSuccess'));
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CLASS.LIST],
      });
    },
    onError: (err) => {
      toast.danger(t('classes.toast.deleteError'), {
        description: errorMessage(err as ApiError, 'classes.toast.deleteError'),
      });
    },
  });
};

export default useDeleteClass;
