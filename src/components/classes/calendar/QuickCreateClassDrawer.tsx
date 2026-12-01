import { Drawer } from '@heroui/react';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { CreateEditClassFormData } from '@/schemas/class';

import { useCan } from '@/configs/casl/can.config';
import { useCreateClass } from '@/hooks/apis/classes';
import { useGetCourseById } from '@/hooks/apis/courses';
import useCreateEditClassForm from '@/hooks/forms/useCreateEditClass';
import { PermissionAction, SubjectName } from '@/types/auth';
import { isoWeekdayOf, minutesToTime, toMinutes } from '@/utils/classCalendar';

import type { CalendarSlot } from './types';

import ClassForm from '../ClassForm';
import { emptyClassFormValues, toClassPayload } from '../toClassPayload';

export type QuickCreatePrefill = {
  courseId?: string;
  courseLabel?: string;
  campusId?: string;
};

type QuickCreateFormProps = {
  slot: CalendarSlot;
  prefill: QuickCreatePrefill;
  onClose: () => void;
};

const QuickCreateForm = ({ slot, prefill, onClose }: QuickCreateFormProps) => {
  const { mutateAsync: createClass, isPending } = useCreateClass();
  const canReadCourses = useCan().can(
    PermissionAction.Read,
    SubjectName.Courses,
  );
  const form = useCreateEditClassForm({
    defaultValues: {
      ...emptyClassFormValues(),
      startDate: slot.date,
      courseId: prefill.courseId ?? '',
      campusId: prefill.campusId ?? '',
      schedules: [
        {
          weekday: isoWeekdayOf(slot.date),
          startTime: slot.startTime ?? '',
          endTime: slot.endTime ?? '',
        },
      ],
    },
  });
  const courseId = useWatch({ control: form.control, name: 'courseId' });
  const { data: course } = useGetCourseById(canReadCourses ? courseId : '');
  const sessionMinutes = course?.sessionMinutes;

  useEffect(() => {
    if (!slot.isDefaultDuration || !slot.startTime || !sessionMinutes) return;
    if (form.getValues('schedules.0.startTime') !== slot.startTime) return;
    form.setValue(
      'schedules.0.endTime',
      minutesToTime(toMinutes(slot.startTime) + sessionMinutes),
      { shouldDirty: true },
    );
  }, [sessionMinutes, slot, form]);

  const onSubmit = async (values: CreateEditClassFormData) => {
    try {
      await createClass(toClassPayload(values));
      onClose();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <ClassForm
      form={form}
      onSubmit={onSubmit}
      isSubmitting={isPending}
      onCancel={onClose}
      courseLabel={prefill.courseLabel}
    />
  );
};

type QuickCreateClassDrawerProps = {
  slot: CalendarSlot | null;
  prefill: QuickCreatePrefill;
  onClose: () => void;
};

const QuickCreateClassDrawer = ({
  slot,
  prefill,
  onClose,
}: QuickCreateClassDrawerProps) => {
  const { t } = useTranslation();
  const subtitle = slot
    ? [
        `${t(`classes.weekdays.${isoWeekdayOf(slot.date)}`)}, ${dayjs(slot.date).format('DD/MM/YYYY')}`,
        slot.startTime && `${slot.startTime}–${slot.endTime ?? ''}`,
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  return (
    <Drawer.Backdrop
      isOpen={!!slot}
      onOpenChange={(open) => !open && onClose()}
    >
      <Drawer.Content placement="right">
        <Drawer.Dialog className="w-full! max-w-full! sm:w-[42rem]!">
          <Drawer.CloseTrigger />
          <Drawer.Header>
            <Drawer.Heading>
              {t('classes.calendar.quickCreateTitle')}
            </Drawer.Heading>
            <p className="text-muted text-sm">{subtitle}</p>
          </Drawer.Header>
          <Drawer.Body className="text-foreground">
            {slot && (
              <QuickCreateForm
                key={`${slot.date}-${slot.startTime}-${slot.endTime}`}
                slot={slot}
                prefill={prefill}
                onClose={onClose}
              />
            )}
          </Drawer.Body>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
};

export default QuickCreateClassDrawer;
