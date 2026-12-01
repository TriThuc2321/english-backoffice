import { Chip } from '@heroui/react';
import { useTranslation } from 'react-i18next';

import { EnrollmentState } from '@/types/enrollment';

const stateColorMap: Record<
  EnrollmentState,
  'default' | 'accent' | 'success' | 'danger'
> = {
  [EnrollmentState.ACTIVE]: 'success',
  [EnrollmentState.TRANSFERRED]: 'accent',
  [EnrollmentState.DROPPED]: 'danger',
  [EnrollmentState.COMPLETED]: 'default',
};

const EnrollmentStateChip = ({ state }: { state: EnrollmentState }) => {
  const { t } = useTranslation();
  return (
    <Chip color={stateColorMap[state]} size="sm" variant="soft">
      <Chip.Label>{t(`enrollments.state.${state}`)}</Chip.Label>
    </Chip>
  );
};

export default EnrollmentStateChip;
