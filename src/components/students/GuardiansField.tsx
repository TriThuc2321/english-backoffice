import {
  Button,
  Checkbox,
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
  useFieldArray,
  useWatch,
  type UseFormReturn,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { LuLink, LuPlus, LuTrash2 } from 'react-icons/lu';

import type { CreateEditStudentFormData } from '@/schemas/student';

import Section from '@/components/shared/Section';
import { useDebounce } from '@/hooks';
import { useGetStudents } from '@/hooks/apis/students';
import { GuardianRelationship } from '@/types/student';

import { findGuardiansByPhone } from './toStudentPayload';

type GuardiansFieldProps = {
  form: UseFormReturn<CreateEditStudentFormData>;
};

type LinkGuardianSearchProps = {
  linkedIds: string[];
  onPick: (guardian: {
    id: string;
    fullName: string;
    phone: string;
    email: string | null;
    relationship: GuardianRelationship;
  }) => void;
};

const LinkGuardianSearch = ({ linkedIds, onPick }: LinkGuardianSearchProps) => {
  const { t } = useTranslation();
  const [phone, setPhone] = useState('');
  const debounced = useDebounce(phone.trim(), 400);
  const { data, isFetching } = useGetStudents(
    { search: debounced, take: 10 },
    !!debounced,
  );

  const results = debounced
    ? findGuardiansByPhone(data?.data ?? [], debounced).filter(
        (g) => !linkedIds.includes(g.id),
      )
    : [];

  return (
    <div className="col-span-full flex flex-col gap-2 rounded-2xl border p-3">
      <TextField fullWidth value={phone} onChange={setPhone}>
        <Label>{t('students.guardians.searchByPhone')}</Label>
        <Input placeholder={t('students.guardians.searchPlaceholder')} />
      </TextField>
      {debounced && !isFetching && results.length === 0 && (
        <p className="text-default-500 text-sm">
          {t('students.guardians.noResults')}
        </p>
      )}
      {results.map((guardian) => (
        <div
          key={guardian.id}
          className="flex items-center justify-between gap-2 text-sm"
        >
          <span>
            {guardian.fullName} - {guardian.phone}
          </span>
          <Button size="sm" variant="outline" onPress={() => onPick(guardian)}>
            {t('students.guardians.link')}
          </Button>
        </div>
      ))}
    </div>
  );
};

const GuardiansField = ({ form }: GuardiansFieldProps) => {
  const { t } = useTranslation();
  const {
    control,
    setValue,
    formState: { errors },
  } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'guardians',
  });
  const guardians = useWatch({ control, name: 'guardians' });
  const [isLinking, setIsLinking] = useState(false);

  const relationshipItems = [
    {
      value: GuardianRelationship.FATHER,
      label: t('students.relationship.FATHER'),
    },
    {
      value: GuardianRelationship.MOTHER,
      label: t('students.relationship.MOTHER'),
    },
    {
      value: GuardianRelationship.OTHER,
      label: t('students.relationship.OTHER'),
    },
  ];

  const linkedIds = (guardians ?? [])
    .map((g) => g.guardianId)
    .filter((id): id is string => !!id);

  const setPrimary = (index: number, isPrimary: boolean) => {
    (guardians ?? []).forEach((_, i) =>
      setValue(`guardians.${i}.isPrimary`, isPrimary && i === index, {
        shouldDirty: true,
      }),
    );
  };

  return (
    <Section title={t('students.guardians.title')} columns={1}>
      {fields.map((item, index) => {
        const isLinked = !!guardians?.[index]?.guardianId;
        const rowErrors = errors.guardians?.[index];
        return (
          <div
            key={item.id}
            className="grid grid-cols-1 gap-3 rounded-2xl border p-3 sm:grid-cols-2"
          >
            {isLinked ? (
              <div className="col-span-full text-sm">
                <p className="font-medium">{guardians?.[index]?.fullName}</p>
                <p className="text-default-500">{guardians?.[index]?.phone}</p>
              </div>
            ) : (
              <>
                <Controller
                  name={`guardians.${index}.fullName`}
                  control={control}
                  render={({ field }) => (
                    <TextField
                      fullWidth
                      name={field.name}
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      isInvalid={!!rowErrors?.fullName}
                    >
                      <Label>{t('students.guardians.fullName')}</Label>
                      <Input ref={field.ref} />
                      <FieldError>{rowErrors?.fullName?.message}</FieldError>
                    </TextField>
                  )}
                />
                <Controller
                  name={`guardians.${index}.phone`}
                  control={control}
                  render={({ field }) => (
                    <TextField
                      fullWidth
                      name={field.name}
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      isInvalid={!!rowErrors?.phone}
                    >
                      <Label>{t('students.guardians.phone')}</Label>
                      <Input ref={field.ref} />
                      <FieldError>{rowErrors?.phone?.message}</FieldError>
                    </TextField>
                  )}
                />
                <Controller
                  name={`guardians.${index}.email`}
                  control={control}
                  render={({ field }) => (
                    <TextField
                      fullWidth
                      name={field.name}
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      isInvalid={!!rowErrors?.email}
                      className="col-span-full"
                    >
                      <Label>{t('students.guardians.email')}</Label>
                      <Input ref={field.ref} type="email" />
                      <FieldError>{rowErrors?.email?.message}</FieldError>
                    </TextField>
                  )}
                />
              </>
            )}

            <Controller
              name={`guardians.${index}.relationship`}
              control={control}
              render={({ field }) => (
                <Select
                  fullWidth
                  selectedKey={field.value}
                  onSelectionChange={(key) =>
                    key != null && field.onChange(key as GuardianRelationship)
                  }
                >
                  <Label>{t('students.guardians.relationship')}</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {relationshipItems.map((item) => (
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

            <div className="flex items-end justify-between gap-2">
              <Checkbox
                isSelected={!!guardians?.[index]?.isPrimary}
                onChange={(checked) => setPrimary(index, checked)}
              >
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <Checkbox.Content>
                  <Label>{t('students.guardians.primary')}</Label>
                </Checkbox.Content>
              </Checkbox>
              <Button
                isIconOnly
                size="sm"
                variant="outline"
                aria-label={t('common.delete')}
                onPress={() => remove(index)}
              >
                <LuTrash2 className="text-danger size-4" />
              </Button>
            </div>
          </div>
        );
      })}

      {typeof errors.guardians?.message === 'string' && (
        <p className="text-danger text-sm">{errors.guardians.message}</p>
      )}
      {typeof errors.guardians?.root?.message === 'string' && (
        <p className="text-danger text-sm">{errors.guardians.root.message}</p>
      )}

      {isLinking && (
        <LinkGuardianSearch
          linkedIds={linkedIds}
          onPick={(guardian) => {
            append({
              guardianId: guardian.id,
              fullName: guardian.fullName,
              phone: guardian.phone,
              email: guardian.email ?? '',
              relationship: guardian.relationship,
              isPrimary: false,
            });
            setIsLinking(false);
          }}
        />
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onPress={() =>
            append({
              guardianId: '',
              fullName: '',
              phone: '',
              email: '',
              relationship: GuardianRelationship.MOTHER,
              isPrimary: false,
            })
          }
        >
          <LuPlus className="size-4" />
          {t('students.guardians.add')}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onPress={() => setIsLinking((open) => !open)}
        >
          <LuLink className="size-4" />
          {t('students.guardians.linkExisting')}
        </Button>
      </div>
    </Section>
  );
};

export default GuardiansField;
