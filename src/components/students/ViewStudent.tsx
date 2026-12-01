import { Button, Chip } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import { LuPencil } from 'react-icons/lu';
import { useNavigate } from 'react-router';

import { StudentEnrollmentHistory } from '@/components/enrollments';
import MyButton from '@/components/shared/Button';
import DetailField, { InfoCard } from '@/components/shared/DetailField';
import { getStatusLabel, statusColorMap } from '@/components/shared/status';
import { useGetStudentById } from '@/hooks/apis/students';
import { PermissionAction, SubjectName } from '@/types/auth';
import { formatDateTime } from '@/utils/datetime';

import AuditItem from '../shared/AuditItem';
import StudentSkeleton from './Skeleton';

type ViewStudentProps = {
  id: string;
};

const ViewStudent = ({ id }: ViewStudentProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: student, isLoading } = useGetStudentById(id);

  if (isLoading) return <StudentSkeleton />;
  if (!student) return null;

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-default-50/60 flex items-center gap-4 rounded-3xl border p-5">
        <div className="min-w-0 flex-1">
          <p className="text-default-900 text-base font-semibold">
            {[student.firstName, student.lastName].filter(Boolean).join(' ')}
          </p>
          <p className="text-default-500 mt-0.5 text-sm">
            {student.email ?? student.phone ?? '-'}
          </p>
          <p className="text-default-400 font-mono text-xs">{student.code}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <Chip color={statusColorMap[student.status]} size="sm" variant="soft">
            <Chip.Label>{getStatusLabel(t, student.status)}</Chip.Label>
          </Chip>
          <Chip
            color={student.hasAccount ? 'success' : 'default'}
            size="sm"
            variant="soft"
          >
            <Chip.Label>
              {student.hasAccount
                ? t('students.hasAccount')
                : t('students.noAccount')}
            </Chip.Label>
          </Chip>
        </div>
      </div>

      <InfoCard title={t('students.form.basicInfo')}>
        <DetailField label={t('students.table.code')}>
          <span className="font-mono text-sm">{student.code}</span>
        </DetailField>
        <DetailField label={t('students.table.homeCampus')}>
          {student.homeCampus?.name ?? '-'}
        </DetailField>
      </InfoCard>

      <InfoCard title={t('students.form.contactInfo')}>
        <DetailField label={t('students.table.email')}>
          {student.email ?? '-'}
        </DetailField>
        <DetailField label={t('students.table.phone')}>
          {student.phone ?? '-'}
        </DetailField>
        <DetailField label={t('students.table.dob')}>
          {formatDateTime(student.dateOfBirth ?? undefined) ?? '-'}
        </DetailField>
        <DetailField label={t('cmsUsers.form.gender')}>
          {student.gender ?? '-'}
        </DetailField>
        {student.note && (
          <DetailField label={t('students.form.note')} span="full">
            {student.note}
          </DetailField>
        )}
      </InfoCard>

      <InfoCard title={t('students.guardians.title')}>
        {student.guardians.length === 0 && (
          <DetailField label={t('students.guardians.title')} span="full">
            -
          </DetailField>
        )}
        {student.guardians.map((g) => (
          <DetailField
            key={g.id}
            label={`${t(`students.relationship.${g.relationship}`)}${g.isPrimary ? ` (${t('students.guardians.primary')})` : ''}`}
          >
            <div className="flex flex-col">
              <span>{g.fullName}</span>
              <span className="text-default-500 text-xs">
                {[g.phone, g.email].filter(Boolean).join(' - ')}
              </span>
            </div>
          </DetailField>
        ))}
      </InfoCard>

      <InfoCard title={t('enrollments.history.title')}>
        <StudentEnrollmentHistory studentId={id} />
      </InfoCard>

      <InfoCard title={t('common.audit')}>
        <DetailField label={t('common.createdBy')}>
          <AuditItem
            user={student.auditMetadata?.createdBy}
            dateTime={student.auditMetadata?.createdAt}
          />
        </DetailField>
        <DetailField label={t('common.updatedBy')}>
          <AuditItem
            user={student.auditMetadata?.updatedBy}
            dateTime={student.auditMetadata?.updatedAt}
          />
        </DetailField>
      </InfoCard>

      <div className="flex justify-end gap-2 pt-1">
        <Button variant="outline" onPress={() => navigate('/students')}>
          {t('common.back')}
        </Button>
        <MyButton
          I={PermissionAction.Update}
          a={SubjectName.Students}
          variant="primary"
          onPress={() => navigate(`/students/${id}/edit`)}
        >
          <LuPencil className="size-4" />
          {t('common.edit')}
        </MyButton>
      </div>
    </div>
  );
};

export default ViewStudent;
