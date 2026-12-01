import {
  Button,
  FieldError,
  Input,
  Label,
  ListBox,
  Select,
  TextField,
} from '@heroui/react';
import { Controller, useFieldArray, type UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { LuPlus, LuTrash2 } from 'react-icons/lu';

import type { CreateEditClassFormData } from '@/schemas/class';

import Section from '@/components/shared/Section';

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7];

type SchedulesFieldProps = {
  form: UseFormReturn<CreateEditClassFormData>;
};

const SchedulesField = ({ form }: SchedulesFieldProps) => {
  const { t } = useTranslation();
  const {
    control,
    formState: { errors },
  } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'schedules',
  });

  return (
    <Section title={t('classes.form.schedules')} columns={1}>
      {fields.map((item, index) => {
        const rowErrors = errors.schedules?.[index];
        return (
          <div
            key={item.id}
            className="grid grid-cols-1 items-start gap-3 rounded-2xl border p-3 sm:grid-cols-[1fr_1fr_1fr_auto]"
          >
            <Controller
              name={`schedules.${index}.weekday`}
              control={control}
              render={({ field }) => (
                <Select
                  fullWidth
                  selectedKey={String(field.value)}
                  onSelectionChange={(key) =>
                    key != null && field.onChange(Number(key))
                  }
                  isInvalid={!!rowErrors?.weekday}
                >
                  <Label isRequired>{t('classes.form.weekday')}</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {WEEKDAYS.map((day) => (
                        <ListBox.Item
                          key={day}
                          id={String(day)}
                          textValue={t(`classes.weekdays.${day}`)}
                        >
                          {t(`classes.weekdays.${day}`)}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                  <FieldError>{rowErrors?.weekday?.message}</FieldError>
                </Select>
              )}
            />
            {(['startTime', 'endTime'] as const).map((name) => (
              <Controller
                key={name}
                name={`schedules.${index}.${name}`}
                control={control}
                render={({ field }) => (
                  <TextField
                    fullWidth
                    name={field.name}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    isInvalid={!!rowErrors?.[name]}
                  >
                    <Label isRequired>{t(`classes.form.${name}`)}</Label>
                    <Input ref={field.ref} type="time" />
                    <FieldError>{rowErrors?.[name]?.message}</FieldError>
                  </TextField>
                )}
              />
            ))}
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
        <p className="text-default-500 text-sm">{t('classes.noSchedules')}</p>
      )}

      <div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onPress={() => append({ weekday: 1, startTime: '', endTime: '' })}
        >
          <LuPlus className="size-4" />
          {t('classes.form.addSchedule')}
        </Button>
      </div>
    </Section>
  );
};

export default SchedulesField;
