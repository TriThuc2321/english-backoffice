import { toast } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { ApiError } from '@/types/common';

import { enrollmentApi } from '@/services/apis';
import { errorMessage, showWarnings } from '@/utils/apiFeedback';

import invalidateEnrollments from './invalidateEnrollments';

const useTransferEnrollment = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: enrollmentApi.transfer,
    onSuccess: (result) => {
      toast.success(t('enrollments.toast.transferSuccess'));
      showWarnings(result.warnings ?? []);
      invalidateEnrollments(queryClient);
    },
    onError: (err) => {
      toast.danger(t('enrollments.toast.transferError'), {
        description: errorMessage(
          err as ApiError,
          'enrollments.toast.transferError',
        ),
      });
    },
  });
};

export default useTransferEnrollment;
