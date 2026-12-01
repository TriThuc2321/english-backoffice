import { Button, Tooltip } from '@heroui/react';
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuUserPlus } from 'react-icons/lu';
import { Link } from 'react-router';

import type { ClassItem } from '@/types/class';
import type { Enrollment } from '@/types/enrollment';

import FilterSelect from '@/components/shared/FilterSelect';
import TanstackTable from '@/components/shared/table/TanstackTable';
import { Can, useCan } from '@/configs/casl/can.config';
import { useGetClassEnrollments } from '@/hooks/apis/enrollments';
import { PermissionAction, SubjectName } from '@/types/auth';
import { ClassState } from '@/types/class';
import { EnrollmentState } from '@/types/enrollment';
import { formatDateTime } from '@/utils/datetime';

import CloseEnrollmentModal, { type CloseTarget } from './CloseEnrollmentModal';
import EnrollmentStateChip from './EnrollmentStateChip';
import EnrollStudentModal from './EnrollStudentModal';
import TransferModal from './TransferModal';

const ALL = 'ALL';
const columnHelper = createColumnHelper<Enrollment>();

const studentName = (e: Enrollment) =>
  [e.student.firstName, e.student.lastName].filter(Boolean).join(' ');

type ClassRosterProps = {
  classItem: ClassItem;
};

const ClassRoster = ({ classItem }: ClassRosterProps) => {
  const { t } = useTranslation();
  const ability = useCan();
  const canUpdate = ability.can(PermissionAction.Update, SubjectName.Classes);
  const isClosed =
    classItem.state === ClassState.FINISHED ||
    classItem.state === ClassState.CANCELLED;
  // Finishing a class closes every enrollment, so ACTIVE would show an empty roster.
  const [stateFilter, setStateFilter] = useState<string>(
    isClosed ? ALL : EnrollmentState.ACTIVE,
  );
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [transferTarget, setTransferTarget] = useState<Enrollment | null>(null);
  const [closeTarget, setCloseTarget] = useState<CloseTarget | null>(null);

  const { data, isLoading } = useGetClassEnrollments(
    classItem.id,
    stateFilter === ALL ? undefined : (stateFilter as EnrollmentState),
  );

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: 'code',
        header: t('enrollments.table.code'),
        cell: ({ row }) => (
          <span className="font-mono text-sm">{row.original.student.code}</span>
        ),
      }),
      columnHelper.display({
        id: 'student',
        header: t('enrollments.table.student'),
        cell: ({ row }) => (
          <Link
            className="text-accent hover:underline"
            to={`/students/${row.original.student.id}`}
          >
            {studentName(row.original)}
          </Link>
        ),
      }),
      columnHelper.display({
        id: 'enrolledAt',
        header: t('enrollments.table.enrolledAt'),
        cell: ({ row }) => formatDateTime(row.original.enrolledAt),
      }),
      columnHelper.display({
        id: 'endedAt',
        header: t('enrollments.table.endedAt'),
        cell: ({ row }) => formatDateTime(row.original.endedAt ?? undefined),
      }),
      columnHelper.display({
        id: 'state',
        header: t('enrollments.table.state'),
        cell: ({ row }) => <EnrollmentStateChip state={row.original.state} />,
      }),
      ...(canUpdate
        ? [
            columnHelper.display({
              id: 'actions',
              header: t('common.actions'),
              cell: ({ row }) =>
                row.original.state === EnrollmentState.ACTIVE && (
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onPress={() => setTransferTarget(row.original)}
                    >
                      {t('enrollments.transfer')}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onPress={() =>
                        setCloseTarget({
                          enrollment: row.original,
                          state: EnrollmentState.DROPPED,
                        })
                      }
                    >
                      {t('enrollments.drop')}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onPress={() =>
                        setCloseTarget({
                          enrollment: row.original,
                          state: EnrollmentState.COMPLETED,
                        })
                      }
                    >
                      {t('enrollments.complete')}
                    </Button>
                  </div>
                ),
            }),
          ]
        : []),
    ],
    [t, canUpdate],
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
  });

  const enrollButton = (
    <Button
      size="sm"
      variant="primary"
      isDisabled={isClosed}
      onPress={() => setIsEnrollOpen(true)}
    >
      <LuUserPlus className="size-4" />
      {t('enrollments.enrollStudent')}
    </Button>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <FilterSelect
          label={t('enrollments.filter.state')}
          value={stateFilter}
          onChange={setStateFilter}
          options={[
            { id: ALL, label: t('enrollments.filter.all') },
            ...Object.values(EnrollmentState).map((s) => ({
              id: s,
              label: t(`enrollments.state.${s}`),
            })),
          ]}
        />
        <Can I={PermissionAction.Create} a={SubjectName.Classes}>
          {isClosed ? (
            <Tooltip delay={0}>
              <Tooltip.Trigger>
                <span>{enrollButton}</span>
              </Tooltip.Trigger>
              <Tooltip.Content>
                {t('enrollments.closedClassHint')}
              </Tooltip.Content>
            </Tooltip>
          ) : (
            enrollButton
          )}
        </Can>
      </div>

      <TanstackTable
        table={table}
        ariaLabel={t('classes.rosterTitle')}
        isLoading={isLoading}
        emptyContent={t('enrollments.emptyRoster')}
        maxHeight="24rem"
      />

      <EnrollStudentModal
        classId={classItem.id}
        isOpen={isEnrollOpen}
        onOpenChange={setIsEnrollOpen}
      />
      <TransferModal
        enrollment={transferTarget}
        onClose={() => setTransferTarget(null)}
      />
      <CloseEnrollmentModal
        target={closeTarget}
        onClose={() => setCloseTarget(null)}
      />
    </div>
  );
};

export default ClassRoster;
