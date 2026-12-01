import {
  Button,
  Description,
  FieldError,
  Input,
  Label,
  ListBox,
  Select,
  TextField,
} from '@heroui/react';
import { useState } from 'react';
import {
  Controller,
  type FieldPath,
  type UseFormReturn,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { CreateEditCourseFormData } from '@/schemas/course';
import type { CourseLevel } from '@/types/course';

import FilterSelect from '@/components/shared/FilterSelect';
import NoAccessHint from '@/components/shared/NoAccessHint';
import Section from '@/components/shared/Section';
import { getEditableStatusItems } from '@/components/shared/status';
import { useCan } from '@/configs/casl/can.config';
import { useGetLevelById, useGetLevels } from '@/hooks/apis/levels';
import { useGetPrograms } from '@/hooks/apis/programs';
import { PermissionAction, SubjectName } from '@/types/auth';
import { type EditableStatus } from '@/types/common';

type CourseFormProps = {
  form: UseFormReturn<CreateEditCourseFormData>;
  onSubmit: (data: CreateEditCourseFormData) => void;
  isSubmitting?: boolean;
  onCancel?: () => void;
  showStatus?: boolean;
  lockedLevel?: CourseLevel;
};

type SessionFieldName = Extract<
  FieldPath<CreateEditCourseFormData>,
  'totalSessions' | 'sessionsPerWeek' | 'sessionMinutes'
>;

const SESSION_FIELDS: SessionFieldName[] = [
  'totalSessions',
  'sessionsPerWeek',
  'sessionMinutes',
];

const LevelPicker = ({
  form,
}: {
  form: UseFormReturn<CreateEditCourseFormData>;
}) => {
  const { t } = useTranslation();
  const {
    control,
    formState: { errors },
  } = form;
  const levelId = form.watch('levelId');
  const [pickedProgramId, setPickedProgramId] = useState<string | null>(null);

  const ability = useCan();
  const canRead =
    ability.can(PermissionAction.Read, SubjectName.Programs) &&
    ability.can(PermissionAction.Read, SubjectName.Levels);

  const { data: selectedLevel } = useGetLevelById(levelId, {
    enabled: canRead,
  });
  const programId = pickedProgramId ?? selectedLevel?.programId ?? '';

  const { data: programs } = useGetPrograms(
    { take: 1000 },
    { enabled: canRead },
  );
  const { data: levels } = useGetLevels(
    {
      take: 1000,
      programId: programId || undefined,
    },
    { enabled: canRead },
  );

  if (!canRead)
    return <NoAccessHint label={t('courses.form.level')} message="levels" />;

  return (
    <>
      <FilterSelect
        className="w-full"
        label={t('courses.form.program')}
        isRequired
        placeholder={t('courses.form.programPlaceholder')}
        value={programId}
        options={(programs?.data ?? []).map((p) => ({
          id: p.id,
          label: p.name,
        }))}
        onChange={(value) => {
          setPickedProgramId(value);
          form.setValue('levelId', '', { shouldDirty: true });
        }}
      />
      <Controller
        name="levelId"
        control={control}
        render={({ field }) => (
          <Select
            fullWidth
            isDisabled={!programId}
            placeholder={t('courses.form.levelPlaceholder')}
            selectedKey={field.value || null}
            onSelectionChange={(key) => key != null && field.onChange(key)}
            isInvalid={!!errors.levelId}
          >
            <Label isRequired>{t('courses.form.level')}</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            {!programId && (
              <Description>{t('courses.form.pickProgramFirst')}</Description>
            )}
            <Select.Popover>
              <ListBox>
                {(programId ? (levels?.data ?? []) : []).map((level) => (
                  <ListBox.Item
                    key={level.id}
                    id={level.id}
                    textValue={level.name}
                  >
                    {level.name}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
            <FieldError>{errors.levelId?.message}</FieldError>
          </Select>
        )}
      />
    </>
  );
};

const CourseForm = ({
  form,
  onSubmit,
  isSubmitting,
  onCancel,
  showStatus,
  lockedLevel,
}: CourseFormProps) => {
  const { t } = useTranslation();
  const statusItems = getEditableStatusItems(t);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Section title={t('courses.form.basicInfo')}>
        {lockedLevel ? (
          <TextField fullWidth isReadOnly value={levelLabel(lockedLevel)}>
            <Label isRequired>{t('courses.form.level')}</Label>
            <Input />
          </TextField>
        ) : (
          <LevelPicker form={form} />
        )}

        <Controller
          name="code"
          control={control}
          render={({ field }) => (
            <TextField
              fullWidth
              name={field.name}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              isInvalid={!!errors.code}
            >
              <Label isRequired>{t('courses.form.code')}</Label>
              <Input ref={field.ref} placeholder={t('courses.form.code')} />
              <FieldError>{errors.code?.message}</FieldError>
            </TextField>
          )}
        />

        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              fullWidth
              name={field.name}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              isInvalid={!!errors.name}
            >
              <Label isRequired>{t('courses.form.name')}</Label>
              <Input ref={field.ref} placeholder={t('courses.form.name')} />
              <FieldError>{errors.name?.message}</FieldError>
            </TextField>
          )}
        />

        <Controller
          name="sortOrder"
          control={control}
          render={({ field }) => (
            <TextField
              fullWidth
              name={field.name}
              value={field.value != null ? String(field.value) : ''}
              onChange={(v) => field.onChange(v === '' ? undefined : Number(v))}
              onBlur={field.onBlur}
              isInvalid={!!errors.sortOrder}
            >
              <Label>{t('courses.form.sortOrder')}</Label>
              <Input ref={field.ref} type="number" min={0} />
              <FieldError>{errors.sortOrder?.message}</FieldError>
            </TextField>
          )}
        />

        {showStatus && (
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select
                placeholder={t('courses.form.status')}
                fullWidth
                selectedKey={field.value ?? null}
                onSelectionChange={(key) => {
                  if (key == null) return;
                  field.onChange(key as EditableStatus);
                }}
                isInvalid={!!errors.status}
              >
                <Label>{t('courses.form.status')}</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {statusItems.map((item) => (
                      <ListBox.Item
                        key={item.value}
                        id={item.value}
                        textValue={item.label}
                      >
                        {item.label}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
                <FieldError>{errors.status?.message}</FieldError>
              </Select>
            )}
          />
        )}
      </Section>

      <Section title={t('courses.form.sessionInfo')}>
        {SESSION_FIELDS.map((name) => (
          <Controller
            key={name}
            name={name}
            control={control}
            render={({ field }) => (
              <TextField
                fullWidth
                name={field.name}
                value={field.value != null ? String(field.value) : ''}
                onChange={(v) => field.onChange(v === '' ? null : Number(v))}
                onBlur={field.onBlur}
                isInvalid={!!errors[name]}
              >
                <Label>{t(`courses.form.${name}`)}</Label>
                <Input
                  ref={field.ref}
                  type="number"
                  min={1}
                  placeholder={t('courses.form.flexibleHint')}
                />
                <FieldError>{errors[name]?.message}</FieldError>
              </TextField>
            )}
          />
        ))}
      </Section>

      <div className="flex justify-end gap-2 pt-1">
        {onCancel && (
          <Button type="button" variant="outline" onPress={onCancel}>
            {t('common.cancel')}
          </Button>
        )}
        <Button type="submit" variant="primary" isPending={isSubmitting}>
          {t('common.save')}
        </Button>
      </div>
    </form>
  );
};

export const levelLabel = (level: CourseLevel) =>
  `${level.program.name} › ${level.name}`;

export default CourseForm;
