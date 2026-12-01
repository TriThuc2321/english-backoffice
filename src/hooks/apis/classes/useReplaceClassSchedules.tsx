import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { classApi } from '@/services/apis';
import { errorMessage, showWarnings } from '@/utils/apiFeedback';

const useReplaceClassSchedules = ({
  silentSuccess,
}: { silentSuccess?: boolean } = {}) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: classApi.replaceSchedules,
    onSuccess: (result, { id }) => {
      if (!silentSuccess) toast.success(t('classes.toast.schedulesSuccess'));
      showWarnings(result.warnings ?? []);
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CLASS.BY_ID, id],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CLASS.LIST],
      });
    },
    onError: (err) => {
      toast.danger(t('classes.toast.schedulesError'), {
        description: errorMessage(
          err as ApiError,
          'classes.toast.schedulesError',
        ),
      });
    },
  });
};

export default useReplaceClassSchedules;
