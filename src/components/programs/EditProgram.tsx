import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import type { CreateEditProgramFormData } from '@/schemas/program';

import { useEditProgram, useGetProgramById } from '@/hooks/apis/programs';
import useCreateEditProgramForm from '@/hooks/forms/useCreateEditProgram';
import { Status } from '@/types/common';
import { dirtyPayload } from '@/utils/dirtyPayload';

import ProgramForm from './ProgramForm';
import ProgramSkeleton from './Skeleton';

type EditProgramProps = {
  id: string;
};

const EditProgram = ({ id }: EditProgramProps) => {
  const navigate = useNavigate();
  const { mutateAsync: editProgram, isPending: isEditing } = useEditProgram();
  const { data: programData, isLoading } = useGetProgramById(id);

  const form = useCreateEditProgramForm({
    defaultValues: {
      code: '',
      name: '',
      description: '',
      sortOrder: 0,
      status: Status.ACTIVE,
    },
  });

  useEffect(() => {
    if (!programData) return;
    form.reset({
      code: programData.code ?? '',
      name: programData.name ?? '',
      description: programData.description ?? '',
      sortOrder: programData.sortOrder ?? 0,
      status:
        programData.status === Status.INACTIVE
          ? Status.INACTIVE
          : Status.ACTIVE,
    });
  }, [programData, form]);

  const onSubmit = async (payload: CreateEditProgramFormData) => {
    try {
      await editProgram({
        id,
        ...dirtyPayload(payload, form.formState.dirtyFields),
      });
      navigate('/programs');
    } catch (error) {
      console.error(error);
    }
  };

  if (isLoading) return <ProgramSkeleton />;

  return (
    <ProgramForm
      form={form}
      showStatus
      onSubmit={onSubmit}
      isSubmitting={isEditing}
      onCancel={() => navigate('/programs')}
    />
  );
};

export default EditProgram;
