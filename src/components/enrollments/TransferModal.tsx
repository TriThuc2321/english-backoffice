import { Button, Modal, Switch } from '@heroui/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuArrowRightLeft } from 'react-icons/lu';

import type { Enrollment } from '@/types/enrollment';

import DateInput from '@/components/shared/DateInput';
import { useDebounce } from '@/hooks';
import { useGetClasses } from '@/hooks/apis/classes';
import { useTransferEnrollment } from '@/hooks/apis/enrollments';
import { ClassState } from '@/types/class';
import { todayLocal } from '@/utils/datetime';

import EntityPicker, { type PickerOption } from './EntityPicker';

const OPEN_STATES = [ClassState.PLANNED, ClassState.ONGOING];

type TransferFormProps = {
  enrollment: Enrollment;
  onClose: () => void;
};

const TransferForm = ({ enrollment, onClose }: TransferFormProps) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [target, setTarget] = useState<PickerOption | null>(null);
  const [date, setDate] = useState(todayLocal);
  const [allCourses, setAllCourses] = useState(false);
  const debounced = useDebounce(target ? '' : search, 300);
  const { data } = useGetClasses({
    search: debounced || undefined,
    courseId: allCourses ? undefined : enrollment.class.course.id,
    take: 50,
  });
  const { mutate: transfer, isPending } = useTransferEnrollment();

  const options = (data?.data ?? [])
    .filter(
      (c) => c.id !== enrollment.class.id && OPEN_STATES.includes(c.state),
    )
    .map((c) => ({
      id: c.id,
      label: `${c.code} - ${c.name}`,
      description: c.course.name,
    }));

  const submit = () => {
    if (!target) return;
    transfer(
      { id: enrollment.id, classId: target.id, date: date || undefined },
      { onSuccess: onClose },
    );
  };

  return (
    <>
      <Modal.Body className="flex flex-col gap-4">
        <EntityPicker
          label={t('enrollments.form.targetClass')}
          placeholder={t('enrollments.form.classSearch')}
          options={options}
          selected={target}
          search={search}
          onSearchChange={setSearch}
          onSelect={setTarget}
        />
        <Switch isSelected={allCourses} onChange={setAllCourses}>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          <Switch.Content>
            {t('enrollments.form.showAllCourses')}
          </Switch.Content>
        </Switch>
        <DateInput
          label={t('enrollments.form.transferDate')}
          value={date}
          onChange={setDate}
        />
      </Modal.Body>
      <Modal.Footer>
        <Button slot="close" variant="tertiary">
          {t('common.cancel')}
        </Button>
        <Button isDisabled={!target} isPending={isPending} onPress={submit}>
          {t('enrollments.transfer')}
        </Button>
      </Modal.Footer>
    </>
  );
};

type TransferModalProps = {
  enrollment: Enrollment | null;
  onClose: () => void;
};

const TransferModal = ({ enrollment, onClose }: TransferModalProps) => {
  const { t } = useTranslation();
  return (
    <Modal.Backdrop
      isOpen={!!enrollment}
      onOpenChange={(open) => !open && onClose()}
    >
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-md">
          <Modal.CloseTrigger />
          {enrollment && (
            <>
              <Modal.Header>
                <Modal.Icon className="bg-accent-soft text-accent-soft-foreground">
                  <LuArrowRightLeft className="size-5" />
                </Modal.Icon>
                <Modal.Heading>
                  {t('enrollments.transferTitle', {
                    name: enrollment.student.firstName,
                  })}
                </Modal.Heading>
              </Modal.Header>
              <TransferForm enrollment={enrollment} onClose={onClose} />
            </>
          )}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
};

export default TransferModal;
