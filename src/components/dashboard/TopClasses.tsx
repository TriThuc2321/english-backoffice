import { cn } from '@heroui/react';
import { useTranslation } from 'react-i18next';

import type { TopClass } from './types';

import DashboardCard from './DashboardCard';

const TopClasses = ({
  classes,
  loading,
}: {
  classes: TopClass[];
  loading?: boolean;
}) => {
  const { t } = useTranslation();

  return (
    <DashboardCard
      title={t('dashboard.topClasses.title')}
      description={t('dashboard.topClasses.description')}
      loading={loading}
    >
      <ol className="flex flex-col gap-3.5">
        {classes.map((item, index) => (
          <li key={item.code} className="flex items-center gap-3">
            <span
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums',
                index === 0
                  ? 'bg-accent text-accent-foreground'
                  : 'bg-surface-secondary text-muted',
              )}
            >
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-foreground truncate text-sm font-medium">
                  {item.name}
                </span>
                <span className="text-foreground shrink-0 text-sm font-semibold tabular-nums">
                  {item.avgBand.toFixed(1)}
                  <span className="text-muted ml-1 text-xs font-normal">
                    {t('dashboard.topClasses.band')}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="bg-surface-tertiary h-1.5 flex-1 overflow-hidden rounded-full"
                  role="meter"
                  aria-valuenow={item.completionPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={t('dashboard.topClasses.completion')}
                >
                  <div
                    className="bg-success h-full rounded-full"
                    style={{ width: `${item.completionPct}%` }}
                  />
                </div>
                <span className="text-muted w-20 shrink-0 text-right text-xs tabular-nums">
                  {t('dashboard.topClasses.completionValue', {
                    value: item.completionPct,
                  })}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </DashboardCard>
  );
};

export default TopClasses;
