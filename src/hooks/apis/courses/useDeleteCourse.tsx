import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { courseApi } from '@/services/apis';
import { errorMessage } from '@/utils/apiFeedback';

const useDeleteCourse = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: courseApi.delete,
    onSuccess: () => {
      toast.success(t('courses.toast.deleteSuccess'));
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.COURSE.LIST],
      });
    },
    onError: (err) => {
      toast.danger(t('courses.toast.deleteError'), {
        description: errorMessage(err as ApiError, 'courses.toast.deleteError'),
      });
    },
  });
};

export default useDeleteCourse;
