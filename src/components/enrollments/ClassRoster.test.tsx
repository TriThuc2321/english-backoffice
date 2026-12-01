import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { API_URL } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';
import { PermissionAction, SubjectName } from '@/types/auth';
import { ClassState, DeliveryMode, type ClassItem } from '@/types/class';
import { Status } from '@/types/common';
import { EnrollmentState } from '@/types/enrollment';

import ClassRoster from './ClassRoster';

const classItem: ClassItem = {
  id: 'c1',
  code: 'Q1_MOVERS3',
  name: 'Movers 3',
  deliveryMode: DeliveryMode.ONLINE,
  startDate: '2026-12-01',
  endDate: null,
  capacity: 20,
  state: ClassState.ONGOING,
  note: null,
  status: Status.ACTIVE,
  course: { id: 'co1', code: 'MOVERS_3', name: 'Movers 3', totalSessions: 48 },
  campus: null,
  schedules: [],
  teachers: [],
  activeEnrollmentCount: 1,
};

const enrollment = (id: string, state: EnrollmentState, first: string) => ({
  id,
  state,
  enrolledAt: '2026-12-01',
  endedAt: null,
  transferredToId: null,
  note: null,
  class: { id: 'c1', code: 'Q1', name: 'Movers 3', course: classItem.course },
  student: {
    id: `s-${id}`,
    code: `HV-${id}`,
    firstName: first,
    lastName: null,
  },
});

const permissions = [
  { action: PermissionAction.Update, subject: SubjectName.Classes },
];

const renderRoster = (item: ClassItem, withPermission: boolean) => {
  server.use(
    http.get(`${API_URL}/classes/c1/enrollments`, () =>
      HttpResponse.json([
        enrollment('e1', EnrollmentState.ACTIVE, 'Lan'),
        enrollment('e2', EnrollmentState.DROPPED, 'Minh'),
      ]),
    ),
  );
  return renderWithProviders(
    <MemoryRouter>
      <ClassRoster classItem={item} />
    </MemoryRouter>,
    { permissions: withPermission ? permissions : [] },
  );
};

describe('ClassRoster', () => {
  it('offers row actions only on the active enrollment', async () => {
    renderRoster(classItem, true);

    await screen.findByText('Minh');
    expect(screen.getAllByRole('button', { name: 'Transfer' })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: 'Drop' })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: 'Complete' })).toHaveLength(1);
    expect(
      screen.getByRole('button', { name: 'Enroll student' }),
    ).toBeEnabled();
  });

  it('hides actions and the enroll button without the update permission', async () => {
    renderRoster(classItem, false);

    await screen.findByText('Minh');
    expect(screen.queryByRole('button', { name: 'Transfer' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Drop' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Enroll student' })).toBeNull();
  });

  it('disables enrolling into a finished class', async () => {
    renderRoster({ ...classItem, state: ClassState.FINISHED }, true);

    await screen.findByText('Minh');
    const buttons = screen
      .getAllByRole('button', { name: 'Enroll student' })
      .filter((el) => el.tagName === 'BUTTON');
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toBeDisabled();
  });
});
