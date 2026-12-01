import { Breadcrumbs, Card } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import { useParams, type MetaFunction } from 'react-router';

import { EditCourse } from '@/components/courses';
import { pageMeta } from '@/utils/metadata';

export const meta: MetaFunction = () =>
  pageMeta('Edit Course', 'Edit course details.');

export default function EditCoursePage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs>
        <Breadcrumbs.Item href="/courses">
          {t('sidebar.courses')}
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>{t('courses.editTitle')}</Breadcrumbs.Item>
      </Breadcrumbs>

      <Card className="mx-auto w-full max-w-3xl">
        <Card.Content>{id && <EditCourse id={id} />}</Card.Content>
      </Card>
    </div>
  );
}
