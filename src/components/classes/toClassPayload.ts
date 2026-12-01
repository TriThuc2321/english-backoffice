import type { TFunction } from 'i18next';

import type { CreateEditClassFormData } from '@/schemas/class';
import type {
  ClassItem,
  ClassTeacher,
  ClassSchedule,
  ClassTeacherInput,
  CreateClassPayload,
  EditClassPayload,
} from '@/types/class';

import { ClassTeacherRole, DeliveryMode } from '@/types/class';
import { dirtyPayload } from '@/utils/dirtyPayload';

const orNull = (value: string | null | undefined) => value || null;

const toHHMM = (time: string) => time.slice(0, 5);

export const teacherLabel = (t: {
  firstName?: string;
  lastName?: string | null;
  email?: string | null;
}) => [t.firstName, t.lastName].filter(Boolean).join(' ') || t.email || '';

export const emptyClassFormValues = (): CreateEditClassFormData => ({
  code: '',
  name: '',
  courseId: '',
  deliveryMode: DeliveryMode.OFFLINE,
  campusId: '',
  startDate: '',
  endDate: '',
  capacity: null,
  note: '',
  schedules: [],
  teachers: [],
});

export const toClassFormValues = (c: ClassItem): CreateEditClassFormData => ({
  code: c.code,
  name: c.name,
  courseId: c.course.id,
  deliveryMode: c.deliveryMode,
  campusId: c.campus?.id ?? '',
  startDate: c.startDate,
  endDate: c.endDate ?? '',
  capacity: c.capacity,
  state: c.state,
  note: c.note ?? '',
  schedules: c.schedules.map((s) => ({
    weekday: s.weekday,
    startTime: toHHMM(s.startTime),
    endTime: toHHMM(s.endTime),
  })),
  teachers: c.teachers.map((t) => ({
    teacherId: t.id,
    role: t.role,
    label: teacherLabel(t),
  })),
});

export const toClassPayload = (
  form: CreateEditClassFormData,
): Required<Omit<CreateClassPayload, 'schedules' | 'teachers'>> & {
  schedules: ClassSchedule[];
  teachers: ClassTeacherInput[];
} => ({
  code: form.code,
  name: form.name,
  courseId: form.courseId,
  deliveryMode: form.deliveryMode,
  campusId:
    form.deliveryMode === DeliveryMode.ONLINE ? null : orNull(form.campusId),
  startDate: form.startDate,
  endDate: orNull(form.endDate),
  capacity: form.capacity ?? null,
  note: orNull(form.note),
  schedules: form.schedules.map(({ weekday, startTime, endTime }) => ({
    weekday,
    startTime,
    endTime,
  })),
  teachers: form.teachers.map(({ teacherId, role }) => ({ teacherId, role })),
});

export type EditClassSteps = {
  patch: EditClassPayload | null;
  schedules: ClassSchedule[] | null;
  teachers: ClassTeacherInput[] | null;
};

export const toEditClassSteps = (
  values: CreateEditClassFormData,
  current: ClassItem,
  dirtyFields: Partial<Record<string, unknown>>,
): EditClassSteps => {
  const { schedules, teachers, ...scalars } = toClassPayload(values);
  const initial = toClassPayload(toClassFormValues(current));
  const changedScalars = {
    ...dirtyPayload(scalars, dirtyFields),
    // Switching to ONLINE nulls the campus even if the hidden field was untouched.
    ...(scalars.campusId !== initial.campusId
      ? { campusId: scalars.campusId }
      : {}),
    ...(dirtyFields.state && values.state !== current.state
      ? { state: values.state }
      : {}),
  };
  // Row arrays are compared by value: RHF dirtyFields misses removed rows.
  const changed = <T>(a: T, b: T) => JSON.stringify(a) !== JSON.stringify(b);

  return {
    patch: Object.keys(changedScalars).length
      ? { id: current.id, ...changedScalars }
      : null,
    schedules: changed(schedules, initial.schedules) ? schedules : null,
    teachers: changed(teachers, initial.teachers) ? teachers : null,
  };
};

export const formatSchedules = (schedules: ClassSchedule[], t: TFunction) =>
  schedules
    .map(
      (s) =>
        `${t(`classes.weekdays.${s.weekday}`)} ${toHHMM(s.startTime)}–${toHHMM(s.endTime)}`,
    )
    .join(', ');

export const mainTeacher = (teachers: ClassTeacher[]) =>
  teachers.find((t) => t.role === ClassTeacherRole.MAIN);
