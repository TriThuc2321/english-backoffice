import { useNavigate } from 'react-router';

import type { CreateEditClassFormData } from '@/schemas/class';

import { useCreateClass } from '@/hooks/apis/classes';
import useCreateEditClassForm from '@/hooks/forms/useCreateEditClass';

import ClassForm from './ClassForm';
import { emptyClassFormValues, toClassPayload } from './toClassPayload';

const CreateClass = () => {
  const navigate = useNavigate();
  const { mutateAsync: createClass, isPending: isCreating } = useCreateClass();

  const form = useCreateEditClassForm({
    defaultValues: emptyClassFormValues(),
  });

  const onSubmit = async (values: CreateEditClassFormData) => {
    try {
      const result = await createClass(toClassPayload(values));
      navigate(`/classes/${result.class.id}`);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <ClassForm
      form={form}
      onSubmit={onSubmit}
      isSubmitting={isCreating}
      onCancel={() => navigate('/classes')}
    />
  );
};

export default CreateClass;
