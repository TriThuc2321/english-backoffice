import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { programApi } from '@/services/apis';
import { errorMessage } from '@/utils/apiFeedback';

const useEditProgram = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: programApi.edit,
    onSuccess: (_, { id }) => {
      toast.success(t('programs.toast.updateSuccess'));
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.PROGRAM.BY_ID, id],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.PROGRAM.LIST],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.COURSE.LIST],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.COURSE.BY_ID],
      });
    },
    onError: (err) => {
      toast.danger(t('programs.toast.updateError'), {
        description: errorMessage(
          err as ApiError,
          'programs.toast.updateError',
        ),
      });
    },
  });
};

export default useEditProgram;
