import type { IconType } from 'react-icons';

import { Card, Skeleton, cn } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import {
  LuClipboardCheck,
  LuFileText,
  LuGraduationCap,
  LuSchool,
  LuTrendingDown,
  LuTrendingUp,
  LuUsers,
} from 'react-icons/lu';

import type { KpiKey, KpiMetric } from './types';

import Sparkline from './Sparkline';

const ICONS: Record<KpiKey, IconType> = {
  activeStudents: LuUsers,
  ongoingClasses: LuSchool,
  attempts: LuFileText,
  pendingGrading: LuClipboardCheck,
  avgBand: LuGraduationCap,
};

const COLORS: Record<KpiKey, string> = {
  activeStudents: 'var(--accent)',
  ongoingClasses: 'var(--success)',
  attempts: 'oklch(62% 0.16 250)',
  pendingGrading: 'var(--warning)',
  avgBand: 'oklch(60% 0.17 300)',
};

const formatValue = (key: KpiKey, value: number, locale: string) =>
  key === 'avgBand' ? value.toFixed(1) : value.toLocaleString(locale);

const KpiCard = ({
  metric,
  loading,
}: {
  metric: KpiMetric;
  loading?: boolean;
}) => {
  const { t, i18n } = useTranslation();
  const Icon = ICONS[metric.key];
  const color = COLORS[metric.key];
  const isUp = metric.deltaPct >= 0;
  const isGood = isUp === metric.higherIsBetter;
  const TrendIcon = isUp ? LuTrendingUp : LuTrendingDown;

  return (
    <Card className="gap-3">
      <Card.Header className="flex-row items-center justify-between gap-2">
        <span className="text-muted text-sm font-medium">
          {t(`dashboard.kpi.${metric.key}`)}
        </span>
        <span
          className="flex size-8 items-center justify-center rounded-lg"
          style={{
            color,
            backgroundColor: `color-mix(in oklch, ${color} 14%, transparent)`,
          }}
        >
          <Icon aria-hidden className="size-4" />
        </span>
      </Card.Header>
      <Card.Content className="gap-2">
        {loading ? (
          <>
            <Skeleton className="h-8 w-24 rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </>
        ) : (
          <>
            <div className="flex items-baseline gap-2">
              <span className="text-foreground text-2xl font-bold tabular-nums">
                {formatValue(metric.key, metric.value, i18n.language)}
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums',
                  isGood ? 'text-success' : 'text-danger',
                )}
              >
                <TrendIcon aria-hidden className="size-3.5" />
                <span className="sr-only">
                  {t(isUp ? 'dashboard.kpi.up' : 'dashboard.kpi.down')}
                </span>
                {Math.abs(metric.deltaPct).toFixed(1)}%
              </span>
            </div>
            <span className="text-muted text-xs">
              {t('dashboard.kpi.vsPrevious')}
            </span>
            <Sparkline data={metric.trend} color={color} />
          </>
        )}
      </Card.Content>
    </Card>
  );
};

export default KpiCard;
