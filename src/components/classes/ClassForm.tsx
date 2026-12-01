import type { DateValue } from '@internationalized/date';

import {
  Button,
  Calendar,
  ComboBox,
  DateField,
  DatePicker,
  FieldError,
  Input,
  Label,
  ListBox,
  Radio,
  RadioGroup,
  Select,
  TextArea,
  TextField,
} from '@heroui/react';
import { parseDate } from '@internationalized/date';
import { useState } from 'react';
import { Controller, useWatch, type UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { CreateEditClassFormData } from '@/schemas/class';

import Section from '@/components/shared/Section';
import ConfirmWrapper from '@/configs/ConfirmWrapper';
import { useDebounce } from '@/hooks';
import { useGetCampuses } from '@/hooks/apis/campuses';
import { useGetCourses } from '@/hooks/apis/courses';
import { ClassState, DeliveryMode } from '@/types/class';

import SchedulesField from './SchedulesField';
import TeachersField from './TeachersField';

type ClassFormProps = {
  form: UseFormReturn<CreateEditClassFormData>;
  onSubmit: (data: CreateEditClassFormData) => void;
  isSubmitting?: boolean;
  onCancel?: () => void;
  showState?: boolean;
  courseLabel?: string;
};

type DateInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  isInvalid?: boolean;
  errorMessage?: string;
};

