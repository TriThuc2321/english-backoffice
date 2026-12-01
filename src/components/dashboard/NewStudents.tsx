import { Avatar, cn } from '@heroui/react';
import dayjs from 'dayjs';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

import { useCan } from '@/configs/casl/can.config';
import { PermissionAction, SubjectName } from '@/types/auth';

import type { NewStudent } from './types';

import {
  chartContainerClass,
  tooltipContentStyle,
  tooltipItemStyle,
  tooltipLabelStyle,
} from './chartTooltip';
import DashboardCard from './DashboardCard';
import { timeAgo } from './timeAgo';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  return `${parts[0]?.[0] ?? ''}${parts.at(-1)?.[0] ?? ''}`.toUpperCase();
};

const NewStudents = ({
  signups,
  students,
  loading,
}: {
  signups: { date: string; count: number }[];
  students: NewStudent[];
  loading?: boolean;
}) => {
  const { t } = useTranslation();
  const gradientId = useId();
  const reducedMotion = usePrefersReducedMotion();
  const canRead = useCan().can(PermissionAction.Read, SubjectName.Students);
  const total = signups.reduce((sum, s) => sum + s.count, 0);

  return (
    <DashboardCard
      title={t('dashboard.newStudents.title')}
      description={t('dashboard.newStudents.description', { count: total })}
      action={
        canRead ? { label: t('dashboard.viewAll'), to: '/students' } : null
      }
      loading={loading}
    >
      <div className={cn('h-28 w-full', chartContainerClass)}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={signups}
            margin={{ top: 4, right: 4, bottom: 0, left: 4 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" hide />
            <Tooltip
              cursor={{ stroke: 'var(--border)' }}
              contentStyle={tooltipContentStyle}
              itemStyle={tooltipItemStyle}
              labelStyle={tooltipLabelStyle}
              labelFormatter={(label) => dayjs(String(label)).format('DD/MM')}
              formatter={(value) => [value, t('dashboard.newStudents.signups')]}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="var(--accent)"
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              isAnimationActive={!reducedMotion}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-4 flex flex-col gap-3">
        {students.map((student) => (
          <li key={student.id} className="flex items-center gap-3">
            <Avatar size="sm">
              <Avatar.Fallback>{initials(student.name)}</Avatar.Fallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-foreground truncate text-sm font-medium">
                {student.name}
              </span>
              <span className="text-muted text-xs">{student.campus}</span>
            </div>
            <span className="text-muted shrink-0 text-xs">
              {timeAgo(t, student.joinedAt)}
            </span>
          </li>
        ))}
      </ul>
    </DashboardCard>
  );
};

export default NewStudents;
