import {
  Button,
  ComboBox,
  FieldError,
  Input,
  Label,
  ListBox,
  Select,
} from '@heroui/react';
import { useState } from 'react';
import {
  Controller,
  useFieldArray,
  useWatch,
  type UseFormReturn,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { LuPlus, LuTrash2 } from 'react-icons/lu';

import type { CreateEditClassFormData } from '@/schemas/class';

import NoAccessHint from '@/components/shared/NoAccessHint';
import Section from '@/components/shared/Section';
import { useDebounce } from '@/hooks';
import {
  useCanReadTeacherUsers,
  useGetTeacherUsers,
} from '@/hooks/apis/classes';
import { ClassTeacherRole } from '@/types/class';

import { teacherLabel } from './toClassPayload';

type TeacherPickerProps = {
  value: string;
  selectedLabel: string;
  onChange: (id: string, label: string) => void;
  label: string;
  isInvalid?: boolean;
  errorMessage?: string;
  allowsClear?: boolean;
  className?: string;
};

export const TeacherPicker = ({
  value,
  selectedLabel,
  onChange,
  label,
  isInvalid,
  errorMessage,
  allowsClear,
  className,
}: TeacherPickerProps) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState<string | null>(null);
  const debounced = useDebounce(search ?? '', 300);
  const { data: teachers } = useGetTeacherUsers(
    search === selectedLabel ? '' : debounced,
  );

  const options = teachers.map((u) => ({ id: u.id, label: teacherLabel(u) }));
  const fetchedLabel = options.find((o) => o.id === value)?.label;
  const currentLabel = selectedLabel || fetchedLabel || '';
  // Keep the selected teacher in the list so the combobox never loses it.
  if (value && !fetchedLabel)
    options.unshift({ id: value, label: currentLabel });

  return (
    <ComboBox
      fullWidth
      className={className}
      inputValue={search ?? currentLabel}
      onInputChange={(text) => {
        setSearch(text);
        if (allowsClear && text === '' && value) onChange('', '');
      }}
      selectedKey={value || null}
      defaultFilter={() => true}
      isInvalid={isInvalid}
      onSelectionChange={(key) => {
        const picked = options.find((o) => o.id === key);
        if (!picked) return;
        onChange(picked.id, picked.label);
        setSearch(null);
      }}
    >
      <Label>{label}</Label>
      <ComboBox.InputGroup>
        <Input placeholder={t('classes.form.teacherSearch')} />
        <ComboBox.Trigger />
      </ComboBox.InputGroup>
      <ComboBox.Popover>
        <ListBox>
          {options.map((o) => (
            <ListBox.Item key={o.id} id={o.id} textValue={o.label}>
              {o.label}
            </ListBox.Item>
          ))}
        </ListBox>
      </ComboBox.Popover>
      <FieldError>{errorMessage}</FieldError>
    </ComboBox>
  );
};

type TeachersFieldProps = {
  form: UseFormReturn<CreateEditClassFormData>;
};

const TeachersField = ({ form }: TeachersFieldProps) => {
  const { t } = useTranslation();
  const {
    control,
    setValue,
    formState: { errors },
  } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'teachers',
  });
  const teachers = useWatch({ control, name: 'teachers' });
  const canPickTeachers = useCanReadTeacherUsers();

  const roleItems = Object.values(ClassTeacherRole).map((role) => ({
    value: role,
    label: t(`classes.teacherRole.${role}`),
  }));

  const listMessage =
    errors.teachers?.message ?? errors.teachers?.root?.message;

  if (!canPickTeachers)
    return (
      <Section title={t('classes.form.teachers')} columns={1}>
        <NoAccessHint message="teachers" />
      </Section>
    );

  return (
    <Section title={t('classes.form.teachers')} columns={1}>
      {fields.map((item, index) => {
        const rowErrors = errors.teachers?.[index];
        return (
          <div
            key={item.id}
            className="grid grid-cols-1 items-start gap-3 rounded-2xl border p-3 sm:grid-cols-[2fr_1fr_auto]"
          >
            <TeacherPicker
              label={t('classes.form.teacher')}
              value={teachers?.[index]?.teacherId ?? ''}
              selectedLabel={teachers?.[index]?.label ?? ''}
              isInvalid={!!rowErrors?.teacherId}
              errorMessage={rowErrors?.teacherId?.message}
              onChange={(id, label) => {
                setValue(`teachers.${index}.teacherId`, id, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
                setValue(`teachers.${index}.label`, label);
              }}
            />
            <Controller
              name={`teachers.${index}.role`}
              control={control}
              render={({ field }) => (
                <Select
                  fullWidth
                  selectedKey={field.value}
                  onSelectionChange={(key) =>
                    key != null && field.onChange(key as ClassTeacherRole)
                  }
                >
                  <Label>{t('classes.form.role')}</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {roleItems.map((r) => (
                        <ListBox.Item
                          key={r.value}
                          id={r.value}
                          textValue={r.label}
                        >
                          {r.label}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>
              )}
            />
            <Button
              isIconOnly
              size="sm"
              variant="outline"
              className="sm:mt-6"
              aria-label={t('common.delete')}
              onPress={() => remove(index)}
            >
              <LuTrash2 className="text-danger size-4" />
            </Button>
          </div>
        );
      })}

      {fields.length === 0 && (
        <p className="text-default-500 text-sm">{t('classes.noTeachers')}</p>
      )}
      {typeof listMessage === 'string' && (
        <p className="text-danger text-sm">{listMessage}</p>
      )}

      <div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onPress={() =>
            append({
              teacherId: '',
              label: '',
              role: (teachers ?? []).some(
                (row) => row.role === ClassTeacherRole.MAIN,
              )
                ? ClassTeacherRole.ASSISTANT
                : ClassTeacherRole.MAIN,
            })
          }
        >
          <LuPlus className="size-4" />
          {t('classes.form.addTeacher')}
        </Button>
      </div>
    </Section>
  );
};

export default TeachersField;
