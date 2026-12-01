import type { DateValue } from '@internationalized/date';

import {
  Calendar,
  DateField,
  DatePicker,
  FieldError,
  Label,
} from '@heroui/react';
import { parseDate } from '@internationalized/date';

type DateInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  isInvalid?: boolean;
  isRequired?: boolean;
  errorMessage?: string;
};

const DateInput = ({
  label,
  value,
  onChange,
  isInvalid,
  isRequired,
  errorMessage,
}: DateInputProps) => (
  <DatePicker
    className="w-full"
    value={value ? parseDate(value) : null}
    onChange={(date: DateValue | null) => onChange(date?.toString() ?? '')}
    isInvalid={isInvalid}
  >
    <Label isRequired={isRequired}>{label}</Label>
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

export default DateInput;
