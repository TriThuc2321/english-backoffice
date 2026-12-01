import { Chip } from '@heroui/react';
import { useTranslation } from 'react-i18next';

import { ClassState } from '@/types/class';

const stateColorMap: Record<
  ClassState,
  'default' | 'accent' | 'success' | 'danger'
> = {
  [ClassState.PLANNED]: 'default',
  [ClassState.ONGOING]: 'success',
  [ClassState.FINISHED]: 'accent',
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
