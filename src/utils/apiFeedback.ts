import { toast } from '@heroui/react';

import type { ApiError, ApiWarning } from '@/types/common';

import i18n from '@/i18n';

export const showWarnings = (warnings: ApiWarning[]) => {
  warnings.forEach((w) => {
    toast.warning(i18n.t(`warnings.${w.code}`), { description: w.message });
  });
};

export const errorMessage = (err: ApiError, fallbackKey: string): string => {
  const key = `apiErrors.${err.code}`;
  if (err.code && i18n.exists(key)) return i18n.t(key);
  if (Array.isArray(err.message) && err.message.length)
    return err.message.join(', ');
  if (typeof err.message === 'string' && err.message) return err.message;
  return i18n.t(fallbackKey);
};
