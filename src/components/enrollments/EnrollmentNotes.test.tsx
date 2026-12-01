import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/utils';
import { EnrollmentState } from '@/types/enrollment';

import CloseEnrollmentModal from './CloseEnrollmentModal';
import EnrollStudentModal from './EnrollStudentModal';

describe('enrollment note fields', () => {
  it('limit enroll notes to 5000 characters', () => {
    renderWithProviders(
      <EnrollStudentModal classId="c1" isOpen onOpenChange={() => {}} />,
    );
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveAttribute(
      'maxlength',
      '5000',
    );
  });

  it('limit closing notes to 5000 characters', () => {
    renderWithProviders(
      <CloseEnrollmentModal
        target={{
          state: EnrollmentState.DROPPED,
          enrollment: {
            id: 'e1',
            student: { id: 's1', code: 'HV', firstName: 'Lan', lastName: null },
          } as never,
        }}
        onClose={() => {}}
      />,
    );
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveAttribute(
      'maxlength',
      '5000',
    );
  });
});
