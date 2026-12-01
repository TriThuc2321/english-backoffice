import { toast } from '@heroui/react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: classItem, isLoading } = useGetClassById(id);
  const editClass = useEditClass({ silentSuccess: true });
  const replaceSchedules = useReplaceClassSchedules({ silentSuccess: true });
  const replaceTeachers = useReplaceClassTeachers({ silentSuccess: true });

  const form = useCreateEditClassForm({
    defaultValues: emptyClassFormValues(),
  });

  // Prefill once: refetches after a partial save must not wipe unsaved rows.
  const prefilledId = useRef<string | null>(null);
  useEffect(() => {
    if (!classItem || prefilledId.current === classItem.id) return;
    prefilledId.current = classItem.id;
    form.reset(toClassFormValues(classItem));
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
      if (steps.patch || steps.schedules || steps.teachers)
        toast.success(t('classes.toast.updateSuccess'));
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
