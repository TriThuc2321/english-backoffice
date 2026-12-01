import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { enrollmentApi } from '@/services/apis';
import { errorMessage, showWarnings } from '@/utils/apiFeedback';

import invalidateEnrollments from './invalidateEnrollments';

const useEnrollStudent = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: enrollmentApi.enroll,
    onSuccess: (result) => {
      toast.success(t('enrollments.toast.enrollSuccess'));
      showWarnings(result.warnings ?? []);
      invalidateEnrollments(queryClient);
    },
    onError: (err) => {
      toast.danger(t('enrollments.toast.enrollError'), {
        description: errorMessage(
          err as ApiError,
          'enrollments.toast.enrollError',
        ),
      });
    },
  });
};

export default useEnrollStudent;
