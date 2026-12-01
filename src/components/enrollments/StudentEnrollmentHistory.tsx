import { useTranslation } from 'react-i18next';

import { useGetStudentEnrollments } from '@/hooks/apis/enrollments';
import { EnrollmentState } from '@/types/enrollment';
import { formatDateTime } from '@/utils/datetime';

import EnrollmentStateChip from './EnrollmentStateChip';

type StudentEnrollmentHistoryProps = {
  studentId: string;
};

const StudentEnrollmentHistory = ({
  studentId,
}: StudentEnrollmentHistoryProps) => {
  const { t } = useTranslation();
  const { data } = useGetStudentEnrollments(studentId);

  if (data.length === 0)
    return (
      <p className="text-default-500 text-sm sm:col-span-full">
        {t('enrollments.history.empty')}
      </p>
    );

  const sorted = [...data].sort((a, b) =>
    a.enrolledAt.localeCompare(b.enrolledAt),
  );

  return (
    <ol className="flex flex-col gap-2 sm:col-span-full">
      {sorted.map((e) => {
        const next =
          e.state === EnrollmentState.TRANSFERRED && e.transferredToId
            ? data.find((x) => x.id === e.transferredToId)
            : undefined;
        return (
          <li
            key={e.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3"
          >
            <div className="flex min-w-0 flex-col">
              <span className="text-sm font-medium">
                {e.class.code} - {e.class.name}
                {e.state === EnrollmentState.TRANSFERRED && (
                  <>
                    {' '}
                    <span aria-label={t('enrollments.history.transferredTo')}>
                      &rarr;
                    </span>
                    {next && ` ${next.class.code} - ${next.class.name}`}
                  </>
                )}
              </span>
              <span className="text-default-500 text-xs">
                {e.class.course.name}
              </span>
              <span className="text-default-500 text-xs">
                {formatDateTime(e.enrolledAt)} -{' '}
                {formatDateTime(e.endedAt ?? undefined)}
              </span>
            </div>
            <EnrollmentStateChip state={e.state} />
          </li>
        );
      })}
    </ol>
  );
};

export default StudentEnrollmentHistory;
