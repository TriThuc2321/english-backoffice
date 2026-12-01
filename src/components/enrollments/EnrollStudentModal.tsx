import { Button, Modal, TextArea, TextField, Label } from '@heroui/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuUserPlus } from 'react-icons/lu';

import DateInput from '@/components/shared/DateInput';
import { NOTE_MAX_LENGTH } from '@/constants/common';
import { useDebounce } from '@/hooks';
import { useEnrollStudent } from '@/hooks/apis/enrollments';
import { useGetStudents } from '@/hooks/apis/students';
import { Status } from '@/types/common';
import { todayLocal } from '@/utils/datetime';

import EntityPicker, { type PickerOption } from './EntityPicker';

type EnrollStudentFormProps = {
  classId: string;
  onClose: () => void;
};

const EnrollStudentForm = ({ classId, onClose }: EnrollStudentFormProps) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [student, setStudent] = useState<PickerOption | null>(null);
  const [enrolledAt, setEnrolledAt] = useState(todayLocal);
  const [note, setNote] = useState('');
  const debounced = useDebounce(student ? '' : search, 300);
  const { data } = useGetStudents({
    search: debounced || undefined,
    take: 20,
    status: Status.ACTIVE,
  });
  const { mutate: enroll, isPending } = useEnrollStudent();

  const options = (data?.data ?? []).map((s) => {
    const phone = s.guardians.find((g) => g.isPrimary)?.phone;
    return {
      id: s.id,
      label: `${s.code} - ${[s.firstName, s.lastName].filter(Boolean).join(' ')}`,
      description: phone
        ? t('enrollments.form.guardianPhone', { phone })
        : undefined,
    };
  });

  const submit = () => {
    if (!student) return;
    enroll(
      {
        classId,
        studentId: student.id,
        enrolledAt: enrolledAt || undefined,
        note: note.trim() || undefined,
      },
      { onSuccess: onClose },
    );
  };

  return (
    <>
      <Modal.Body className="flex flex-col gap-4">
        <EntityPicker
          label={t('enrollments.form.student')}
          placeholder={t('enrollments.form.studentSearch')}
          options={options}
          selected={student}
          search={search}
          onSearchChange={setSearch}
          onSelect={setStudent}
        />
        <DateInput
          label={t('enrollments.form.enrolledAt')}
          value={enrolledAt}
          onChange={setEnrolledAt}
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
        <Button isDisabled={!student} isPending={isPending} onPress={submit}>
          {t('enrollments.enrollStudent')}
        </Button>
      </Modal.Footer>
    </>
  );
};

type EnrollStudentModalProps = {
  classId: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

const EnrollStudentModal = ({
  classId,
  isOpen,
  onOpenChange,
}: EnrollStudentModalProps) => {
  const { t } = useTranslation();
  return (
    <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-md">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Icon className="bg-accent-soft text-accent-soft-foreground">
              <LuUserPlus className="size-5" />
            </Modal.Icon>
            <Modal.Heading>{t('enrollments.enrollTitle')}</Modal.Heading>
          </Modal.Header>
          <EnrollStudentForm
            classId={classId}
            onClose={() => onOpenChange(false)}
          />
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
};

export default EnrollStudentModal;
