import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { levelApi } from '@/services/apis';
import { errorMessage } from '@/utils/apiFeedback';

const useEditLevel = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: levelApi.edit,
    onSuccess: (_, { id }) => {
      toast.success(t('levels.toast.updateSuccess'));
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.LEVEL.BY_ID, id],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.LEVEL.LIST],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.COURSE.LIST],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.COURSE.BY_ID],
      });
    },
    onError: (err) => {
      toast.danger(t('levels.toast.updateError'), {
        description: errorMessage(err as ApiError, 'levels.toast.updateError'),
      });
    },
  });
};

export default useEditLevel;
