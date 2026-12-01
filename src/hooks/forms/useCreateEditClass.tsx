import { yupResolver } from '@hookform/resolvers/yup';
import { useForm, type Resolver } from 'react-hook-form';

import type { CreateEditClassFormData } from '@/schemas/class';

import { createEditClassSchema } from '@/schemas/class';

interface IUseCreateEditClassForm {
  defaultValues?: Partial<CreateEditClassFormData>;
}

const useCreateEditClassForm = (
  prop: IUseCreateEditClassForm = { defaultValues: undefined },
) =>
  useForm<CreateEditClassFormData>({
    resolver: yupResolver(
      createEditClassSchema,
    ) as unknown as Resolver<CreateEditClassFormData>,
    defaultValues: prop.defaultValues,
  });

export default useCreateEditClassForm;
