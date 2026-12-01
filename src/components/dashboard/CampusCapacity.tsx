import { cn } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { CampusCapacity as CampusCapacityItem } from './types';

import {
  chartContainerClass,
  tooltipContentStyle,
  tooltipItemStyle,
  tooltipLabelStyle,
} from './chartTooltip';
import DashboardCard from './DashboardCard';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

const CampusCapacity = ({
  items,
  loading,
}: {
  items: CampusCapacityItem[];
  loading?: boolean;
}) => {
  const { t } = useTranslation();
  const reducedMotion = usePrefersReducedMotion();
  const data = items.map((item) => ({
    ...item,
    remaining: Math.max(item.capacity - item.enrolled, 0),
    pct: Math.round((item.enrolled / item.capacity) * 100),
  }));
  const totalEnrolled = items.reduce((sum, i) => sum + i.enrolled, 0);
  const totalCapacity = items.reduce((sum, i) => sum + i.capacity, 0);

  return (
    <DashboardCard
      title={t('dashboard.capacity.title')}
      description={t('dashboard.capacity.description', {
        enrolled: totalEnrolled,
        capacity: totalCapacity,
      })}
      loading={loading}
    >
      <div className={cn('h-56 w-full', chartContainerClass)}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 40, bottom: 0, left: 0 }}
            barCategoryGap={8}
          >
            <XAxis type="number" hide domain={[0, 'dataMax']} />
            <YAxis
              type="category"
              dataKey="campus"
              width={84}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: 'var(--surface-secondary)', stroke: 'none' }}
              contentStyle={tooltipContentStyle}
              itemStyle={tooltipItemStyle}
              labelStyle={tooltipLabelStyle}
              formatter={(value, name) => [
                value,
                name === 'enrolled'
                  ? t('dashboard.capacity.enrolled')
                  : t('dashboard.capacity.available'),
              ]}
            />
            <Bar
              dataKey="enrolled"
              stackId="cap"
              fill="var(--accent)"
              radius={[4, 0, 0, 4]}
              isAnimationActive={!reducedMotion}
            />
            <Bar
              dataKey="remaining"
              stackId="cap"
              fill="color-mix(in oklch, var(--foreground) 10%, transparent)"
              radius={[0, 4, 4, 0]}
              isAnimationActive={!reducedMotion}
            >
              <LabelList
                dataKey="pct"
                position="right"
                formatter={(v) => `${v}%`}
                style={{
                  fill: 'var(--foreground)',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="text-muted mt-2 flex items-center gap-4 text-xs">
        <span className="inline-flex items-center gap-1.5">
          <span className="bg-accent size-2.5 rounded-sm" />
          {t('dashboard.capacity.enrolled')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="bg-foreground/10 size-2.5 rounded-sm" />
          {t('dashboard.capacity.available')}
        </span>
      </div>
    </DashboardCard>
  );
};

export default CampusCapacity;
