import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { classApi } from '@/services/apis';
import { errorMessage } from '@/utils/apiFeedback';

const useEditClass = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: classApi.edit,
    onSuccess: (_, payload) => {
      toast.success(t('classes.toast.updateSuccess'));
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CLASS.BY_ID, payload.id],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CLASS.LIST],
      });
      // Finishing a class completes its active enrollments on the server.
      if (payload.state) {
        queryClient.invalidateQueries({
          queryKey: [REACT_QUERY_KEYS.ENROLLMENT.BY_CLASS],
        });
        queryClient.invalidateQueries({
          queryKey: [REACT_QUERY_KEYS.ENROLLMENT.BY_STUDENT],
        });
      }
    },
    onError: (err) => {
      toast.danger(t('classes.toast.updateError'), {
        description: errorMessage(err as ApiError, 'classes.toast.updateError'),
      });
    },
  });
};

export default useEditClass;
