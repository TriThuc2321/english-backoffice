import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import type { CreateEditStudentFormData } from '@/schemas/student';
import type { Student } from '@/types/student';

import { useEditStudent, useGetStudentById } from '@/hooks/apis/students';
import useCreateEditStudentForm from '@/hooks/forms/useCreateEditStudent';
import { Status } from '@/types/common';
import { dirtyPayload } from '@/utils/dirtyPayload';

import StudentSkeleton from './Skeleton';
import StudentForm from './StudentForm';
import { toStudentPayload } from './toStudentPayload';

type EditStudentProps = {
  id: string;
};

const toFormValues = (student: Student): CreateEditStudentFormData => ({
  code: student.code,
  firstName: student.firstName,
  lastName: student.lastName ?? '',
  dateOfBirth: student.dateOfBirth ?? '',
  gender: student.gender,
  phone: student.phone ?? '',
  email: student.email ?? '',
  homeCampusId: student.homeCampus?.id ?? '',
  note: student.note ?? '',
  status: student.status === Status.INACTIVE ? Status.INACTIVE : Status.ACTIVE,
  guardians: student.guardians.map((g) => ({
    guardianId: g.id,
    fullName: g.fullName,
    phone: g.phone,
    email: g.email ?? '',
    relationship: g.relationship,
    isPrimary: g.isPrimary,
  })),
});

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
    if (studentData) form.reset(toFormValues(studentData));
  }, [studentData, form]);

  const onSubmit = async (values: CreateEditStudentFormData) => {
    if (!studentData) return;
    const { guardians, ...scalars } = toStudentPayload(values);
    const { dirtyFields } = form.formState;
    // PATCH replaces every guardian link, so send the array only when it changed.
    const initialGuardians = toStudentPayload(
      toFormValues(studentData),
    ).guardians;
    const guardiansChanged =
      JSON.stringify(guardians) !== JSON.stringify(initialGuardians);

    try {
      await editStudent({
        id,
        ...dirtyPayload(scalars, dirtyFields),
        ...(dirtyFields.status && { status: values.status }),
        ...(guardiansChanged && { guardians }),
      });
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
