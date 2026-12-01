import type { Dayjs } from 'dayjs';

import { Button, cn } from '@heroui/react';
import dayjs from 'dayjs';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuPlus } from 'react-icons/lu';

import {
  DATE_FORMAT,
  layoutDayEvents,
  minutesToTime,
  type Occurrence,
} from '@/utils/classCalendar';

import type { CalendarSlot } from './types';

import ClassEventPopover from './ClassEventPopover';
import { EVENT_STYLES } from './eventStyles';

const HOUR_HEIGHT = 48;
const DAY_MINUTES = 24 * 60;
const SNAP = 15;
const HOURS = Array.from({ length: 24 }, (_, h) => h);

type Drag = { date: string; anchor: number; current: number };

type ClassCalendarWeekProps = {
  days: Dayjs[];
  byDate: Map<string, Occurrence[]>;
  canCreate: boolean;
  pendingSlot: CalendarSlot | null;
  isReady: boolean;
  onSelectSlot: (slot: CalendarSlot) => void;
};

const toPx = (minutes: number) => (minutes / 60) * HOUR_HEIGHT;

const minutesAt = (e: React.PointerEvent<HTMLDivElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const raw = ((e.clientY - rect.top) / HOUR_HEIGHT) * 60;
  return Math.max(0, Math.min(DAY_MINUTES, Math.round(raw / SNAP) * SNAP));
};

