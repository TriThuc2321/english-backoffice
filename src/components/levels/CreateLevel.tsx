import { useNavigate } from 'react-router';

import type { CreateEditLevelFormData } from '@/schemas/level';

import { useCreateLevel } from '@/hooks/apis/levels';
import useCreateEditLevelForm from '@/hooks/forms/useCreateEditLevel';

import LevelForm from './LevelForm';

type CreateLevelProps = {
  programId: string;
};

const CreateLevel = ({ programId }: CreateLevelProps) => {
  const navigate = useNavigate();
  const { mutateAsync: createLevel, isPending: isCreating } = useCreateLevel();

  const form = useCreateEditLevelForm({
    defaultValues: {
      code: '',
      name: '',
      sortOrder: 0,
    },
  });

  const onSubmit = async (payload: CreateEditLevelFormData) => {
    try {
      await createLevel({
        programId,
        code: payload.code,
        name: payload.name,
        sortOrder: payload.sortOrder,
        minAge: payload.minAge ?? null,
        maxAge: payload.maxAge ?? null,
      });
      navigate(`/programs/${programId}`);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <LevelForm
      form={form}
      onSubmit={onSubmit}
      isSubmitting={isCreating}
      onCancel={() => navigate(`/programs/${programId}`)}
    />
  );
};

export default CreateLevel;
