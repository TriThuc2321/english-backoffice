import { Card, Input, Label, TextField } from '@heroui/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuPlus } from 'react-icons/lu';
import { useNavigate, useSearchParams, type MetaFunction } from 'react-router';

import { CoursesTable } from '@/components/courses';
import MyButton from '@/components/shared/Button';
import FilterSelect from '@/components/shared/FilterSelect';
import { useCan } from '@/configs/casl/can.config';
import { EMPTY_LIST } from '@/constants/common';
import { useDebounce } from '@/hooks';
import { useGetCourses } from '@/hooks/apis/courses';
import { useGetLevels } from '@/hooks/apis/levels';
import { useGetPrograms } from '@/hooks/apis/programs';
import { PermissionAction, SubjectName } from '@/types/auth';
import { pageMeta } from '@/utils/metadata';

export const meta: MetaFunction = () =>
  pageMeta('Courses', 'Manage courses in the MyEnglish platform.');

const ALL = 'all';

export default function CoursesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get('page') ?? 1);
  const take = Number(searchParams.get('take') ?? 10);
  const programParam = searchParams.get('programId') ?? '';
  const levelId = searchParams.get('levelId') ?? '';

  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const debouncedSearch = useDebounce(search, 500);

  const ability = useCan();
  const canReadPrograms = ability.can(
    PermissionAction.Read,
    SubjectName.Programs,
  );
  const canReadLevels = ability.can(PermissionAction.Read, SubjectName.Levels);
  const { data: programsData } = useGetPrograms(
    { take: 1000 },
    { enabled: canReadPrograms },
  );
  const { data: levelsData } = useGetLevels(
    {
      take: 1000,
      programId: programParam || undefined,
    },
    { enabled: canReadLevels },
  );
  const programs = programsData?.data ?? EMPTY_LIST;
  const levels = levelsData?.data ?? EMPTY_LIST;

  // A level link (?levelId=) has no program in the URL, so derive it from the level.
  const programId =
    programParam || levels.find((l) => l.id === levelId)?.programId || '';

  const setFilter = (key: 'programId' | 'levelId', value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === ALL) next.delete(key);
        else next.set(key, value);
        if (key === 'programId') next.delete('levelId');
        next.delete('page');
        return next;
      },
      { replace: true },
    );
  };

  const { data, isLoading } = useGetCourses({
    page,
    take,
    search: debouncedSearch || undefined,
    programId: programParam || undefined,
    levelId: levelId || undefined,
  });

  const courses = data?.data ?? EMPTY_LIST;
  const total = data?.meta?.totalCount ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <Card.Header className="flex-col justify-between gap-3 md:flex-row md:items-end">
          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <TextField
              value={search}
              onChange={setSearch}
              aria-label="Search courses"
            >
              <Label>{t('common.search')}</Label>
              <Input
                className="ml-0.5 md:w-64"
                placeholder={t('courses.searchPlaceholder')}
              />
            </TextField>
            {canReadPrograms && (
              <FilterSelect
                label={t('courses.filters.program')}
                value={programId || ALL}
                options={[
                  { id: ALL, label: t('courses.filters.allPrograms') },
                  ...programs.map((p) => ({ id: p.id, label: p.name })),
                ]}
                onChange={(value) => setFilter('programId', value)}
              />
            )}
            {canReadLevels && (
              <FilterSelect
                label={t('courses.filters.level')}
                value={levelId || ALL}
                options={[
                  { id: ALL, label: t('courses.filters.allLevels') },
                  ...levels
                    .filter((l) => !programId || l.programId === programId)
                    .map((l) => ({ id: l.id, label: l.name })),
                ]}
                onChange={(value) => setFilter('levelId', value)}
              />
            )}
          </div>

          <MyButton
            className="self-end"
            I={PermissionAction.Create}
            a={SubjectName.Courses}
            variant="primary"
            onPress={() =>
              navigate(
                levelId
                  ? `/courses/create?levelId=${levelId}`
                  : '/courses/create',
              )
            }
          >
            <LuPlus className="size-4" />
            {t('courses.createButton')}
          </MyButton>
        </Card.Header>

        <Card.Content className="p-0">
          <CoursesTable
            data={courses}
            isLoading={isLoading}
            page={page}
            take={take}
            total={total}
          />
        </Card.Content>
      </Card>
    </div>
  );
}
