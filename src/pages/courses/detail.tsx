import { Breadcrumbs, Card } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import { useParams, type MetaFunction } from 'react-router';

import { ViewCourse } from '@/components/courses';
import { pageMeta } from '@/utils/metadata';

export const meta: MetaFunction = () =>
  pageMeta('Course Detail', 'View course details.');

export default function ViewCoursePage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs>
        <Breadcrumbs.Item href="/courses">
          {t('sidebar.courses')}
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>{t('courses.detailTitle')}</Breadcrumbs.Item>
      </Breadcrumbs>

      <Card className="mx-auto w-full max-w-3xl">
        <Card.Content>{id && <ViewCourse id={id} />}</Card.Content>
      </Card>
    </div>
  );
}
