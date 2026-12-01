import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import type { CreateEditLevelFormData } from '@/schemas/level';

import { useEditLevel, useGetLevelById } from '@/hooks/apis/levels';
import useCreateEditLevelForm from '@/hooks/forms/useCreateEditLevel';
import { Status } from '@/types/common';
import { dirtyPayload } from '@/utils/dirtyPayload';

import LevelForm from './LevelForm';

type EditLevelProps = {
  levelId: string;
  programId: string;
};

const EditLevel = ({ levelId, programId }: EditLevelProps) => {
  const navigate = useNavigate();
  const { mutateAsync: editLevel, isPending: isEditing } = useEditLevel();
  const { data: levelData, isLoading } = useGetLevelById(levelId);

  const form = useCreateEditLevelForm({
    defaultValues: {
      code: '',
      name: '',
      sortOrder: 0,
      status: Status.ACTIVE,
    },
  });

  useEffect(() => {
    if (!levelData) return;
    form.reset({
      code: levelData.code ?? '',
      name: levelData.name ?? '',
      sortOrder: levelData.sortOrder ?? 0,
      minAge: levelData.minAge,
      maxAge: levelData.maxAge,
      status:
        levelData.status === Status.INACTIVE ? Status.INACTIVE : Status.ACTIVE,
    });
  }, [levelData, form]);

  const onSubmit = async (payload: CreateEditLevelFormData) => {
    try {
      await editLevel({
        id: levelId,
        ...dirtyPayload(payload, form.formState.dirtyFields),
      });
      navigate(`/programs/${programId}`);
    } catch (error) {
      console.error(error);
    }
  };

  if (isLoading) return null;

  return (
    <LevelForm
      form={form}
      showStatus
      onSubmit={onSubmit}
      isSubmitting={isEditing}
      onCancel={() => navigate(`/programs/${programId}`)}
    />
  );
};

export default EditLevel;
