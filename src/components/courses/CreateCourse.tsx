import { useNavigate } from 'react-router';

import type { CreateEditCourseFormData } from '@/schemas/course';

import { useCreateCourse } from '@/hooks/apis/courses';
import useCreateEditCourseForm from '@/hooks/forms/useCreateEditCourse';

import CourseForm from './CourseForm';

type CreateCourseProps = {
  levelId?: string;
};

const CreateCourse = ({ levelId }: CreateCourseProps) => {
  const navigate = useNavigate();
  const { mutateAsync: createCourse, isPending: isCreating } =
    useCreateCourse();

  const form = useCreateEditCourseForm({
    defaultValues: {
      levelId: levelId ?? '',
      code: '',
      name: '',
      sortOrder: 0,
      totalSessions: null,
      sessionsPerWeek: null,
      sessionMinutes: null,
    },
  });

  const onSubmit = async (payload: CreateEditCourseFormData) => {
    try {
      await createCourse({
        levelId: payload.levelId,
        code: payload.code,
        name: payload.name,
        sortOrder: payload.sortOrder,
        totalSessions: payload.totalSessions ?? null,
        sessionsPerWeek: payload.sessionsPerWeek ?? null,
        sessionMinutes: payload.sessionMinutes ?? null,
      });
      navigate(`/courses?levelId=${payload.levelId}`);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <CourseForm
      form={form}
      onSubmit={onSubmit}
      isSubmitting={isCreating}
      onCancel={() =>
        navigate(levelId ? `/courses?levelId=${levelId}` : '/courses')
      }
    />
  );
};

export default CreateCourse;
