import type { Key } from '@heroui/react';

import { Card, Input, Label, Tabs, TextField } from '@heroui/react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuPlus } from 'react-icons/lu';
import { useNavigate, useSearchParams, type MetaFunction } from 'react-router';

import { ClassesTable } from '@/components/classes';
import ClassCalendar from '@/components/classes/calendar/ClassCalendar';
import { TeacherPicker } from '@/components/classes/TeachersField';
import MyButton from '@/components/shared/Button';
import FilterSelect from '@/components/shared/FilterSelect';
import { useCan } from '@/configs/casl/can.config';
import { EMPTY_LIST } from '@/constants/common';
import { useDebounce } from '@/hooks';
import { useGetCampuses } from '@/hooks/apis/campuses';
import { useCanReadTeacherUsers, useGetClasses } from '@/hooks/apis/classes';
import { useGetCourses } from '@/hooks/apis/courses';
import { PermissionAction, SubjectName } from '@/types/auth';
import { ClassState } from '@/types/class';
import { pageMeta } from '@/utils/metadata';

export const meta: MetaFunction = () =>
  pageMeta('Classes', 'Manage classes in the MyEnglish platform.');

const ALL = 'all';

type FilterKey = 'campusId' | 'courseId' | 'state' | 'teacherId';

export default function ClassesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get('page') ?? 1);
  const take = Number(searchParams.get('take') ?? 10);
  const campusId = searchParams.get('campusId') ?? '';
  const courseId = searchParams.get('courseId') ?? '';
  const state = (searchParams.get('state') ?? '') as ClassState | '';
  const teacherId = searchParams.get('teacherId') ?? '';
  const isCalendar = searchParams.get('view') === 'calendar';

  const setView = (view: Key) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (view === 'calendar') next.set('view', 'calendar');
        else {
          next.delete('view');
          next.delete('mode');
          next.delete('date');
        }
        next.delete('page');
        return next;
      },
      { replace: true },
    );

  const searchParam = searchParams.get('search') ?? '';

  const [search, setSearch] = useState(searchParam);
  const debouncedSearch = useDebounce(search, 500);

  const setFilter = (key: FilterKey, value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value || value === ALL) next.delete(key);
        else next.set(key, value);
        next.delete('page');
        return next;
      },
      { replace: true },
    );
  };

  useEffect(() => {
    const next = debouncedSearch.trim();
    if (next === searchParam) return;
    setSearchParams(
      (prev) => {
        if (next) prev.set('search', next);
        else prev.delete('search');
        prev.delete('page');
        return prev;
      },
      { replace: true },
    );
  }, [debouncedSearch, searchParam, setSearchParams]);

  const ability = useCan();
  const canReadCampuses = ability.can(
    PermissionAction.Read,
    SubjectName.Campuses,
  );
  const canReadCourses = ability.can(
    PermissionAction.Read,
    SubjectName.Courses,
  );
  const canReadTeachers = useCanReadTeacherUsers();
  const { data: campusesData } = useGetCampuses(
    { take: 1000 },
    { enabled: canReadCampuses },
  );
  const { data: coursesData } = useGetCourses(
    { take: 1000 },
    { enabled: canReadCourses },
  );

  const { data, isLoading } = useGetClasses(
    {
      page,
      take,
      search: searchParam || undefined,
      campusId: campusId || undefined,
      courseId: courseId || undefined,
      state: state || undefined,
      teacherId: teacherId || undefined,
    },
    !isCalendar,
  );

  const classes = data?.data ?? EMPTY_LIST;
  const selectedCourse = coursesData?.data?.find((c) => c.id === courseId);
  const total = data?.meta?.totalCount ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <Tabs
        selectedKey={isCalendar ? 'calendar' : 'list'}
        onSelectionChange={setView}
      >
        <Tabs.ListContainer className="w-fit">
          <Tabs.List
            aria-label={t('classes.calendar.viewLabel')}
            className="w-fit"
          >
            <Tabs.Tab id="list" className="min-w-fit">
              {t('classes.calendar.listView')}
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="calendar">
              {t('classes.calendar.calendarView')}
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>
      <Card>
        <Card.Header className="flex-col justify-between gap-3 md:flex-row md:items-end">
          <div className="flex flex-col flex-wrap gap-3 md:flex-row md:items-end">
            {!isCalendar && (
              <TextField
                value={search}
                onChange={setSearch}
                aria-label="Search classes"
              >
                <Label>{t('common.search')}</Label>
                <Input
                  className="ml-0.5 md:w-56"
                  placeholder={t('classes.searchPlaceholder')}
                />
              </TextField>
            )}
            {canReadCampuses && (
              <FilterSelect
                label={t('classes.filters.campus')}
                value={campusId || ALL}
                options={[
                  { id: ALL, label: t('classes.filters.allCampuses') },
                  ...(campusesData?.data ?? []).map((c) => ({
                    id: c.id,
                    label: c.name,
                  })),
                ]}
                onChange={(value) => setFilter('campusId', value)}
              />
            )}
            {canReadCourses && (
              <FilterSelect
                label={t('classes.filters.course')}
                value={courseId || ALL}
                options={[
                  { id: ALL, label: t('classes.filters.allCourses') },
                  ...(coursesData?.data ?? []).map((c) => ({
                    id: c.id,
                    label: c.name,
                  })),
                ]}
                onChange={(value) => setFilter('courseId', value)}
              />
            )}
            <FilterSelect
              label={t('classes.filters.state')}
              value={state || ALL}
              options={[
                { id: ALL, label: t('classes.filters.allStates') },
                ...Object.values(ClassState).map((s) => ({
                  id: s,
                  label: t(`classes.state.${s}`),
                })),
              ]}
              onChange={(value) => setFilter('state', value)}
            />
            {canReadTeachers && (
              <TeacherPicker
                className="md:w-56"
                label={t('classes.filters.teacher')}
                value={teacherId}
                selectedLabel=""
                allowsClear
                onChange={(id) => setFilter('teacherId', id)}
              />
            )}
          </div>

          {!isCalendar && (
            <MyButton
              className="self-end"
              I={PermissionAction.Create}
              a={SubjectName.Classes}
              variant="primary"
              onPress={() => navigate('/classes/create')}
            >
              <LuPlus className="size-4" />
              {t('classes.createButton')}
            </MyButton>
          )}
        </Card.Header>

        <Card.Content className="p-0">
          {isCalendar ? (
            <ClassCalendar
              filters={{
                campusId: campusId || undefined,
                courseId: courseId || undefined,
                state: state || undefined,
                teacherId: teacherId || undefined,
              }}
              prefill={{
                campusId: campusId || undefined,
                courseId: courseId || undefined,
                courseLabel: selectedCourse?.name,
              }}
            />
          ) : (
            <ClassesTable
              data={classes}
              isLoading={isLoading}
              page={page}
              take={take}
              total={total}
            />
          )}
        </Card.Content>
      </Card>
    </div>
  );
}
