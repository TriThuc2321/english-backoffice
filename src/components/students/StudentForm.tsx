import type { DateValue } from '@internationalized/date';

import {
  Button,
  Calendar,
  DateField,
  DatePicker,
  FieldError,
  Input,
  Label,
  ListBox,
  Select,
  TextArea,
  TextField,
} from '@heroui/react';
import { parseDate } from '@internationalized/date';
import { Controller, type UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { CreateEditStudentFormData } from '@/schemas/student';

import NoAccessHint from '@/components/shared/NoAccessHint';
import Section from '@/components/shared/Section';
import { getEditableStatusItems } from '@/components/shared/status';
import { useCan } from '@/configs/casl/can.config';
import { useGetCampuses } from '@/hooks/apis/campuses';
import { PermissionAction, SubjectName } from '@/types/auth';
import { Gender, type EditableStatus } from '@/types/common';

import GuardiansField from './GuardiansField';

const NO_CAMPUS = 'none';

type StudentFormProps = {
  form: UseFormReturn<CreateEditStudentFormData>;
  onSubmit: (data: CreateEditStudentFormData) => void;
  isSubmitting?: boolean;
  onCancel?: () => void;
  isEdit?: boolean;
  showStatus?: boolean;
};

const StudentForm = ({
  form,
  onSubmit,
  isSubmitting,
  onCancel,
  isEdit,
  showStatus,
}: StudentFormProps) => {
  const { t } = useTranslation();

  const genderItems = [
    { label: t('cmsUsers.form.genderMale'), value: Gender.MALE },
    { label: t('cmsUsers.form.genderFemale'), value: Gender.FEMALE },
    { label: t('cmsUsers.form.genderOther'), value: Gender.OTHER },
  ];

  const statusItems = getEditableStatusItems(t);
  const canReadCampuses = useCan().can(
    PermissionAction.Read,
    SubjectName.Campuses,
  );
  const { data: campuses } = useGetCampuses(
    { take: 1000 },
    { enabled: canReadCampuses },
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Section title={t('students.form.basicInfo')}>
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
              isDisabled={isEdit}
            >
              <Label>{t('students.form.code')}</Label>
              <Input ref={field.ref} placeholder={t('students.codeAuto')} />
              <FieldError>{errors.code?.message}</FieldError>
            </TextField>
          )}
        />

        <Controller
          name="firstName"
          control={control}
          render={({ field }) => (
            <TextField
              fullWidth
              name={field.name}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              isInvalid={!!errors.firstName}
            >
              <Label>{t('students.form.firstName')}</Label>
              <Input
                ref={field.ref}
                placeholder={t('students.form.firstName')}
              />
              <FieldError>{errors.firstName?.message}</FieldError>
            </TextField>
          )}
        />

        <Controller
          name="lastName"
          control={control}
          render={({ field }) => (
            <TextField
              fullWidth
              name={field.name}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
            >
              <Label>{t('students.form.lastName')}</Label>
              <Input
                ref={field.ref}
                placeholder={t('students.form.lastName')}
              />
            </TextField>
          )}
        />

        {!canReadCampuses && (
          <NoAccessHint
            label={t('students.form.homeCampus')}
            message="campuses"
          />
        )}

        {canReadCampuses && (
          <Controller
            name="homeCampusId"
            control={control}
            render={({ field }) => (
              <Select
                placeholder={t('students.form.homeCampus')}
                fullWidth
                selectedKey={field.value || null}
                onSelectionChange={(key) =>
                  field.onChange(key == null || key === NO_CAMPUS ? '' : key)
                }
              >
                <Label>{t('students.form.homeCampus')}</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    <ListBox.Item
                      id={NO_CAMPUS}
                      textValue={t('students.form.noHomeCampus')}
                    >
                      {t('students.form.noHomeCampus')}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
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
              </Select>
            )}
          />
        )}

        {showStatus && (
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select
                placeholder={t('students.form.status')}
                fullWidth
                selectedKey={field.value ?? null}
                onSelectionChange={(key) => {
                  if (key == null) return;
                  field.onChange(key as EditableStatus);
                }}
                isInvalid={!!errors.status}
              >
                <Label>{t('students.form.status')}</Label>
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

      <Section title={t('students.form.contactInfo')}>
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <TextField
              fullWidth
              name={field.name}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              isInvalid={!!errors.email}
            >
              <Label>{t('students.form.email')}</Label>
              <Input
                ref={field.ref}
                placeholder={t('students.form.email')}
                type="email"
              />
              <FieldError>{errors.email?.message}</FieldError>
            </TextField>
          )}
        />

        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <TextField
              fullWidth
              name={field.name}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
            >
              <Label>{t('students.form.phone')}</Label>
              <Input ref={field.ref} placeholder={t('students.form.phone')} />
            </TextField>
          )}
        />

        <Controller
          name="dateOfBirth"
          control={control}
          render={({ field }) => (
            <DatePicker
              className="w-full"
              name={field.name}
              value={field.value ? parseDate(field.value.split('T')[0]) : null}
              onChange={(date: DateValue | null) =>
                field.onChange(date?.toString() ?? '')
              }
            >
              <Label>{t('students.form.dateOfBirth')}</Label>
              <DateField.Group fullWidth ref={field.ref}>
                <DateField.Input>
                  {(seg) => <DateField.Segment segment={seg} />}
                </DateField.Input>
                <DateField.Suffix>
                  <DatePicker.Trigger>
                    <DatePicker.TriggerIndicator />
                  </DatePicker.Trigger>
                </DateField.Suffix>
              </DateField.Group>
              <DatePicker.Popover>
                <Calendar aria-label="Date of birth">
                  <Calendar.Header>
                    <Calendar.YearPickerTrigger>
                      <Calendar.YearPickerTriggerHeading />
                      <Calendar.YearPickerTriggerIndicator />
                    </Calendar.YearPickerTrigger>
                    <Calendar.NavButton slot="previous" />
                    <Calendar.NavButton slot="next" />
                  </Calendar.Header>
                  <Calendar.Grid>
                    <Calendar.GridHeader>
                      {(day) => (
                        <Calendar.HeaderCell>{day}</Calendar.HeaderCell>
                      )}
                    </Calendar.GridHeader>
                    <Calendar.GridBody>
                      {(date) => <Calendar.Cell date={date} />}
                    </Calendar.GridBody>
                  </Calendar.Grid>
                  <Calendar.YearPickerGrid>
                    <Calendar.YearPickerGridBody>
                      {({ year }) => <Calendar.YearPickerCell year={year} />}
                    </Calendar.YearPickerGridBody>
                  </Calendar.YearPickerGrid>
                </Calendar>
              </DatePicker.Popover>
            </DatePicker>
          )}
        />

        <Controller
          name="gender"
          control={control}
          render={({ field }) => (
            <Select
              placeholder={t('cmsUsers.form.gender')}
              fullWidth
              selectedKey={field.value ?? null}
              onSelectionChange={(key) => {
                field.onChange(key ?? null);
              }}
            >
              <Label>{t('cmsUsers.form.gender')}</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {genderItems.map((item) => (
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
            </Select>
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
              className="col-span-2"
            >
              <Label>{t('students.form.note')}</Label>
              <TextArea
                ref={field.ref}
                placeholder={t('students.form.note')}
                rows={3}
              />
            </TextField>
          )}
        />
      </Section>

      <GuardiansField form={form} />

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

export default StudentForm;
