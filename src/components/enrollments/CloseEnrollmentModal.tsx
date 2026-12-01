import { Button, Label, Modal, TextArea, TextField } from '@heroui/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuUserMinus } from 'react-icons/lu';

import type { Enrollment, EnrollmentClosingState } from '@/types/enrollment';

import DateInput from '@/components/shared/DateInput';
import { NOTE_MAX_LENGTH } from '@/constants/common';
import { useCloseEnrollment } from '@/hooks/apis/enrollments';
import { todayLocal } from '@/utils/datetime';

export type CloseTarget = {
  enrollment: Enrollment;
  state: EnrollmentClosingState;
};

type CloseFormProps = CloseTarget & { onClose: () => void };

const CloseForm = ({ enrollment, state, onClose }: CloseFormProps) => {
  const { t } = useTranslation();
  const [endedAt, setEndedAt] = useState(todayLocal);
  const [note, setNote] = useState('');
  const { mutate: close, isPending } = useCloseEnrollment();

  const submit = () =>
    close(
      {
        id: enrollment.id,
        state,
        endedAt: endedAt || undefined,
        note: note.trim() || undefined,
      },
      { onSuccess: onClose },
    );

  return (
    <>
      <Modal.Body className="flex flex-col gap-4">
        <DateInput
          label={t('enrollments.form.endedAt')}
          value={endedAt}
          onChange={setEndedAt}
        />
        <TextField
          fullWidth
          value={note}
          onChange={setNote}
          maxLength={NOTE_MAX_LENGTH}
        >
          <Label>{t('enrollments.form.note')}</Label>
          <TextArea rows={3} />
        </TextField>
      </Modal.Body>
      <Modal.Footer>
        <Button slot="close" variant="tertiary">
          {t('common.cancel')}
        </Button>
        <Button
          variant={state === 'DROPPED' ? 'danger' : 'primary'}
          isPending={isPending}
          onPress={submit}
        >
          {t(state === 'DROPPED' ? 'enrollments.drop' : 'enrollments.complete')}
        </Button>
      </Modal.Footer>
    </>
  );
};

type CloseEnrollmentModalProps = {
  target: CloseTarget | null;
  onClose: () => void;
};

const CloseEnrollmentModal = ({
  target,
  onClose,
}: CloseEnrollmentModalProps) => {
  const { t } = useTranslation();
  return (
    <Modal.Backdrop
      isOpen={!!target}
      onOpenChange={(open) => !open && onClose()}
    >
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-md">
          <Modal.CloseTrigger />
          {target && (
            <>
              <Modal.Header>
                <Modal.Icon className="bg-accent-soft text-accent-soft-foreground">
                  <LuUserMinus className="size-5" />
                </Modal.Icon>
                <Modal.Heading>
                  {t(`enrollments.closeTitle.${target.state}`, {
                    name: target.enrollment.student.firstName,
                  })}
                </Modal.Heading>
              </Modal.Header>
              <CloseForm {...target} onClose={onClose} />
            </>
          )}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
};

export default CloseEnrollmentModal;
