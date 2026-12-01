import { Chip, cn } from '@heroui/react';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { LuMic, LuPenLine } from 'react-icons/lu';

import { useCan } from '@/configs/casl/can.config';
import { PermissionAction, SubjectName } from '@/types/auth';
import { SkillType } from '@/types/test';

import type { GradingQueueItem } from './types';

import DashboardCard from './DashboardCard';
import { timeAgo } from './timeAgo';

const GradingQueue = ({
  items,
  loading,
}: {
  items: GradingQueueItem[];
  loading?: boolean;
}) => {
  const { t } = useTranslation();
  const canRead = useCan().can(PermissionAction.Read, SubjectName.Assessments);

  return (
    <DashboardCard
      title={t('dashboard.grading.title')}
      description={t('dashboard.grading.description')}
      action={
        canRead ? { label: t('dashboard.viewAll'), to: '/grading' } : null
      }
      loading={loading}
    >
      <ul className="divide-separator flex flex-col divide-y">
        {items.map((item) => {
          const isWriting = item.skill === SkillType.WRITING;
          const overdue = dayjs().diff(item.submittedAt, 'hour') >= 48;
          return (
            <li
              key={item.id}
              className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <span className="bg-surface-secondary text-muted flex size-8 shrink-0 items-center justify-center rounded-lg">
                {isWriting ? (
                  <LuPenLine aria-hidden className="size-4" />
                ) : (
                  <LuMic aria-hidden className="size-4" />
                )}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-foreground truncate text-sm font-medium">
                  {item.student}
                </span>
                <span className="text-muted truncate text-xs">{item.test}</span>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <Chip
                  size="sm"
                  variant="soft"
                  color={isWriting ? 'accent' : 'default'}
                >
                  <Chip.Label>
                    {t(`dashboard.grading.skill.${item.skill}`)}
                  </Chip.Label>
                </Chip>
                <span
                  className={cn(
                    'text-xs tabular-nums',
                    overdue ? 'text-danger font-medium' : 'text-muted',
                  )}
                >
                  {timeAgo(t, item.submittedAt)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </DashboardCard>
  );
};

export default GradingQueue;
