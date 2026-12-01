import { yupResolver } from '@hookform/resolvers/yup';
import { useForm, type Resolver } from 'react-hook-form';

import type { CreateEditCourseFormData } from '@/schemas/course';

import { createEditCourseSchema } from '@/schemas/course';

interface IUseCreateEditCourseForm {
  defaultValues?: Partial<CreateEditCourseFormData>;
}

const useCreateEditCourseForm = (
  prop: IUseCreateEditCourseForm = { defaultValues: undefined },
) =>
  useForm<CreateEditCourseFormData>({
    resolver: yupResolver(
      createEditCourseSchema,
    ) as Resolver<CreateEditCourseFormData>,
    defaultValues: prop.defaultValues,
  });

export default useCreateEditCourseForm;
