import { useNavigate } from 'react-router';

import type { CreateEditStudentFormData } from '@/schemas/student';

import { useCreateStudent } from '@/hooks/apis/students';
import useCreateEditStudentForm from '@/hooks/forms/useCreateEditStudent';

import StudentForm from './StudentForm';
import { toStudentPayload } from './toStudentPayload';

const CreateStudent = () => {
  const navigate = useNavigate();
  const { mutateAsync: createStudent, isPending: isCreating } =
    useCreateStudent();

  const form = useCreateEditStudentForm({
    defaultValues: {
      code: '',
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      gender: null,
      phone: '',
      email: '',
      homeCampusId: '',
      note: '',
      guardians: [],
    },
  });

  const onSubmit = async (payload: CreateEditStudentFormData) => {
    try {
      await createStudent(toStudentPayload(payload));
      navigate('/students');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <StudentForm
      form={form}
      onSubmit={onSubmit}
      isSubmitting={isCreating}
      onCancel={() => navigate('/students')}
    />
  );
};

export default CreateStudent;