const DateInput = ({
  label,
  value,
  onChange,
  isInvalid,
  errorMessage,
}: DateInputProps) => (
  <DatePicker
    className="w-full"
    value={value ? parseDate(value) : null}
    onChange={(date: DateValue | null) => onChange(date?.toString() ?? '')}
    isInvalid={isInvalid}
  >
    <Label>{label}</Label>
    <DateField.Group fullWidth>
      <DateField.Input>
        {(seg) => <DateField.Segment segment={seg} />}
      </DateField.Input>
      <DateField.Suffix>
        <DatePicker.Trigger>
          <DatePicker.TriggerIndicator />
        </DatePicker.Trigger>
      </DateField.Suffix>
    </DateField.Group>
    <FieldError>{errorMessage}</FieldError>
    <DatePicker.Popover>
      <Calendar aria-label={label}>
        <Calendar.Header>
          <Calendar.Heading />
          <Calendar.NavButton slot="previous" />
          <Calendar.NavButton slot="next" />
        </Calendar.Header>
        <Calendar.Grid>
          <Calendar.GridHeader>
            {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
          </Calendar.GridHeader>
          <Calendar.GridBody>
            {(date) => <Calendar.Cell date={date} />}
          </Calendar.GridBody>
        </Calendar.Grid>
      </Calendar>
    </DatePicker.Popover>
  </DatePicker>
);

type CoursePickerProps = {
  value: string;
  initialLabel?: string;
  onChange: (id: string) => void;
  isInvalid?: boolean;
  errorMessage?: string;
};

const CoursePicker = ({
  value,
  initialLabel = '',
  onChange,
  isInvalid,
  errorMessage,
}: CoursePickerProps) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState<string | null>(null);
  const [pickedLabel, setPickedLabel] = useState(initialLabel);
  const debounced = useDebounce(search ?? '', 300);
  const { data } = useGetCourses({
    search: search === pickedLabel ? undefined : debounced || undefined,
    take: 20,
  });

  const options = (data?.data ?? []).map((c) => ({
    id: c.id,
    label: `${c.code} - ${c.name}`,
  }));
  const currentLabel =
    options.find((o) => o.id === value)?.label ?? pickedLabel ?? '';
  if (value && !options.some((o) => o.id === value))
    options.unshift({ id: value, label: currentLabel });

  return (
    <ComboBox
      fullWidth
      inputValue={search ?? currentLabel}
      onInputChange={setSearch}
      selectedKey={value || null}
      defaultFilter={() => true}
      isInvalid={isInvalid}
      onSelectionChange={(key) => {
        const picked = options.find((o) => o.id === key);
        if (!picked) return;
        setPickedLabel(picked.label);
        onChange(picked.id);
        setSearch(null);
      }}
    >
      <Label>{t('classes.form.course')}</Label>
      <ComboBox.InputGroup>
        <Input placeholder={t('classes.form.courseSearch')} />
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

const ClassForm = ({
  form,
  onSubmit,
  isSubmitting,
  onCancel,
  showState,
  courseLabel,
}: ClassFormProps) => {
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, defaultValues },
  } = form;
  const { data: campuses } = useGetCampuses({ take: 1000 });
  const deliveryMode = useWatch({ control, name: 'deliveryMode' });
  const state = useWatch({ control, name: 'state' });
  const submit = handleSubmit(onSubmit);
  const isFinishing =
    showState &&
    state === ClassState.FINISHED &&
    defaultValues?.state !== ClassState.FINISHED;

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Section title={t('classes.form.basicInfo')}>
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
              <Label>{t('classes.form.code')}</Label>
              <Input ref={field.ref} placeholder={t('classes.form.code')} />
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
              <Label>{t('classes.form.name')}</Label>
              <Input ref={field.ref} placeholder={t('classes.form.name')} />
              <FieldError>{errors.name?.message}</FieldError>
            </TextField>
          )}
        />

        <Controller
          name="courseId"
          control={control}
          render={({ field }) => (
            <CoursePicker
              value={field.value}
              initialLabel={courseLabel}
              onChange={field.onChange}
              isInvalid={!!errors.courseId}
              errorMessage={errors.courseId?.message}
            />
          )}
        />

        {showState && (
          <Controller
            name="state"
            control={control}
            render={({ field }) => (
              <Select
                fullWidth
                selectedKey={field.value ?? null}
                onSelectionChange={(key) =>
                  key != null && field.onChange(key as ClassState)
                }
              >
                <Label>{t('classes.form.state')}</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {Object.values(ClassState).map((s) => (
                      <ListBox.Item
                        key={s}
                        id={s}
                        textValue={t(`classes.state.${s}`)}
                      >
                        {t(`classes.state.${s}`)}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>
            )}
          />
        )}

        <Controller
          name="deliveryMode"
          control={control}
          render={({ field }) => (
            <RadioGroup
              orientation="horizontal"
              value={field.value}
              onChange={(value) => {
                field.onChange(value as DeliveryMode);
                if (value === DeliveryMode.ONLINE)
                  setValue('campusId', '', { shouldDirty: true });
              }}
            >
              <Label>{t('classes.form.deliveryMode')}</Label>
              {Object.values(DeliveryMode).map((mode) => (
                <Radio key={mode} value={mode}>
                  <Radio.Control>
                    <Radio.Indicator />
                  </Radio.Control>
                  <Radio.Content>
                    <Label>{t(`classes.deliveryMode.${mode}`)}</Label>
                  </Radio.Content>
                </Radio>
              ))}
            </RadioGroup>
          )}
        />

        {deliveryMode !== DeliveryMode.ONLINE && (
          <Controller
            name="campusId"
            control={control}
            render={({ field }) => (
              <Select
                fullWidth
                placeholder={t('classes.form.campus')}
                selectedKey={field.value || null}
                onSelectionChange={(key) => key != null && field.onChange(key)}
                isInvalid={!!errors.campusId}
              >
                <Label>{t('classes.form.campus')}</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {(campuses?.data ?? []).map((campus) => (
                      <ListBox.Item
                        key={campus.id}
                        id={campus.id}
                        textValue={campus.name}
                      >
                        {campus.name}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
                <FieldError>{errors.campusId?.message}</FieldError>
              </Select>
            )}
          />
        )}
      </Section>

      <Section title={t('classes.form.timeInfo')}>
        <Controller
          name="startDate"
          control={control}
          render={({ field }) => (
            <DateInput
              label={t('classes.form.startDate')}
              value={field.value}
              onChange={field.onChange}
              isInvalid={!!errors.startDate}
              errorMessage={errors.startDate?.message}
            />
          )}
        />
        <Controller
          name="endDate"
          control={control}
          render={({ field }) => (
            <DateInput
              label={t('classes.form.endDate')}
              value={field.value}
              onChange={field.onChange}
              isInvalid={!!errors.endDate}
              errorMessage={errors.endDate?.message}
            />
          )}
        />
        <Controller
          name="capacity"
          control={control}
          render={({ field }) => (
            <TextField
              fullWidth
              name={field.name}
              value={field.value != null ? String(field.value) : ''}
              onChange={(v) => field.onChange(v === '' ? null : Number(v))}
              onBlur={field.onBlur}
              isInvalid={!!errors.capacity}
            >
              <Label>{t('classes.form.capacity')}</Label>
              <Input
                ref={field.ref}
                type="number"
                min={1}
                placeholder={t('classes.form.capacityHint')}
              />
              <FieldError>{errors.capacity?.message}</FieldError>
            </TextField>
          )}
        />
        <Controller
          name="note"
          control={control}
          render={({ field }) => (
            <TextField
              fullWidth
              name={field.name}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              isInvalid={!!errors.note}
              className="sm:col-span-2"
            >
              <Label>{t('classes.form.note')}</Label>
              <TextArea ref={field.ref} rows={3} />
              <FieldError>{errors.note?.message}</FieldError>
            </TextField>
          )}
        />
      </Section>

      <SchedulesField form={form} />
      <TeachersField form={form} />

      <div className="flex justify-end gap-2 pt-1">
        {onCancel && (
          <Button type="button" variant="outline" onPress={onCancel}>
            {t('common.cancel')}
          </Button>
        )}
        {isFinishing ? (
          <ConfirmWrapper
            placement="top-end"
            title={t('classes.finishTitle')}
            description={t('classes.finishConfirm')}
            confirmText={t('common.confirm')}
            cancelText={t('common.cancel')}
            onConfirm={() => submit()}
          >
            <Button type="button" variant="primary" isPending={isSubmitting}>
              {t('common.save')}
            </Button>
          </ConfirmWrapper>
        ) : (
          <Button type="submit" variant="primary" isPending={isSubmitting}>
            {t('common.save')}
          </Button>
        )}
      </div>
    </form>
  );
};

export default ClassForm;
