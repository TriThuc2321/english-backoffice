import { toast } from '@heroui/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import i18n from '@/i18n';
import { WarningCode } from '@/types/common';

import { errorMessage, showWarnings } from './apiFeedback';

vi.mock('@heroui/react', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  toast: { warning: vi.fn() },
}));

beforeEach(() => {
  vi.mocked(toast.warning).mockClear();
});

describe('showWarnings', () => {
  it('shows one warning toast per warning', () => {
    showWarnings([
      { code: WarningCode.CLASS_FULL, message: 'Class is over capacity (9/8)' },
      { code: WarningCode.TEACHER_OVERLAP, message: 'Overlaps Q1-PET4' },
    ]);
    expect(toast.warning).toHaveBeenCalledTimes(2);
    expect(toast.warning).toHaveBeenCalledWith(i18n.t('warnings.CLASS_FULL'), {
      description: 'Class is over capacity (9/8)',
    });
  });
  it('does nothing for an empty list', () => {
    showWarnings([]);
    expect(toast.warning).not.toHaveBeenCalled();
  });
});

describe('errorMessage', () => {
  it('maps a known error code to its message', () => {
    expect(
      errorMessage(
        { code: 'CLASS_IN_USE', message: 'x' },
        'classes.toast.deleteError',
      ),
    ).toBe(i18n.t('apiErrors.CLASS_IN_USE'));
  });
  it('falls back to the server message for an unknown code', () => {
    expect(errorMessage({ code: 'NOPE', message: ['a', 'b'] }, 'k')).toBe(
      'a, b',
    );
  });
  it('falls back to the key when there is no message', () => {
    expect(errorMessage({}, 'classes.toast.deleteError')).toBe(
      i18n.t('classes.toast.deleteError'),
    );
  });
});
