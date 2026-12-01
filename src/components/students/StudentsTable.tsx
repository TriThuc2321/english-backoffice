import { Button, Chip, Dropdown } from '@heroui/react';
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { LuEllipsisVertical, LuEye, LuPencil, LuTrash2 } from 'react-icons/lu';
import { useNavigate } from 'react-router';

import type { Student } from '@/types/student';

import AuditItem from '@/components/shared/AuditItem';
import MyButton from '@/components/shared/Button';
import { getStatusLabel, statusColorMap } from '@/components/shared/status';
import FooterTable from '@/components/shared/table/FooterTable';
import TanstackTable from '@/components/shared/table/TanstackTable';
import { useCan } from '@/configs/casl/can.config';
import ConfirmWrapper from '@/configs/ConfirmWrapper';
import { useDeleteStudent } from '@/hooks/apis/students';
import { PermissionAction, SubjectName } from '@/types/auth';
import { formatDateTime } from '@/utils/datetime';

const columnHelper = createColumnHelper<Student>();

type StudentActionsCellProps = {
  row: { original: Student };
  navigate: ReturnType<typeof useNavigate>;
  deleteStudent: (ids: string[]) => void;
  isDeleting: boolean;
  t: ReturnType<typeof useTranslation>['t'];
};

function StudentActionsCell({
  row,
  navigate,
  deleteStudent,
  isDeleting,
  t,
}: StudentActionsCellProps) {
  const ability = useCan();

  const handleDelete = () => {
    deleteStudent([row.original.id]);
  };

  return (
    <>
      {/* Desktop */}
      <div className="hidden items-center gap-2 md:flex">
        <MyButton
          I={PermissionAction.Read}
          a={SubjectName.Students}
          isIconOnly
          size="sm"
          variant="outline"
          onPress={() => navigate(`/students/${row.original.id}`)}
        >
          <LuEye className="size-4" />
        </MyButton>
        <MyButton
          I={PermissionAction.Update}
          a={SubjectName.Students}
          isIconOnly
          size="sm"
          variant="outline"
          onPress={() => navigate(`/students/${row.original.id}/edit`)}
        >
          <LuPencil className="size-4" />
        </MyButton>
        <ConfirmWrapper
          I={PermissionAction.Delete}
          a={SubjectName.Students}
          title={t('students.deleteTitle')}
          description={t('students.deleteConfirm', {
            name: row.original.firstName,
          })}
          onConfirm={handleDelete}
        >
          <MyButton
            I={PermissionAction.Delete}
            a={SubjectName.Students}
            isIconOnly
            size="sm"
            variant="outline"
            isDisabled={isDeleting}
          >
            <LuTrash2 className="text-danger size-4" />
          </MyButton>
        </ConfirmWrapper>
      </div>

      {/* Mobile */}
      <div className="md:hidden">
        <Dropdown>
          <Button isIconOnly size="sm" variant="tertiary">
            <LuEllipsisVertical className="size-4" />
          </Button>
          <Dropdown.Popover placement="left">
            <Dropdown.Menu aria-label={t('common.actions')}>
              {ability.can(PermissionAction.Read, SubjectName.Students) && (
                <Dropdown.Item
                  id="view"
                  textValue={t('common.view')}
                  onPress={() => navigate(`/students/${row.original.id}`)}
                >
                  <span className="flex items-center gap-2">
                    <LuEye className="size-4" />
                    {t('common.view')}
                  </span>
                </Dropdown.Item>
              )}
              {ability.can(PermissionAction.Update, SubjectName.Students) && (
                <Dropdown.Item
                  id="edit"
                  textValue={t('common.edit')}
                  onPress={() => navigate(`/students/${row.original.id}/edit`)}
                >
                  <span className="flex items-center gap-2">
                    <LuPencil className="size-4" />
                    {t('common.edit')}
                  </span>
                </Dropdown.Item>
              )}
              {ability.can(PermissionAction.Delete, SubjectName.Students) && (
                <Dropdown.Item
                  id="delete"
                  textValue={t('common.delete')}
                  className="text-danger"
                  isDisabled={isDeleting}
                >
                  <ConfirmWrapper
                    title={t('students.deleteTitle')}
                    description={t('students.deleteConfirm', {
                      name: row.original.firstName,
                    })}
                    onConfirm={handleDelete}
                  >
                    <span className="flex items-center gap-2">
                      <LuTrash2 className="size-4" />
                      {t('common.delete')}
                    </span>
                  </ConfirmWrapper>
                </Dropdown.Item>
              )}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>
    </>
  );
}

