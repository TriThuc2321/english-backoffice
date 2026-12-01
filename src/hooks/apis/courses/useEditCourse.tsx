import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { courseApi } from '@/services/apis';
import { errorMessage } from '@/utils/apiFeedback';

const useEditCourse = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: courseApi.edit,
    onSuccess: (_, { id }) => {
      toast.success(t('courses.toast.updateSuccess'));
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.COURSE.BY_ID, id],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.COURSE.LIST],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CLASS.LIST],
      });
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CLASS.BY_ID],
      });
    },
    onError: (err) => {
      toast.danger(t('courses.toast.updateError'), {
        description: errorMessage(err as ApiError, 'courses.toast.updateError'),
      });
    },
  });
};

export default useEditCourse;
