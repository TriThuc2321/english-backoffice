import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { classApi } from '@/services/apis';
import { errorMessage, showWarnings } from '@/utils/apiFeedback';

const useReplaceClassTeachers = ({
  silentSuccess,
}: { silentSuccess?: boolean } = {}) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: classApi.replaceTeachers,
    onSuccess: (result, { id }) => {
      if (!silentSuccess) toast.success(t('classes.toast.teachersSuccess'));
      showWarnings(result.warnings ?? []);
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CLASS.BY_ID, id],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CLASS.LIST],
      });
    },
    onError: (err) => {
      toast.danger(t('classes.toast.teachersError'), {
        description: errorMessage(
          err as ApiError,
          'classes.toast.teachersError',
        ),
      });
    },
  });
};

export default useReplaceClassTeachers;
