import { Skeleton } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import { LuArrowRight } from 'react-icons/lu';
import { Link } from 'react-router';

import ClassStateChip from '@/components/classes/ClassStateChip';
import { formatSchedules } from '@/components/classes/toClassPayload';
import { InfoCard } from '@/components/shared/DetailField';
import { useGetClasses } from '@/hooks/apis/classes';

const PREVIEW_LIMIT = 10;

const CourseClasses = ({ courseId }: { courseId: string }) => {
  const { t } = useTranslation();
  const { data, isLoading } = useGetClasses({
    courseId,
    take: PREVIEW_LIMIT,
  });
  const classes = data?.data ?? [];
  const total = data?.meta?.totalCount ?? 0;

  return (
    <InfoCard
      title={t('courses.classesTitle', { count: total })}
      columns={1}
      actions={
        total > 0 && (
          <Link
            to={`/classes?courseId=${courseId}`}
            className="link-action inline-flex items-center gap-1 text-xs"
          >
            {t('courses.viewAllClasses')}
            <LuArrowRight className="size-3.5" />
          </Link>
        )
      }
    >
      {isLoading && <Skeleton className="h-12 w-full rounded-2xl" />}
      {!isLoading && classes.length === 0 && (
        <p className="text-muted text-sm">{t('courses.noClasses')}</p>
      )}
      {classes.length > 0 && (
        <ul className="divide-border flex flex-col divide-y">
          {classes.map((c) => (
            <li key={c.id}>
              <Link
                to={`/classes/${c.id}`}
                className="hover:bg-default/60 -mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {c.name}{' '}
                    <span className="text-muted font-mono text-xs">
                      {c.code}
                    </span>
                  </p>
                  <p className="text-muted truncate text-xs">
                    {formatSchedules(c.schedules, t) ||
                      t('classes.noSchedules')}
                    {' · '}
                    {c.campus?.name ?? t('classes.online')}
                  </p>
                </div>
                <span className="text-muted shrink-0 text-xs">
                  {c.activeEnrollmentCount} / {c.capacity ?? '∞'}
                </span>
                <ClassStateChip state={c.state} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </InfoCard>
  );
};

export default CourseClasses;
