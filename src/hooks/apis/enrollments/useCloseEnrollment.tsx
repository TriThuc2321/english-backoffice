import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { enrollmentApi } from '@/services/apis';
import { errorMessage } from '@/utils/apiFeedback';

import invalidateEnrollments from './invalidateEnrollments';

const useCloseEnrollment = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: enrollmentApi.close,
    onSuccess: () => {
      toast.success(t('enrollments.toast.closeSuccess'));
      invalidateEnrollments(queryClient);
    },
    onError: (err) => {
      toast.danger(t('enrollments.toast.closeError'), {
        description: errorMessage(
          err as ApiError,
          'enrollments.toast.closeError',
        ),
      });
    },
  });
};

export default useCloseEnrollment;