const useNow = () => {
  const [now, setNow] = useState(() => dayjs());
  useEffect(() => {
    const id = window.setInterval(() => setNow(dayjs()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
};

const EventBlock = ({ occurrence }: { occurrence: Occurrence }) => {
  const { t } = useTranslation();
  const { classItem, startTime, endTime } = occurrence;
  const isTall = occurrence.endMin - occurrence.startMin >= 45;
  return (
    <div
      className={cn(
        'h-full overflow-hidden rounded-lg border-l-[3px] px-1.5 py-1 text-left text-xs leading-tight transition-colors',
        EVENT_STYLES[classItem.state],
      )}
    >
      <p className="truncate font-semibold">
        {classItem.code}
        {!isTall && (
          <span className="text-muted font-normal"> · {startTime}</span>
        )}
      </p>
      {isTall && (
        <>
          <p className="text-muted truncate">
            {startTime}–{endTime}
          </p>
          <p className="truncate">
            {classItem.campus?.name ?? t('classes.online')}
          </p>
        </>
      )}
    </div>
  );
};

const DraftBlock = ({ start, end }: { start: number; end: number }) => (
  <div
    className="border-accent bg-accent/20 text-accent pointer-events-none absolute inset-x-1 z-20 rounded-lg border-2 border-dashed px-1.5 py-1 text-xs font-semibold"
    style={{ top: toPx(start), height: Math.max(toPx(end - start), 16) }}
  >
    {minutesToTime(start)}–{minutesToTime(end)}
  </div>
);

const ClassCalendarWeek = ({
  days,
  byDate,
  canCreate,
  pendingSlot,
  isReady,
  onSelectSlot,
}: ClassCalendarWeekProps) => {
  const { t } = useTranslation();
  const now = useNow();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const weekKey = days[0]?.format(DATE_FORMAT);

  const layouts = useMemo(
    () =>
      new Map(
        days.map((d) => {
          const key = d.format(DATE_FORMAT);
          return [key, layoutDayEvents(byDate.get(key) ?? [])];
        }),
      ),
    [days, byDate],
  );

  const firstStart = useMemo(() => {
    let min = Infinity;
    for (const list of layouts.values())
      for (const o of list) min = Math.min(min, o.startMin);
    return Number.isFinite(min) ? min : 7 * 60;
  }, [layouts]);

  const scrolledWeek = useRef<string | undefined>(undefined);
  useEffect(() => {
    // Re-anchor only when the visible week changes, not on every refetch.
    if (!isReady || scrolledWeek.current === weekKey) return;
    scrolledWeek.current = weekKey;
    scrollRef.current?.scrollTo({ top: toPx(Math.max(0, firstStart - 60)) });
  }, [isReady, weekKey, firstStart]);

  const finishDrag = () => {
    if (!drag) return;
    const low = Math.min(drag.anchor, drag.current);
    const high = Math.max(drag.anchor, drag.current);
    setDrag(null);
    if (high - low < SNAP) {
      const start = Math.min(
        Math.floor(drag.anchor / 30) * 30,
        DAY_MINUTES - 60,
      );
      onSelectSlot({
        date: drag.date,
        startTime: minutesToTime(start),
        endTime: minutesToTime(start + 60),
        isDefaultDuration: true,
      });
      return;
    }
    onSelectSlot({
      date: drag.date,
      startTime: minutesToTime(low),
      endTime: minutesToTime(Math.min(high, DAY_MINUTES - 1)),
    });
  };

  const draftFor = (date: string) => {
    if (drag?.date === date) {
      const low = Math.min(drag.anchor, drag.current);
      const high = Math.max(drag.anchor, drag.current);
      return high - low < SNAP ? null : { start: low, end: high };
    }
    if (pendingSlot?.date === date && pendingSlot.startTime) {
      const [sh, sm] = pendingSlot.startTime.split(':').map(Number);
      const [eh, em] = (pendingSlot.endTime ?? pendingSlot.startTime)
        .split(':')
        .map(Number);
      return { start: sh * 60 + sm, end: eh * 60 + em };
    }
    return null;
  };

  const gridCols = 'grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]';

  return (
    <>
      {/* Agenda list on small screens: a 7-column time grid does not fit. */}
      <div className="flex flex-col gap-3 md:hidden">
        {days.map((d) => {
          const key = d.format(DATE_FORMAT);
          const list = byDate.get(key) ?? [];
          const isToday = d.isSame(now, 'day');
          return (
            <section key={key} className="rounded-2xl border p-3">
              <div className="mb-2 flex items-center justify-between">
                <h4
                  className={cn(
                    'text-sm font-semibold',
                    isToday && 'text-accent',
                  )}
                >
                  {t(`classes.weekdays.${d.isoWeekday()}`)}, {d.format('DD/MM')}
                </h4>
                {canCreate && (
                  <Button
                    isIconOnly
                    size="sm"
                    variant="ghost"
                    aria-label={t('classes.calendar.createOn', {
                      date: d.format('DD/MM/YYYY'),
                    })}
                    onPress={() => onSelectSlot({ date: key })}
                  >
                    <LuPlus className="size-4" />
                  </Button>
                )}
              </div>
              {list.length === 0 ? (
                <p className="text-muted text-xs">
                  {t('classes.calendar.noSessions')}
                </p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {list.map((o) => (
                    <ClassEventPopover key={o.key} occurrence={o}>
                      <div
                        className={cn(
                          'flex items-center gap-2 rounded-lg border-l-[3px] px-2 py-1.5 text-sm',
                          EVENT_STYLES[o.classItem.state],
                        )}
                      >
                        <span className="text-muted shrink-0 text-xs tabular-nums">
                          {o.startTime}–{o.endTime}
                        </span>
                        <span className="truncate font-medium">
                          {o.classItem.code} · {o.classItem.name}
                        </span>
                      </div>
                    </ClassEventPopover>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="hidden overflow-hidden rounded-2xl border md:block">
        <div
          ref={scrollRef}
          className="max-h-[calc(100dvh-21rem)] min-h-96 overflow-y-auto"
        >
          <div
            className={cn(gridCols, 'bg-surface sticky top-0 z-40 border-b')}
          >
            <div />
            {days.map((d) => {
              const isToday = d.isSame(now, 'day');
              return (
                <div
                  key={d.format(DATE_FORMAT)}
                  className="flex flex-col items-center gap-0.5 border-l py-2"
                >
                  <span
                    className={cn(
                      'text-muted text-xs font-medium uppercase',
                      isToday && 'text-accent',
                    )}
                  >
                    {t(`classes.weekdays.${d.isoWeekday()}`)}
                  </span>
                  <span
                    className={cn(
                      'flex size-8 items-center justify-center rounded-full text-lg font-semibold tabular-nums',
                      isToday && 'bg-accent text-accent-foreground',
                    )}
                  >
                    {d.format('D')}
                  </span>
                </div>
              );
            })}
          </div>

          <div className={cn(gridCols, 'relative')}>
            <div className="relative" style={{ height: toPx(DAY_MINUTES) }}>
              {HOURS.slice(1).map((h) => (
                <span
                  key={h}
                  className="text-muted absolute right-2 -translate-y-1/2 text-[11px] tabular-nums"
                  style={{ top: toPx(h * 60) }}
                >
                  {String(h).padStart(2, '0')}:00
                </span>
              ))}
            </div>

            {days.map((d) => {
              const key = d.format(DATE_FORMAT);
              const events = layouts.get(key) ?? [];
              const isToday = d.isSame(now, 'day');
              const draft = draftFor(key);
              return (
                <div
                  key={key}
                  className={cn(
                    'relative touch-none border-l select-none',
                    canCreate && 'cursor-cell',
                    isToday && 'bg-accent/[0.03]',
                  )}
                  style={{ height: toPx(DAY_MINUTES) }}
                  onPointerDown={(e) => {
                    if (!canCreate || e.button !== 0) return;
                    const m = minutesAt(e);
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDrag({ date: key, anchor: m, current: m });
                  }}
                  onPointerMove={(e) => {
                    if (drag?.date !== key) return;
                    const m = minutesAt(e);
                    if (m !== drag.current) setDrag({ ...drag, current: m });
                  }}
                  onPointerUp={finishDrag}
                  onPointerCancel={() => setDrag(null)}
                >
                  {HOURS.map((h) => (
                    <div
                      key={h}
                      className="border-border/70 pointer-events-none absolute inset-x-0 border-t"
                      style={{ top: toPx(h * 60) }}
                    />
                  ))}

                  {events.map((o) => (
                    <ClassEventPopover
                      key={o.key}
                      occurrence={o}
                      className="absolute z-10 p-px"
                      style={{
                        top: toPx(o.startMin),
                        height: Math.max(toPx(o.endMin - o.startMin), 20),
                        left: `${(o.column / o.columns) * 100}%`,
                        width: `${100 / o.columns}%`,
                      }}
                    >
                      <EventBlock occurrence={o} />
                    </ClassEventPopover>
                  ))}

                  {draft && <DraftBlock start={draft.start} end={draft.end} />}

                  {isToday && (
                    <div
                      className="pointer-events-none absolute inset-x-0 z-30 flex items-center"
                      style={{ top: toPx(now.hour() * 60 + now.minute()) }}
                      aria-hidden
                    >
                      <span className="bg-danger -ml-1 size-2 rounded-full" />
                      <span className="bg-danger h-0.5 flex-1" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

export default ClassCalendarWeek;
