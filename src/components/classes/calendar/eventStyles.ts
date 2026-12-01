import { ClassState } from '@/types/class';

// Mirrors the ClassStateChip colours so the calendar and tables read the same.
export const EVENT_STYLES: Record<ClassState, string> = {
  [ClassState.PLANNED]:
    'bg-warning/15 text-foreground border-l-warning hover:bg-warning/25',
  [ClassState.ONGOING]:
    'bg-success/15 text-foreground border-l-success hover:bg-success/25',
  [ClassState.FINISHED]:
    'bg-default text-muted border-l-muted hover:bg-default-hover',
  [ClassState.CANCELLED]:
    'bg-danger/10 text-muted border-l-danger line-through hover:bg-danger/15',
};

export const EVENT_DOT: Record<ClassState, string> = {
  [ClassState.PLANNED]: 'bg-warning',
  [ClassState.ONGOING]: 'bg-success',
  [ClassState.FINISHED]: 'bg-muted',
  [ClassState.CANCELLED]: 'bg-danger',
};
