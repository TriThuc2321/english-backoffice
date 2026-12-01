import { Chip, cn } from '@heroui/react';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { LuMapPin, LuMonitor, LuUser } from 'react-icons/lu';

import { useCan } from '@/configs/casl/can.config';
import { PermissionAction, SubjectName } from '@/types/auth';
import { DeliveryMode } from '@/types/class';

import type { SessionItem } from './types';

import DashboardCard from './DashboardCard';

type SessionStatus = 'done' | 'live' | 'upcoming';

const statusOf = (s: SessionItem): SessionStatus => {
  const now = dayjs();
  if (now.isAfter(s.end)) return 'done';
  if (now.isAfter(s.start)) return 'live';
  return 'upcoming';
};

const STATUS_COLOR: Record<SessionStatus, 'default' | 'success' | 'accent'> = {
  done: 'default',
  live: 'success',
  upcoming: 'accent',
};

const TodaySessions = ({
  sessions,
  loading,
}: {
  sessions: SessionItem[];
  loading?: boolean;
}) => {
  const { t } = useTranslation();
  const canReadClasses = useCan().can(
    PermissionAction.Read,
    SubjectName.Classes,
  );

  return (
    <DashboardCard
      title={t('dashboard.sessions.title')}
      description={t('dashboard.sessions.description', {
        count: sessions.length,
        date: dayjs().format('DD/MM/YYYY'),
      })}
      action={
        canReadClasses
          ? {
              label: t('dashboard.sessions.viewCalendar'),
              to: '/classes?view=calendar',
            }
          : null
      }
      loading={loading}
    >
      <ol className="flex flex-col">
        {sessions.map((session, index) => {
          const status = statusOf(session);
          const isLast = index === sessions.length - 1;
          return (
            <li key={session.id} className="flex gap-3">
              <div className="flex w-14 shrink-0 flex-col items-end pt-0.5 text-right">
                <span className="text-foreground text-sm font-semibold tabular-nums">
                  {dayjs(session.start).format('HH:mm')}
                </span>
                <span className="text-muted text-xs tabular-nums">
                  {dayjs(session.end).format('HH:mm')}
                </span>
              </div>
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    'mt-1.5 size-2.5 shrink-0 rounded-full ring-4',
                    status === 'live' && 'bg-success ring-success/20',
                    status === 'upcoming' && 'bg-accent ring-accent/15',
                    status === 'done' && 'bg-border ring-transparent',
                  )}
                />
                {!isLast && <span className="bg-separator w-px flex-1" />}
              </div>
              <div
                className={cn(
                  'flex min-w-0 flex-1 flex-col gap-1 pb-5',
                  status === 'done' && 'opacity-60',
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-foreground truncate text-sm font-semibold">
                    {session.className}
                  </span>
                  <Chip size="sm" variant="soft" color={STATUS_COLOR[status]}>
                    <Chip.Label>
                      {t(`dashboard.sessions.status.${status}`)}
                    </Chip.Label>
                  </Chip>
                </div>
                <span className="text-muted text-xs">
                  {session.classCode} · {session.course}
                </span>
                <div className="text-muted flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  <span className="inline-flex items-center gap-1">
                    {session.deliveryMode === DeliveryMode.ONLINE ? (
                      <LuMonitor aria-hidden className="size-3.5" />
                    ) : (
                      <LuMapPin aria-hidden className="size-3.5" />
                    )}
                    {session.deliveryMode === DeliveryMode.ONLINE
                      ? t('dashboard.sessions.online')
                      : `${session.campus} · ${session.room}`}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <LuUser aria-hidden className="size-3.5" />
                    {session.teacher}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </DashboardCard>
  );
};

export default TodaySessions;
