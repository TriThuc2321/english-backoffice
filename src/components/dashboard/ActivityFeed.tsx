import type { IconType } from 'react-icons';

import { useTranslation } from 'react-i18next';
import { LuCircleCheck, LuFilePlus2, LuSend, LuUserPlus } from 'react-icons/lu';

import type { ActivityEvent, ActivityType } from './types';

import DashboardCard from './DashboardCard';
import { timeAgo } from './timeAgo';

const META: Record<ActivityType, { icon: IconType; color: string }> = {
  enrollment: { icon: LuUserPlus, color: 'var(--accent)' },
  attemptSubmitted: { icon: LuSend, color: 'oklch(62% 0.16 250)' },
  sectionGraded: { icon: LuCircleCheck, color: 'var(--success)' },
  classCreated: { icon: LuFilePlus2, color: 'oklch(60% 0.17 300)' },
};

const ActivityFeed = ({
  events,
  loading,
}: {
  events: ActivityEvent[];
  loading?: boolean;
}) => {
  const { t } = useTranslation();

  return (
    <DashboardCard title={t('dashboard.activity.title')} loading={loading}>
      <ul className="flex flex-col gap-3.5">
        {events.map((event) => {
          const { icon: Icon, color } = META[event.type];
          return (
            <li key={event.id} className="flex items-start gap-3">
              <span
                className="flex size-8 shrink-0 items-center justify-center rounded-full"
                style={{
                  color,
                  backgroundColor: `color-mix(in oklch, ${color} 14%, transparent)`,
                }}
              >
                <Icon aria-hidden className="size-4" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="text-foreground text-sm">
                  <span className="font-semibold">{event.actor}</span>{' '}
                  {t(`dashboard.activity.type.${event.type}`)}{' '}
                  <span className="font-medium">{event.target}</span>
                </p>
                <span className="text-muted text-xs">
                  {timeAgo(t, event.at)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </DashboardCard>
  );
};

export default ActivityFeed;
