import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import type { CreateEditCourseFormData } from '@/schemas/course';

import { useEditCourse, useGetCourseById } from '@/hooks/apis/courses';
import useCreateEditCourseForm from '@/hooks/forms/useCreateEditCourse';
import { Status } from '@/types/common';
import { dirtyPayload } from '@/utils/dirtyPayload';

import CourseForm from './CourseForm';
import CourseSkeleton from './Skeleton';

type EditCourseProps = {
  id: string;
};

const EditCourse = ({ id }: EditCourseProps) => {
  const navigate = useNavigate();
  const { mutateAsync: editCourse, isPending: isEditing } = useEditCourse();
  const { data: course, isLoading } = useGetCourseById(id);

  const form = useCreateEditCourseForm({
    defaultValues: {
      levelId: '',
      code: '',
      name: '',
      sortOrder: 0,
      status: Status.ACTIVE,
    },
  });

  useEffect(() => {
    if (!course) return;
    form.reset({
      levelId: course.levelId,
      code: course.code ?? '',
      name: course.name ?? '',
      sortOrder: course.sortOrder ?? 0,
      totalSessions: course.totalSessions,
      sessionsPerWeek: course.sessionsPerWeek,
      sessionMinutes: course.sessionMinutes,
      status:
        course.status === Status.INACTIVE ? Status.INACTIVE : Status.ACTIVE,
    });
  }, [course, form]);

  const onSubmit = async (payload: CreateEditCourseFormData) => {
    try {
      await editCourse({
        id,
        ...dirtyPayload(payload, form.formState.dirtyFields),
      });
      navigate('/courses');
    } catch (error) {
      console.error(error);
    }
  };

  if (isLoading) return <CourseSkeleton />;

  return (
    <CourseForm
      form={form}
      showStatus
      lockedLevel={course?.level}
      onSubmit={onSubmit}
      isSubmitting={isEditing}
      onCancel={() => navigate('/courses')}
    />
  );
};

export default EditCourse;
