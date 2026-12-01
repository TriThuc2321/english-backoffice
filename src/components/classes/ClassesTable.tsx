import { Button, Dropdown } from '@heroui/react';
import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { LuEllipsisVertical, LuEye, LuPencil, LuTrash2 } from 'react-icons/lu';
import { Link, useNavigate } from 'react-router';

import type { ClassItem } from '@/types/class';

import MyButton from '@/components/shared/Button';
import FooterTable from '@/components/shared/table/FooterTable';
import TanstackTable from '@/components/shared/table/TanstackTable';
import { useCan } from '@/configs/casl/can.config';
import ConfirmWrapper from '@/configs/ConfirmWrapper';
import { useDeleteClass } from '@/hooks/apis/classes';
import { PermissionAction, SubjectName } from '@/types/auth';
import { formatDateTime } from '@/utils/datetime';

import ClassStateChip from './ClassStateChip';
import { formatSchedules, mainTeacher, teacherLabel } from './toClassPayload';

const columnHelper = createColumnHelper<ClassItem>();

type ClassActionsCellProps = {
  row: { original: ClassItem };
  navigate: ReturnType<typeof useNavigate>;
  deleteClass: (ids: string[]) => void;
  isDeleting: boolean;
  t: ReturnType<typeof useTranslation>['t'];
};

function ClassActionsCell({
  row,
  navigate,
  deleteClass,
  isDeleting,
  t,
}: ClassActionsCellProps) {
  const ability = useCan();

  const handleDelete = () => {
    deleteClass([row.original.id]);
  };

  return (
    <>
      {/* Desktop */}
      <div className="hidden items-center gap-2 md:flex">
        <MyButton
          I={PermissionAction.Read}
          a={SubjectName.Classes}
          isIconOnly
          size="sm"
          variant="outline"
          onPress={() => navigate(`/classes/${row.original.id}`)}
        >
          <LuEye className="size-4" />
        </MyButton>
        <MyButton
          I={PermissionAction.Update}
          a={SubjectName.Classes}
          isIconOnly
          size="sm"
          variant="outline"
          onPress={() => navigate(`/classes/${row.original.id}/edit`)}
        >
          <LuPencil className="size-4" />
        </MyButton>
        <ConfirmWrapper
          I={PermissionAction.Delete}
          a={SubjectName.Classes}
          isDisabled={isDeleting}
          title={t('classes.deleteTitle')}
          description={t('classes.deleteConfirm', { name: row.original.code })}
          onConfirm={handleDelete}
        >
          <MyButton
            I={PermissionAction.Delete}
            a={SubjectName.Classes}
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
              {ability.can(PermissionAction.Read, SubjectName.Classes) && (
                <Dropdown.Item
                  id="view"
                  textValue={t('common.view')}
                  onPress={() => navigate(`/classes/${row.original.id}`)}
                >
                  <span className="flex items-center gap-2">
                    <LuEye className="size-4" />
                    {t('common.view')}
                  </span>
                </Dropdown.Item>
              )}
              {ability.can(PermissionAction.Update, SubjectName.Classes) && (
                <Dropdown.Item
                  id="edit"
                  textValue={t('common.edit')}
                  onPress={() => navigate(`/classes/${row.original.id}/edit`)}
                >
                  <span className="flex items-center gap-2">
                    <LuPencil className="size-4" />
                    {t('common.edit')}
                  </span>
                </Dropdown.Item>
              )}
              {ability.can(PermissionAction.Delete, SubjectName.Classes) && (
                <Dropdown.Item
                  id="delete"
                  textValue={t('common.delete')}
                  className="text-danger"
                  isDisabled={isDeleting}
                >
                  <ConfirmWrapper
                    isDisabled={isDeleting}
                    title={t('classes.deleteTitle')}
                    description={t('classes.deleteConfirm', {
                      name: row.original.code,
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

interface ClassesTableProps {
  data: ClassItem[];
  isLoading?: boolean;
  page?: number;
  take?: number;
  total?: number;
}

export default function ClassesTable({
  data,
  isLoading,
  page,
  take,
  total,
}: ClassesTableProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { mutate: deleteClass, isPending: isDeleting } = useDeleteClass();
  const ability = useCan();
  const canReadCourses = ability.can(
    PermissionAction.Read,
    SubjectName.Courses,
  );
  const canReadCampuses = ability.can(
    PermissionAction.Read,
    SubjectName.Campuses,
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor('code', {
        enableSorting: false,
        header: t('classes.table.code'),
        cell: (info) => (
          <span className="font-mono text-sm">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('name', {
        enableSorting: false,
        header: t('classes.table.name'),
      }),
      columnHelper.display({
        id: 'course',
        header: t('classes.table.course'),
        cell: ({ row }) =>
          canReadCourses ? (
            <Link
              className="link-nav"
              to={`/courses/${row.original.course.id}`}
            >
              {row.original.course.name}
            </Link>
          ) : (
            row.original.course.name
          ),
      }),
      columnHelper.display({
        id: 'campus',
        header: t('classes.table.campus'),
        cell: ({ row }) => {
          const { campus } = row.original;
          if (!campus) return t('classes.online');
          if (!canReadCampuses) return campus.name;
          return (
            <Link className="link-nav" to={`/campuses/${campus.id}`}>
              {campus.name}
            </Link>
          );
        },
      }),
      columnHelper.display({
        id: 'schedule',
        header: t('classes.table.schedule'),
        cell: ({ row }) => (
          <span className="text-sm whitespace-nowrap">
            {formatSchedules(row.original.schedules, t) || '-'}
          </span>
        ),
      }),
      columnHelper.display({
        id: 'mainTeacher',
        header: t('classes.table.mainTeacher'),
        cell: ({ row }) => {
          const main = mainTeacher(row.original.teachers);
          return main ? teacherLabel(main) : '-';
        },
      }),
      columnHelper.display({
        id: 'enrollment',
        header: t('classes.table.enrollment'),
        cell: ({ row }) => {
          const { activeEnrollmentCount: count, capacity } = row.original;
          const isOver = capacity != null && count > capacity;
          return (
            <span className={isOver ? 'text-danger font-medium' : undefined}>
              {count} / {capacity ?? '∞'}
            </span>
          );
        },
      }),
      columnHelper.accessor('startDate', {
        enableSorting: false,
        header: t('classes.table.startDate'),
        cell: (info) => formatDateTime(info.getValue()),
      }),
      columnHelper.accessor('state', {
        enableSorting: false,
        header: t('classes.table.state'),
        cell: (info) => <ClassStateChip state={info.getValue()} />,
      }),
      columnHelper.display({
        id: 'actions',
        header: t('common.actions'),
        cell: ({ row, table }) => (
          <ClassActionsCell
            row={row}
            navigate={navigate}
            deleteClass={deleteClass}
            isDeleting={!!table.options.meta?.isDeleting}
            t={t}
          />
        ),
      }),
    ],
    [t, navigate, deleteClass, canReadCourses, canReadCampuses],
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
      ariaLabel="Classes table"
      isLoading={isLoading}
      footer={<FooterTable page={page} take={take} total={total} />}
    />
  );
}
