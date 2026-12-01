import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { classApi } from '@/services/apis';
import { errorMessage } from '@/utils/apiFeedback';

const useEditClass = ({ silentSuccess }: { silentSuccess?: boolean } = {}) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: classApi.edit,
    onSuccess: (_, payload) => {
      if (!silentSuccess) toast.success(t('classes.toast.updateSuccess'));
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CLASS.BY_ID, payload.id],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CLASS.LIST],
      });
      // Enrollment rows embed class code/name, and finishing a class completes them.
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.ENROLLMENT.BY_CLASS],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.ENROLLMENT.BY_STUDENT],
      });
    },
    onError: (err) => {
      toast.danger(t('classes.toast.updateError'), {
        description: errorMessage(err as ApiError, 'classes.toast.updateError'),
      });
    },
  });
};

export default useEditClass;
