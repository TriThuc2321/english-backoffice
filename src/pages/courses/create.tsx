import type { MetaFunction } from 'react-router';

import { Breadcrumbs, Card } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';

import { CreateCourse } from '@/components/courses';
import { pageMeta } from '@/utils/metadata';

export const meta: MetaFunction = () =>
  pageMeta('Create Course', 'Create a new course.');

export default function CreateCoursePage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const levelId = searchParams.get('levelId') ?? undefined;

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs>
        <Breadcrumbs.Item href="/courses">
          {t('sidebar.courses')}
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>{t('courses.createTitle')}</Breadcrumbs.Item>
      </Breadcrumbs>

      <Card className="mx-auto w-full max-w-3xl">
        <Card.Content>
          <CreateCourse levelId={levelId} />
        </Card.Content>
      </Card>
    </div>
  );
}
