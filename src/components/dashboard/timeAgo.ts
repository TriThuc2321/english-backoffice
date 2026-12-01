import type { TFunction } from 'i18next';

import dayjs from 'dayjs';

export const timeAgo = (t: TFunction, iso: string) => {
  const minutes = Math.max(dayjs().diff(iso, 'minute'), 0);
  if (minutes < 1) return t('dashboard.time.justNow');
  if (minutes < 60) return t('dashboard.time.minutes', { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t('dashboard.time.hours', { count: hours });
  return t('dashboard.time.days', { count: Math.floor(hours / 24) });
};
