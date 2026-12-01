import type { Dayjs } from 'dayjs';

import { cn } from '@heroui/react';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { LuPlus } from 'react-icons/lu';

import { DATE_FORMAT, type Occurrence } from '@/utils/classCalendar';

import type { CalendarSlot } from './types';

import ClassEventPopover from './ClassEventPopover';
import { EVENT_DOT, EVENT_STYLES } from './eventStyles';

const MAX_VISIBLE = 3;
const PHONE_QUERY = '(max-width: 639px)';
const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7];

type ClassCalendarMonthProps = {
  anchor: Dayjs;
  days: Dayjs[];
  byDate: Map<string, Occurrence[]>;
  canCreate: boolean;
  pendingSlot: CalendarSlot | null;
  onSelectSlot: (slot: CalendarSlot) => void;
  onOpenDay: (date: string) => void;
};

const ClassCalendarMonth = ({
  anchor,
  days,
  byDate,
  canCreate,
  pendingSlot,
  onSelectSlot,
  onOpenDay,
}: ClassCalendarMonthProps) => {
  const { t } = useTranslation();
  const today = dayjs();

  return (
    <div className="overflow-hidden rounded-2xl border">
      <div className="bg-surface grid grid-cols-7 border-b">
        {WEEKDAYS.map((d) => (
          <div
            key={d}
            className="text-muted py-2 text-center text-xs font-medium uppercase"
          >
            {t(`classes.weekdays.${d}`)}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 [&>*:nth-child(7n+1)]:border-l-0">
        {days.map((d) => {
          const key = d.format(DATE_FORMAT);
          const list = byDate.get(key) ?? [];
          const isToday = d.isSame(today, 'day');
          const inMonth = d.isSame(anchor, 'month');
          const isPending = pendingSlot?.date === key;
          const hidden = list.length - MAX_VISIBLE;
          const dateLabel = d.format('DD/MM/YYYY');

          return (
            <div
              key={key}
              className={cn(
                'group relative flex min-h-20 flex-col gap-1 border-b border-l p-1 sm:min-h-28 sm:p-1.5',
                !inMonth && 'bg-default/30',
                (canCreate || list.length > 0) &&
                  'hover:bg-default/40 cursor-pointer',
                isPending && 'ring-accent ring-2 ring-inset',
              )}
              onClick={() => {
                if (list.length && window.matchMedia(PHONE_QUERY).matches)
                  onOpenDay(key);
                else if (canCreate) onSelectSlot({ date: key });
              }}
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  className={cn(
                    'flex size-7 items-center justify-center rounded-full text-sm tabular-nums hover:underline',
                    !inMonth && 'text-muted',
                    isToday && 'bg-accent text-accent-foreground font-semibold',
                  )}
                  aria-label={t('classes.calendar.openDay', {
                    date: dateLabel,
                  })}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenDay(key);
                  }}
                >
                  {d.format('D')}
                </button>
                {canCreate && (
                  <button
                    type="button"
                    className="text-muted hover:text-accent focus-visible:ring-accent rounded-md p-0.5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2"
                    aria-label={t('classes.calendar.createOn', {
                      date: dateLabel,
                    })}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSlot({ date: key });
                    }}
                  >
                    <LuPlus className="size-4" />
                  </button>
                )}
              </div>

              {/* Phones only get dots: event labels do not fit a 1/7 column. */}
              <div className="flex flex-wrap gap-1 sm:hidden">
                {list.map((o) => (
                  <span
                    key={o.key}
                    className={cn(
                      'size-1.5 rounded-full',
                      EVENT_DOT[o.classItem.state],
                    )}
                  />
                ))}
              </div>

              <div className="hidden flex-col gap-0.5 sm:flex">
                {list.slice(0, MAX_VISIBLE).map((o) => (
                  <ClassEventPopover key={o.key} occurrence={o}>
                    <div
                      className={cn(
                        'flex items-center gap-1 truncate rounded-md border-l-[3px] px-1.5 py-0.5 text-xs',
                        EVENT_STYLES[o.classItem.state],
                      )}
                    >
                      <span className="text-muted tabular-nums">
                        {o.startTime}
                      </span>
                      <span className="truncate font-medium">
                        {o.classItem.code}
                      </span>
                    </div>
                  </ClassEventPopover>
                ))}
                {hidden > 0 && (
                  <button
                    type="button"
                    className="text-muted hover:text-foreground w-fit rounded px-1.5 text-left text-xs font-medium hover:underline"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenDay(key);
                    }}
                  >
                    {t('classes.calendar.more', { count: hidden })}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ClassCalendarMonth;
