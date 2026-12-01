import type { Key } from '@heroui/react';

import { Description, Label, ListBox, Select } from '@heroui/react';

type FilterSelectProps = {
  label: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (value: string) => void;
  isDisabled?: boolean;
  isRequired?: boolean;
  placeholder?: string;
  description?: string;
  className?: string;
};

const FilterSelect = ({
  label,
  value,
  options,
  onChange,
  isDisabled,
  isRequired,
  placeholder,
  description,
  className = 'md:w-44',
}: FilterSelectProps) => (
  <Select
    className={className}
    isDisabled={isDisabled}
    placeholder={placeholder}
    selectedKey={value || null}
    onSelectionChange={(key: Key | null) =>
      key != null && onChange(String(key))
    }
  >
    <Label isRequired={isRequired}>{label}</Label>
    <Select.Trigger>
      <Select.Value />
      <Select.Indicator />
    </Select.Trigger>
    {description && <Description>{description}</Description>}
    <Select.Popover>
      <ListBox>
        {options.map((option) => (
          <ListBox.Item key={option.id} id={option.id} textValue={option.label}>
            {option.label}
            <ListBox.ItemIndicator />
          </ListBox.Item>
        ))}
      </ListBox>
    </Select.Popover>
  </Select>
);

export default FilterSelect;
