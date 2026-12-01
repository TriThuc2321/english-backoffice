import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import type { CreateEditClassFormData } from '@/schemas/class';

import {
  useEditClass,
  useGetClassById,
  useReplaceClassSchedules,
  useReplaceClassTeachers,
} from '@/hooks/apis/classes';
import useCreateEditClassForm from '@/hooks/forms/useCreateEditClass';

import ClassForm from './ClassForm';
import ClassSkeleton from './Skeleton';
import {
  emptyClassFormValues,
  toClassFormValues,
  toEditClassSteps,
} from './toClassPayload';

type EditClassProps = {
  id: string;
};

const EditClass = ({ id }: EditClassProps) => {
  const navigate = useNavigate();
  const { data: classItem, isLoading } = useGetClassById(id);
  const editClass = useEditClass();
  const replaceSchedules = useReplaceClassSchedules();
  const replaceTeachers = useReplaceClassTeachers();

  const form = useCreateEditClassForm({
    defaultValues: emptyClassFormValues(),
  });

  useEffect(() => {
    if (classItem) form.reset(toClassFormValues(classItem));
  }, [classItem, form]);

  const onSubmit = async (values: CreateEditClassFormData) => {
    if (!classItem) return;
    const steps = toEditClassSteps(
      values,
      classItem,
      form.formState.dirtyFields,
    );
    // Sequential so a failure stops later steps; earlier steps stay saved.
    try {
      if (steps.patch) await editClass.mutateAsync(steps.patch);
      if (steps.schedules)
        await replaceSchedules.mutateAsync({ id, schedules: steps.schedules });
      if (steps.teachers)
        await replaceTeachers.mutateAsync({ id, teachers: steps.teachers });
      navigate(`/classes/${id}`);
    } catch (error) {
      console.error(error);
    }
  };

  if (isLoading) return <ClassSkeleton />;

  return (
    <ClassForm
      form={form}
      showState
      courseLabel={
        classItem ? `${classItem.course.code} - ${classItem.course.name}` : ''
      }
      onSubmit={onSubmit}
      isSubmitting={
        editClass.isPending ||
        replaceSchedules.isPending ||
        replaceTeachers.isPending
      }
      onCancel={() => navigate(`/classes/${id}`)}
    />
  );
};

export default EditClass;
