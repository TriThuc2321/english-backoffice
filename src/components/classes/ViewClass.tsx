import { Button, Chip } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import { LuPencil } from 'react-icons/lu';
import { useNavigate } from 'react-router';

import { ClassRoster } from '@/components/enrollments';
import MyButton from '@/components/shared/Button';
import DetailField, { InfoCard } from '@/components/shared/DetailField';
import { getStatusLabel, statusColorMap } from '@/components/shared/status';
import { useGetClassById } from '@/hooks/apis/classes';
import { PermissionAction, SubjectName } from '@/types/auth';
import { Status } from '@/types/common';
import { formatDateTime } from '@/utils/datetime';

import AuditItem from '../shared/AuditItem';
import ClassStateChip from './ClassStateChip';
import ClassSkeleton from './Skeleton';
import { formatSchedules, teacherLabel } from './toClassPayload';

type ViewClassProps = {
  id: string;
};

const ViewClass = ({ id }: ViewClassProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: classItem, isLoading } = useGetClassById(id);

  if (isLoading) return <ClassSkeleton />;
  if (!classItem) return null;

  const statusChip = (
    <Chip color={statusColorMap[classItem.status]} size="sm" variant="soft">
      <Chip.Label>{getStatusLabel(t, classItem.status)}</Chip.Label>
    </Chip>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-default-50/60 flex items-center gap-4 rounded-3xl border p-5">
        <div className="min-w-0 flex-1">
          <p className="text-default-900 text-base font-semibold">
            {classItem.name}
          </p>
          <p className="text-default-400 font-mono text-xs">{classItem.code}</p>
          <p className="text-default-500 mt-1 text-xs">
            {classItem.course.code} - {classItem.course.name}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <ClassStateChip state={classItem.state} />
          {classItem.status !== Status.ACTIVE && statusChip}
        </div>
      </div>

      <InfoCard title={t('classes.form.basicInfo')}>
        <DetailField label={t('classes.form.state')}>
          <ClassStateChip state={classItem.state} />
        </DetailField>
        <DetailField label={t('common.status')}>{statusChip}</DetailField>
        <DetailField label={t('classes.form.course')}>
          {classItem.course.name}
        </DetailField>
        <DetailField label={t('classes.form.deliveryMode')}>
          {t(`classes.deliveryMode.${classItem.deliveryMode}`)}
        </DetailField>
        <DetailField label={t('classes.form.campus')}>
          {classItem.campus?.name ?? t('classes.online')}
        </DetailField>
        <DetailField label={t('classes.form.capacity')}>
          {classItem.activeEnrollmentCount} /{' '}
          {classItem.capacity ?? t('classes.unlimited')}
        </DetailField>
        <DetailField label={t('classes.form.startDate')}>
          {formatDateTime(classItem.startDate)}
        </DetailField>
        <DetailField label={t('classes.form.endDate')}>
          {formatDateTime(classItem.endDate ?? undefined)}
        </DetailField>
        {classItem.note && (
          <DetailField label={t('classes.form.note')} span="full">
            {classItem.note}
          </DetailField>
        )}
      </InfoCard>

      <InfoCard title={t('classes.form.schedules')}>
        <DetailField label={t('classes.table.schedule')} span="full">
          {classItem.schedules.length
            ? formatSchedules(classItem.schedules, t)
            : t('classes.noSchedules')}
        </DetailField>
      </InfoCard>

      <InfoCard title={t('classes.form.teachers')}>
        {classItem.teachers.length === 0 && (
          <DetailField label={t('classes.form.teachers')} span="full">
            {t('classes.noTeachers')}
          </DetailField>
        )}
        {classItem.teachers.map((teacher) => (
          <DetailField
            key={teacher.id}
            label={t(`classes.teacherRole.${teacher.role}`)}
          >
            <div className="flex flex-col">
              <span>{teacherLabel(teacher)}</span>
              {teacher.email && (
                <span className="text-default-500 text-xs">
                  {teacher.email}
                </span>
              )}
            </div>
          </DetailField>
        ))}
      </InfoCard>

      <InfoCard title={t('classes.rosterTitle')}>
        <div className="sm:col-span-full">
          <ClassRoster classItem={classItem} />
        </div>
      </InfoCard>

      <InfoCard title={t('common.audit')}>
        <DetailField label={t('common.createdBy')}>
          <AuditItem
            user={classItem.auditMetadata?.createdBy}
            dateTime={classItem.auditMetadata?.createdAt}
          />
        </DetailField>
        <DetailField label={t('common.updatedBy')}>
          <AuditItem
            user={classItem.auditMetadata?.updatedBy}
            dateTime={classItem.auditMetadata?.updatedAt}
          />
        </DetailField>
      </InfoCard>

      <div className="flex justify-end gap-2 pt-1">
        <Button variant="outline" onPress={() => navigate('/classes')}>
          {t('common.back')}
        </Button>
        <MyButton
          I={PermissionAction.Update}
          a={SubjectName.Classes}
          variant="primary"
          onPress={() => navigate(`/classes/${id}/edit`)}
        >
          <LuPencil className="size-4" />
          {t('common.edit')}
        </MyButton>
      </div>
    </div>
  );
};

export default ViewClass;
