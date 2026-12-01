import { Button, Chip } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import { LuPencil } from 'react-icons/lu';
import { useNavigate } from 'react-router';

import MyButton from '@/components/shared/Button';
import DetailField, { InfoCard } from '@/components/shared/DetailField';
import { getStatusLabel, statusColorMap } from '@/components/shared/status';
import { Can } from '@/configs/casl/can.config';
import { useGetCourseById } from '@/hooks/apis/courses';
import { PermissionAction, SubjectName } from '@/types/auth';

import AuditItem from '../shared/AuditItem';
import CourseClasses from './CourseClasses';
import { levelLabel } from './CourseForm';
import CourseSkeleton from './Skeleton';

type ViewCourseProps = {
  id: string;
};

const ViewCourse = ({ id }: ViewCourseProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: course, isLoading } = useGetCourseById(id);

  if (isLoading) return <CourseSkeleton />;
  if (!course) return null;

  const sessionValue = (value: number | null) => value ?? t('courses.flexible');

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-default-50/60 flex items-center gap-4 rounded-3xl border p-5">
        <div className="min-w-0 flex-1">
          <p className="text-default-900 text-base font-semibold">
            {course.name || '-'}
          </p>
          <p className="text-default-400 font-mono text-xs">{course.code}</p>
          <p className="text-default-500 mt-1 text-xs">
            {levelLabel(course.level)}
          </p>
        </div>
        <Chip color={statusColorMap[course.status]} size="sm" variant="soft">
          <Chip.Label>{getStatusLabel(t, course.status)}</Chip.Label>
        </Chip>
      </div>

      <InfoCard title={t('common.basicInfo')}>
        <DetailField label={t('courses.form.code')}>
          <span className="font-mono text-sm">{course.code}</span>
        </DetailField>
        <DetailField label={t('courses.form.name')}>{course.name}</DetailField>
        <DetailField label={t('courses.form.program')}>
          {course.level.program.name}
        </DetailField>
        <DetailField label={t('courses.form.level')}>
          {course.level.name}
        </DetailField>
        <DetailField label={t('courses.form.sortOrder')}>
          {course.sortOrder}
        </DetailField>
      </InfoCard>

      <InfoCard title={t('courses.form.sessionInfo')}>
        <DetailField label={t('courses.form.totalSessions')}>
          {sessionValue(course.totalSessions)}
        </DetailField>
        <DetailField label={t('courses.form.sessionsPerWeek')}>
          {sessionValue(course.sessionsPerWeek)}
        </DetailField>
        <DetailField label={t('courses.form.sessionMinutes')}>
          {sessionValue(course.sessionMinutes)}
        </DetailField>
      </InfoCard>

      <Can I={PermissionAction.Read} a={SubjectName.Classes}>
        <CourseClasses courseId={course.id} />
      </Can>

      <InfoCard title={t('common.audit')}>
        <DetailField label={t('common.createdBy')}>
          <AuditItem
            user={course.auditMetadata?.createdBy}
            dateTime={course.auditMetadata?.createdAt}
          />
        </DetailField>
        <DetailField label={t('common.updatedBy')}>
          <AuditItem
            user={course.auditMetadata?.updatedBy}
            dateTime={course.auditMetadata?.updatedAt}
          />
        </DetailField>
      </InfoCard>

      <div className="flex justify-end gap-2 pt-1">
        <Button variant="outline" onPress={() => navigate('/courses')}>
          {t('common.back')}
        </Button>
        <MyButton
          I={PermissionAction.Update}
          a={SubjectName.Courses}
          variant="primary"
          onPress={() => navigate(`/courses/${id}/edit`)}
        >
          <LuPencil className="size-4" />
          {t('common.edit')}
        </MyButton>
      </div>
    </div>
  );
};

export default ViewCourse;
