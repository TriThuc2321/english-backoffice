import { Button, Popover } from '@heroui/react';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import {
  LuClock,
  LuMapPin,
  LuPencil,
  LuUser,
  LuUsers,
  LuBookOpen,
} from 'react-icons/lu';
import { useNavigate } from 'react-router';

import type { Occurrence } from '@/utils/classCalendar';

import MyButton from '@/components/shared/Button';
import { PermissionAction, SubjectName } from '@/types/auth';
import { isoWeekdayOf } from '@/utils/classCalendar';

import ClassStateChip from '../ClassStateChip';
import { mainTeacher, teacherLabel } from '../toClassPayload';

type ClassEventPopoverProps = {
  occurrence: Occurrence;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

const Row = ({
  icon: Icon,
  children,
}: {
  icon: typeof LuClock;
  children: React.ReactNode;
}) => (
  <div className="flex items-start gap-2 text-sm">
    <Icon className="text-muted mt-0.5 size-4 shrink-0" aria-hidden />
    <span className="min-w-0">{children}</span>
  </div>
);

const ClassEventPopover = ({
  occurrence,
  className,
  style,
  children,
}: ClassEventPopoverProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { classItem, date, startTime, endTime } = occurrence;
  const teacher = mainTeacher(classItem.teachers);

  return (
    // Keeps a press on the event from starting a new-class selection underneath.
    <div
      className={className}
      style={style}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <Popover>
        <Popover.Trigger
          className="h-full w-full"
          tabIndex={0}
          aria-label={`${classItem.code} ${startTime}–${endTime}`}
        >
          {children}
        </Popover.Trigger>
        <Popover.Content placement="right top" className="w-80 max-w-[90vw]">
          <Popover.Dialog className="flex flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Popover.Heading className="truncate text-base font-semibold">
                  {classItem.name}
                </Popover.Heading>
                <p className="text-muted font-mono text-xs">{classItem.code}</p>
              </div>
              <ClassStateChip state={classItem.state} />
            </div>

            <div className="flex flex-col gap-2">
              <Row icon={LuClock}>
                {t(`classes.weekdays.${isoWeekdayOf(date)}`)},{' '}
                {dayjs(date).format('DD/MM/YYYY')} · {startTime}–{endTime}
              </Row>
              <Row icon={LuBookOpen}>
                {classItem.course.code} - {classItem.course.name}
              </Row>
              <Row icon={LuMapPin}>
                {classItem.campus?.name ?? t('classes.online')}
              </Row>
              <Row icon={LuUser}>
                {teacher ? teacherLabel(teacher) : t('classes.noTeachers')}
              </Row>
              <Row icon={LuUsers}>
                {classItem.activeEnrollmentCount} /{' '}
                {classItem.capacity ?? t('classes.unlimited')}
              </Row>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <MyButton
                I={PermissionAction.Update}
                a={SubjectName.Classes}
                size="sm"
                variant="outline"
                onPress={() => navigate(`/classes/${classItem.id}/edit`)}
              >
                <LuPencil className="size-4" />
                {t('common.edit')}
              </MyButton>
              <Button
                size="sm"
                variant="primary"
                onPress={() => navigate(`/classes/${classItem.id}`)}
              >
                {t('classes.calendar.viewDetail')}
              </Button>
            </div>
          </Popover.Dialog>
        </Popover.Content>
      </Popover>
    </div>
  );
};

export default ClassEventPopover;
