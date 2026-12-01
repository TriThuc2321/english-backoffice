import {
  Button,
  FieldError,
  Input,
  Label,
  ListBox,
  Select,
  TextArea,
  TextField,
} from '@heroui/react';
import { Controller, type UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { CreateEditProgramFormData } from '@/schemas/program';

import Section from '@/components/shared/Section';
import { getEditableStatusItems } from '@/components/shared/status';
import { type EditableStatus } from '@/types/common';

type ProgramFormProps = {
  form: UseFormReturn<CreateEditProgramFormData>;
  onSubmit: (data: CreateEditProgramFormData) => void;
  isSubmitting?: boolean;
  onCancel?: () => void;
  showStatus?: boolean;
};

const ProgramForm = ({
  form,
  onSubmit,
  isSubmitting,
  onCancel,
  showStatus,
}: ProgramFormProps) => {
  const { t } = useTranslation();
  const statusItems = getEditableStatusItems(t);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Section title={t('programs.form.basicInfo')}>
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
              <Label isRequired>{t('programs.form.code')}</Label>
              <Input ref={field.ref} placeholder={t('programs.form.code')} />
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
              <Label isRequired>{t('programs.form.name')}</Label>
              <Input ref={field.ref} placeholder={t('programs.form.name')} />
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
              <Label>{t('programs.form.sortOrder')}</Label>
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
                placeholder={t('programs.form.status')}
                fullWidth
                selectedKey={field.value ?? null}
                onSelectionChange={(key) => {
                  if (key == null) return;
                  field.onChange(key as EditableStatus);
                }}
                isInvalid={!!errors.status}
              >
                <Label>{t('programs.form.status')}</Label>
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

        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <TextField
              fullWidth
              name={field.name}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              isInvalid={!!errors.description}
              className="col-span-2"
            >
              <Label>{t('programs.form.description')}</Label>
              <TextArea ref={field.ref} rows={5} />
              <FieldError>{errors.description?.message}</FieldError>
            </TextField>
          )}
        />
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

export default ProgramForm;
