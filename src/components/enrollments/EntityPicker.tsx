import { ComboBox, Input, Label, ListBox } from '@heroui/react';

export type PickerOption = { id: string; label: string; description?: string };

type EntityPickerProps = {
  label: string;
  placeholder: string;
  options: PickerOption[];
  selected: PickerOption | null;
  search: string;
  onSearchChange: (text: string) => void;
  onSelect: (option: PickerOption | null) => void;
};

// Server-filtered combobox: options already match the search text.
const EntityPicker = ({
  label,
  placeholder,
  options,
  selected,
  search,
  onSearchChange,
  onSelect,
}: EntityPickerProps) => (
  <ComboBox
    fullWidth
    inputValue={search}
    onInputChange={(text) => {
      onSearchChange(text);
      if (selected && text !== selected.label) onSelect(null);
    }}
    selectedKey={selected?.id ?? null}
    defaultFilter={() => true}
    onSelectionChange={(key) => {
      const picked = options.find((o) => o.id === key);
      if (!picked) return;
      onSelect(picked);
      onSearchChange(picked.label);
    }}
  >
    <Label>{label}</Label>
    <ComboBox.InputGroup>
      <Input placeholder={placeholder} />
      <ComboBox.Trigger />
    </ComboBox.InputGroup>
    <ComboBox.Popover>
      <ListBox>
        {options.map((o) => (
          <ListBox.Item key={o.id} id={o.id} textValue={o.label}>
            <div className="flex flex-col">
              <span>{o.label}</span>
              {o.description && (
                <span className="text-default-500 text-xs">
                  {o.description}
                </span>
              )}
            </div>
          </ListBox.Item>
        ))}
      </ListBox>
    </ComboBox.Popover>
  </ComboBox>
);

export default EntityPicker;
