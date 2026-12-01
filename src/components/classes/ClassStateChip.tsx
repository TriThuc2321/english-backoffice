import { Chip } from '@heroui/react';
import { useTranslation } from 'react-i18next';

import { ClassState } from '@/types/class';

const stateColorMap: Record<
  ClassState,
  'default' | 'warning' | 'success' | 'danger'
> = {
  [ClassState.PLANNED]: 'warning',
  [ClassState.ONGOING]: 'success',
  [ClassState.FINISHED]: 'default',
  [ClassState.CANCELLED]: 'danger',
};

const ClassStateChip = ({ state }: { state: ClassState }) => {
  const { t } = useTranslation();
  return (
    <Chip color={stateColorMap[state]} size="sm" variant="soft">
      <Chip.Label>{t(`classes.state.${state}`)}</Chip.Label>
    </Chip>
  );
};

export default ClassStateChip;
