import { useNavigate } from 'react-router';

import type { CreateEditProgramFormData } from '@/schemas/program';

import { useCreateProgram } from '@/hooks/apis/programs';
import useCreateEditProgramForm from '@/hooks/forms/useCreateEditProgram';

import ProgramForm from './ProgramForm';

const CreateProgram = () => {
  const navigate = useNavigate();
  const { mutateAsync: createProgram, isPending: isCreating } =
    useCreateProgram();

  const form = useCreateEditProgramForm({
    defaultValues: {
      code: '',
      name: '',
      description: '',
      sortOrder: 0,
    },
  });

  const onSubmit = async (payload: CreateEditProgramFormData) => {
    try {
      await createProgram({
        code: payload.code,
        name: payload.name,
        description: payload.description || null,
        sortOrder: payload.sortOrder,
      });
      navigate('/programs');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <ProgramForm
      form={form}
      onSubmit={onSubmit}
      isSubmitting={isCreating}
      onCancel={() => navigate('/programs')}
    />
  );
};

export default CreateProgram;
