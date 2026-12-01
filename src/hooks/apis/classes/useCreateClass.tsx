import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { classApi } from '@/services/apis';
import { errorMessage, showWarnings } from '@/utils/apiFeedback';

const useCreateClass = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: classApi.create,
    onSuccess: (result) => {
      toast.success(t('classes.toast.createSuccess'));
      showWarnings(result.warnings ?? []);
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CLASS.LIST],
      });
    },
    onError: (err) => {
      toast.danger(t('classes.toast.createError'), {
        description: errorMessage(err as ApiError, 'classes.toast.createError'),
      });
    },
  });
};

export default useCreateClass;
