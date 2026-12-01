import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { programApi } from '@/services/apis';
import { errorMessage } from '@/utils/apiFeedback';

const useDeleteProgram = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: programApi.delete,
    onSuccess: () => {
      toast.success(t('programs.toast.deleteSuccess'));
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.PROGRAM.LIST],
      });
    },
    onError: (err) => {
      toast.danger(t('programs.toast.deleteError'), {
        description: errorMessage(
          err as ApiError,
          'programs.toast.deleteError',
        ),
      });
    },
  });
};

export default useDeleteProgram;
