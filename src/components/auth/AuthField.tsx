import {
  Button,
  FieldError,
  Input,
  InputGroup,
  Label,
  TextField,
} from '@heroui/react';
import { useState } from 'react';
import {
  type Control,
  Controller,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { LuEye, LuEyeOff } from 'react-icons/lu';

type AuthFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  type?: 'email' | 'password' | 'text';
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  labelAside?: React.ReactNode;
};

export default function AuthField<T extends FieldValues>({
  control,
  name,
  label,
  type = 'text',
  autoComplete,
  inputMode,
  labelAside,
}: AuthFieldProps<T>) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState: { error } }) => (
        <TextField
          name={field.name}
          type={isPassword && isVisible ? 'text' : type}
          autoComplete={autoComplete}
          value={field.value ?? ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
          isInvalid={!!error}
          validationBehavior="aria"
          className="flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <Label>{label}</Label>
            {labelAside}
          </div>
          {isPassword ? (
            <InputGroup className="h-11">
              <InputGroup.Input ref={field.ref} className="text-base" />
              <InputGroup.Suffix className="pr-1">
                <Button
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  aria-label={
                    isVisible ? t('auth.hidePassword') : t('auth.showPassword')
                  }
                  onPress={() => setIsVisible((v) => !v)}
                >
                  {isVisible ? <LuEyeOff /> : <LuEye />}
                </Button>
              </InputGroup.Suffix>
            </InputGroup>
          ) : (
            <Input
              ref={field.ref}
              inputMode={inputMode}
              className="h-11 text-base"
            />
          )}
          <FieldError>{error?.message}</FieldError>
        </TextField>
      )}
    />
  );
}