interface StudentsTableProps {
  data: Student[];
  isLoading?: boolean;
  page?: number;
  take?: number;
  total?: number;
}

export default function StudentsTable({
  data,
  isLoading,
  page,
  take,
  total,
}: StudentsTableProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { mutate: deleteStudent, isPending: isDeleting } = useDeleteStudent();

  const columns = useMemo(
    () => [
      columnHelper.accessor('code', {
        enableSorting: false,
        header: t('students.table.code'),
        cell: (info) => (
          <span className="font-mono text-sm">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor(
        (row) =>
          [row.firstName, row.lastName].filter(Boolean).join(' ') || null,
        {
          id: 'fullName',
          enableSorting: false,
          header: t('students.table.fullName'),
          cell: (info) => info.getValue() ?? '-',
        },
      ),
      columnHelper.accessor('dateOfBirth', {
        enableSorting: false,
        header: t('students.table.dob'),
        cell: (info) => formatDateTime(info.getValue() ?? undefined),
      }),
      columnHelper.display({
        id: 'guardian',
        header: t('students.table.guardian'),
        cell: ({ row }) => {
          const { guardians } = row.original;
          const guardian = guardians.find((g) => g.isPrimary) ?? guardians[0];
          if (!guardian) return '-';
          return (
            <div className="flex flex-col">
              <span>{guardian.fullName}</span>
              <span className="text-default-500 text-xs">{guardian.phone}</span>
            </div>
          );
        },
      }),
      columnHelper.accessor((row) => row.homeCampus?.name, {
        id: 'homeCampus',
        enableSorting: false,
        header: t('students.table.homeCampus'),
        cell: (info) => info.getValue() ?? '-',
      }),
      columnHelper.accessor('status', {
        enableSorting: false,
        header: t('students.table.status'),
        cell: (info) => (
          <Chip
            color={statusColorMap[info.getValue()]}
            size="sm"
            variant="soft"
          >
            <Chip.Label>{getStatusLabel(t, info.getValue())}</Chip.Label>
          </Chip>
        ),
      }),
      columnHelper.accessor('auditMetadata', {
        enableSorting: false,
        id: 'createdBy',
        header: t('common.createdBy'),
        cell: (info) => {
          const audit = info.getValue();
          if (!audit?.createdBy && !audit?.createdAt) return '-';
          return (
            <AuditItem user={audit?.createdBy} dateTime={audit?.createdAt} />
          );
        },
      }),
      columnHelper.accessor('auditMetadata', {
        enableSorting: false,
        id: 'updatedBy',
        header: t('common.updatedBy'),
        cell: (info) => {
          const audit = info.getValue();
          if (!audit?.updatedBy && !audit?.updatedAt) return '-';
          return (
            <AuditItem user={audit?.updatedBy} dateTime={audit?.updatedAt} />
          );
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: t('common.actions'),
        cell: ({ row, table }) => (
          <StudentActionsCell
            row={row}
            navigate={navigate}
            deleteStudent={deleteStudent}
            isDeleting={!!table.options.meta?.isDeleting}
            t={t}
          />
        ),
      }),
    ],
    [t, navigate, deleteStudent],
  );

  const table = useReactTable({
    meta: { isDeleting },
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    initialState: {
      columnPinning: { right: ['actions'] },
    },
  });

  return (
    <TanstackTable
      table={table}
      ariaLabel="Students table"
      isLoading={isLoading}
      footer={<FooterTable page={page} take={take} total={total} />}
    />
  );
}
