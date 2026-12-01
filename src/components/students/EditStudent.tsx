import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import type { CreateEditStudentFormData } from '@/schemas/student';

import { useEditStudent, useGetStudentById } from '@/hooks/apis/students';
import useCreateEditStudentForm from '@/hooks/forms/useCreateEditStudent';
import { Status } from '@/types/common';

import StudentSkeleton from './Skeleton';
import StudentForm from './StudentForm';
import { toEditStudentPayload, toStudentFormValues } from './toStudentPayload';

type EditStudentProps = {
  id: string;
};

const EditStudent = ({ id }: EditStudentProps) => {
  const navigate = useNavigate();
  const { mutateAsync: editStudent, isPending: isEditing } = useEditStudent();
  const { data: studentData, isLoading } = useGetStudentById(id);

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
      status: Status.ACTIVE,
      guardians: [],
    },
  });

  useEffect(() => {
    if (studentData) form.reset(toStudentFormValues(studentData));
  }, [studentData, form]);

  const onSubmit = async (values: CreateEditStudentFormData) => {
    if (!studentData) return;
    try {
      await editStudent(
        toEditStudentPayload(values, studentData, form.formState.dirtyFields),
      );
      navigate('/students');
    } catch (error) {
      console.error(error);
    }
  };

  if (isLoading) return <StudentSkeleton />;

  return (
    <StudentForm
      form={form}
      onSubmit={onSubmit}
      isSubmitting={isEditing}
      isEdit
      showStatus
      onCancel={() => navigate('/students')}
    />
  );
};

export default EditStudent;
