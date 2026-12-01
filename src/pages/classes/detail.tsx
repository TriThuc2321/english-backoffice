import { Breadcrumbs, Card } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import { useParams, type MetaFunction } from 'react-router';

import { ViewClass } from '@/components/classes';
import { pageMeta } from '@/utils/metadata';

export const meta: MetaFunction = () =>
  pageMeta('Class Detail', 'View class details.');

export default function ViewClassPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs>
        <Breadcrumbs.Item href="/classes">
          {t('sidebar.classes')}
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>{t('classes.detailTitle')}</Breadcrumbs.Item>
      </Breadcrumbs>

      <Card className="mx-auto w-full max-w-3xl">
        <Card.Content>{id && <ViewClass id={id} />}</Card.Content>
      </Card>
    </div>
  );
}
