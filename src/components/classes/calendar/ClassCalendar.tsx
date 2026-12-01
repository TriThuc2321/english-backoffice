import type { Key } from '@heroui/react';

import {
  Button,
  Spinner,
  ToggleButton,
  ToggleButtonGroup,
  cn,
} from '@heroui/react';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuChevronLeft, LuChevronRight, LuPlus } from 'react-icons/lu';
import { useSearchParams } from 'react-router';

import type { ClassState } from '@/types/class';

import { useCan } from '@/configs/casl/can.config';
import { EMPTY_LIST } from '@/constants/common';
import { useGetClasses } from '@/hooks/apis/classes';
import { PermissionAction, SubjectName } from '@/types/auth';
import { ClassState as ClassStateEnum } from '@/types/class';
import {
  DATE_FORMAT,
  expandOccurrences,
  getCalendarRange,
  groupByDate,
  type CalendarMode,
} from '@/utils/classCalendar';

import type { CalendarSlot } from './types';

import ClassCalendarMonth from './ClassCalendarMonth';
import ClassCalendarWeek from './ClassCalendarWeek';
import { EVENT_DOT } from './eventStyles';
import QuickCreateClassDrawer, {
  type QuickCreatePrefill,
} from './QuickCreateClassDrawer';

type ClassCalendarProps = {
  filters: {
    campusId?: string;
    courseId?: string;
    teacherId?: string;
    state?: ClassState;
  };
  prefill: QuickCreatePrefill;
};

const ClassCalendar = ({ filters, prefill }: ClassCalendarProps) => {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [slot, setSlot] = useState<CalendarSlot | null>(null);
  const canCreate = useCan().can(PermissionAction.Create, SubjectName.Classes);

  const mode: CalendarMode =
    searchParams.get('mode') === 'week' ? 'week' : 'month';
  const dateParam = searchParams.get('date');
  const anchor = useMemo(
    () =>
      dateParam && dayjs(dateParam).isValid() ? dayjs(dateParam) : dayjs(),
    [dateParam],
  );
  const { start, end, days } = useMemo(
    () => getCalendarRange(mode, anchor),
    [mode, anchor],
  );
  const from = start.format(DATE_FORMAT);
  const to = end.format(DATE_FORMAT);

  const { data, isFetching, isLoading, isPlaceholderData } = useGetClasses({
    take: 1000,
    from,
    to,
    ...filters,
  });
  const classes = data?.data ?? EMPTY_LIST;

  const byDate = useMemo(() => {
    const visible = filters.state
      ? classes
      : classes.filter((c) => c.state !== ClassStateEnum.CANCELLED);
    return groupByDate(expandOccurrences(visible, from, to));
  }, [classes, filters.state, from, to]);

  const navigate = (next: { mode?: CalendarMode; date?: string }) =>
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        if (next.mode) params.set('mode', next.mode);
        if (next.date) params.set('date', next.date);
        return params;
      },
      { replace: true },
    );

  const step = (direction: 1 | -1) =>
    navigate({
      date: anchor
        .add(direction, mode === 'month' ? 'month' : 'week')
        .format(DATE_FORMAT),
    });

  const title =
    mode === 'month'
      ? new Intl.DateTimeFormat(i18n.language, {
          month: 'long',
          year: 'numeric',
        }).format(anchor.toDate())
      : `${start.format('DD/MM')} – ${end.format('DD/MM/YYYY')}`;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onPress={() => navigate({ date: dayjs().format(DATE_FORMAT) })}
        >
          {t('classes.calendar.today')}
        </Button>
        <div className="flex items-center">
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={t('classes.calendar.previous')}
            onPress={() => step(-1)}
          >
            <LuChevronLeft className="size-4" />
          </Button>
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={t('classes.calendar.next')}
            onPress={() => step(1)}
          >
            <LuChevronRight className="size-4" />
          </Button>
        </div>
        <h2 className="text-base font-semibold tabular-nums" aria-live="polite">
          {title}
        </h2>
        {isFetching && <Spinner size="sm" />}

        <div className="ml-auto flex items-center gap-2">
          <ToggleButtonGroup
            aria-label={t('classes.calendar.mode')}
            selectionMode="single"
            disallowEmptySelection
            size="sm"
            selectedKeys={[mode]}
            onSelectionChange={(keys: Set<Key>) => {
              const [key] = keys;
              if (key) navigate({ mode: key as CalendarMode });
            }}
          >
            <ToggleButton id="month">
              {t('classes.calendar.month')}
            </ToggleButton>
            <ToggleButton id="week">{t('classes.calendar.week')}</ToggleButton>
          </ToggleButtonGroup>
          {canCreate && (
            <Button
              size="sm"
              variant="primary"
              onPress={() =>
                setSlot({
                  date: (anchor.isSame(
                    dayjs(),
                    mode === 'month' ? 'month' : 'isoWeek',
                  )
                    ? dayjs()
                    : start
                  ).format(DATE_FORMAT),
                })
              }
            >
              <LuPlus className="size-4" />
              {t('classes.createButton')}
            </Button>
          )}
        </div>
      </div>

      {mode === 'month' ? (
        <ClassCalendarMonth
          anchor={anchor}
          days={days}
          byDate={byDate}
          canCreate={canCreate}
          pendingSlot={slot}
          onSelectSlot={setSlot}
          onOpenDay={(date) => navigate({ mode: 'week', date })}
        />
      ) : (
        <ClassCalendarWeek
          days={days}
          byDate={byDate}
          canCreate={canCreate}
          pendingSlot={slot}
          isReady={!isLoading && !isPlaceholderData}
          onSelectSlot={setSlot}
        />
      )}

      <div className="text-muted flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        {Object.entries(EVENT_DOT).map(([state, dot]) => (
          <span key={state} className="inline-flex items-center gap-1.5">
            <span className={cn('size-2 rounded-full', dot)} />
            {t(`classes.state.${state}`)}
          </span>
        ))}
        {canCreate && (
          <span className="sm:ml-auto">
            {t(
              mode === 'week'
                ? 'classes.calendar.dragHint'
                : 'classes.calendar.clickHint',
            )}
          </span>
        )}
      </div>

      <QuickCreateClassDrawer
        slot={slot}
        prefill={prefill}
        onClose={() => setSlot(null)}
      />
    </div>
  );
};

export default ClassCalendar;
