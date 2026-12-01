import type { Key } from '@heroui/react';

import { Chip, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuFlaskConical } from 'react-icons/lu';
import { type MetaFunction } from 'react-router';

import {
  ActivityFeed,
  CampusCapacity,
  GradingQueue,
  KpiCard,
  NewStudents,
  TodaySessions,
  TopClasses,
  getDashboardMock,
  type Period,
} from '@/components/dashboard';
import { useGetProfile } from '@/hooks/apis/users';
import { pageMeta } from '@/utils/metadata';

export const meta: MetaFunction = () =>
  pageMeta('Dashboard', 'Overview of your MyEnglish management workspace.');

const PERIODS: Period[] = ['7d', '30d', '90d'];

const greetingKey = () => {
  const hour = dayjs().hour();
  if (hour < 12) return 'dashboard.greeting.morning';
  if (hour < 18) return 'dashboard.greeting.afternoon';
  return 'dashboard.greeting.evening';
};

export default function DashboardPage() {
  const { t } = useTranslation();
  const { data: profile } = useGetProfile();
  const [period, setPeriod] = useState<Period>('30d');
  const [loading, setLoading] = useState(true);
  const data = useMemo(() => getDashboardMock(period), [period]);

  // Simulated fetch so the mockup shows loading states on period change
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(timer);
  }, [period]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-foreground text-2xl font-bold">
              {t(greetingKey(), { name: profile?.firstName ?? '' }).trim()}
            </h1>
            <Chip size="sm" variant="soft" color="warning">
              <LuFlaskConical aria-hidden className="size-3" />
              <Chip.Label>{t('dashboard.sampleData')}</Chip.Label>
            </Chip>
          </div>
          <p className="text-muted text-sm">
            {t('dashboard.subtitle', { date: dayjs().format('DD/MM/YYYY') })}
          </p>
        </div>
        <ToggleButtonGroup
          aria-label={t('dashboard.period.label')}
          selectionMode="single"
          disallowEmptySelection
          size="sm"
          selectedKeys={[period]}
          onSelectionChange={(keys: Set<Key>) => {
            const [key] = keys;
            if (key) setPeriod(key as Period);
          }}
        >
          {PERIODS.map((p) => (
            <ToggleButton key={p} id={p}>
              {t(`dashboard.period.${p}`)}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </header>

      <section
        aria-label={t('dashboard.kpi.label')}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        {data.kpis.map((metric) => (
          <KpiCard key={metric.key} metric={metric} loading={loading} />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TodaySessions sessions={data.sessions} loading={loading} />
        </div>
        <GradingQueue items={data.gradingQueue} loading={loading} />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <CampusCapacity items={data.campusCapacity} loading={loading} />
        <TopClasses classes={data.topClasses} loading={loading} />
        <NewStudents
          signups={data.signups}
          students={data.newStudents}
          loading={loading}
        />
      </section>

      <ActivityFeed events={data.activity} loading={loading} />
    </div>
  );
}
