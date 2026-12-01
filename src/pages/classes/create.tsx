import { Breadcrumbs, Card } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import { type MetaFunction } from 'react-router';

import { CreateClass } from '@/components/classes';
import { pageMeta } from '@/utils/metadata';

export const meta: MetaFunction = () =>
  pageMeta('Create Class', 'Create a new class.');

export default function CreateClassPage() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs>
        <Breadcrumbs.Item href="/classes">
          {t('sidebar.classes')}
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>{t('classes.createTitle')}</Breadcrumbs.Item>
      </Breadcrumbs>

      <Card className="mx-auto w-full max-w-3xl">
        <Card.Content>
          <CreateClass />
        </Card.Content>
      </Card>
    </div>
  );
}
