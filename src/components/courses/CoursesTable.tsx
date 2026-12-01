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

import type { Course } from '@/types/course';

import MyButton from '@/components/shared/Button';
import { getStatusLabel, statusColorMap } from '@/components/shared/status';
import FooterTable from '@/components/shared/table/FooterTable';
import TanstackTable from '@/components/shared/table/TanstackTable';
import { useCan } from '@/configs/casl/can.config';
import ConfirmWrapper from '@/configs/ConfirmWrapper';
import { useDeleteCourse } from '@/hooks/apis/courses';
import { PermissionAction, SubjectName } from '@/types/auth';

const columnHelper = createColumnHelper<Course>();

type CourseActionsCellProps = {
  row: { original: Course };
  navigate: ReturnType<typeof useNavigate>;
  deleteCourse: (ids: string[]) => void;
  isDeleting: boolean;
  t: ReturnType<typeof useTranslation>['t'];
};

function CourseActionsCell({
  row,
  navigate,
  deleteCourse,
  isDeleting,
  t,
}: CourseActionsCellProps) {
  const ability = useCan();

  const handleDelete = () => {
    deleteCourse([row.original.id]);
  };

  return (
    <>
      {/* Desktop */}
      <div className="hidden items-center gap-2 md:flex">
        <MyButton
          I={PermissionAction.Read}
          a={SubjectName.Courses}
          isIconOnly
          size="sm"
          variant="outline"
          onPress={() => navigate(`/courses/${row.original.id}`)}
        >
          <LuEye className="size-4" />
        </MyButton>
        <MyButton
          I={PermissionAction.Update}
          a={SubjectName.Courses}
          isIconOnly
          size="sm"
          variant="outline"
          onPress={() => navigate(`/courses/${row.original.id}/edit`)}
        >
          <LuPencil className="size-4" />
        </MyButton>
        <ConfirmWrapper
          I={PermissionAction.Delete}
          a={SubjectName.Courses}
          isDisabled={isDeleting}
          title={t('courses.deleteTitle')}
          description={t('courses.deleteConfirm', { name: row.original.code })}
          onConfirm={handleDelete}
        >
          <MyButton
            I={PermissionAction.Delete}
            a={SubjectName.Courses}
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
              {ability.can(PermissionAction.Read, SubjectName.Courses) && (
                <Dropdown.Item
                  id="view"
                  textValue={t('common.view')}
                  onPress={() => navigate(`/courses/${row.original.id}`)}
                >
                  <span className="flex items-center gap-2">
                    <LuEye className="size-4" />
                    {t('common.view')}
                  </span>
                </Dropdown.Item>
              )}
              {ability.can(PermissionAction.Update, SubjectName.Courses) && (
                <Dropdown.Item
                  id="edit"
                  textValue={t('common.edit')}
                  onPress={() => navigate(`/courses/${row.original.id}/edit`)}
                >
                  <span className="flex items-center gap-2">
                    <LuPencil className="size-4" />
                    {t('common.edit')}
                  </span>
                </Dropdown.Item>
              )}
              {ability.can(PermissionAction.Delete, SubjectName.Courses) && (
                <Dropdown.Item
                  id="delete"
                  textValue={t('common.delete')}
                  className="text-danger"
                  isDisabled={isDeleting}
                >
                  <ConfirmWrapper
                    isDisabled={isDeleting}
                    title={t('courses.deleteTitle')}
                    description={t('courses.deleteConfirm', {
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

interface CoursesTableProps {
  data: Course[];
  isLoading?: boolean;
  page?: number;
  take?: number;
  total?: number;
}

export default function CoursesTable({
  data,
  isLoading,
  page,
  take,
  total,
}: CoursesTableProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { mutate: deleteCourse, isPending: isDeleting } = useDeleteCourse();

  const columns = useMemo(
    () => [
      columnHelper.accessor('code', {
        enableSorting: false,
        header: t('courses.table.code'),
        cell: (info) => (
          <span className="font-mono text-sm">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('name', {
        enableSorting: false,
        header: t('courses.table.name'),
      }),
      columnHelper.display({
        id: 'level',
        header: t('courses.table.level'),
        cell: ({ row }) => (
          <span className="text-sm">
            {row.original.level.program.name} › {row.original.level.name}
          </span>
        ),
      }),
      columnHelper.accessor('totalSessions', {
        enableSorting: false,
        header: t('courses.table.totalSessions'),
        cell: (info) => info.getValue() ?? t('courses.flexible'),
      }),
      columnHelper.accessor('sessionMinutes', {
        enableSorting: false,
        header: t('courses.table.sessionMinutes'),
        cell: (info) => info.getValue() ?? '-',
      }),
      columnHelper.accessor('status', {
        enableSorting: false,
        header: t('courses.table.status'),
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
      columnHelper.display({
        id: 'actions',
        header: t('common.actions'),
        cell: ({ row, table }) => (
          <CourseActionsCell
            row={row}
            navigate={navigate}
            deleteCourse={deleteCourse}
            isDeleting={!!table.options.meta?.isDeleting}
            t={t}
          />
        ),
      }),
    ],
    [t, navigate, deleteCourse],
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
      ariaLabel="Courses table"
      isLoading={isLoading}
      footer={<FooterTable page={page} take={take} total={total} />}
    />
  );
}
