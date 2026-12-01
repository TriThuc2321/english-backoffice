import { toast } from '@heroui/react';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { API_URL } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';
import { ClassState, ClassTeacherRole, DeliveryMode } from '@/types/class';
import { Status } from '@/types/common';

import EditClass from './EditClass';

vi.mock('@heroui/react', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  toast: { success: vi.fn(), danger: vi.fn(), warning: vi.fn() },
}));

const classItem = {
  id: 'cls1',
  code: 'Q1_MOVERS3',
  name: 'Movers 3',
  deliveryMode: DeliveryMode.OFFLINE,
  startDate: '2026-12-01',
  endDate: null,
  capacity: null,
  state: ClassState.PLANNED,
  note: null,
  status: Status.ACTIVE,
  course: { id: 'co1', code: 'MOVERS_3', name: 'Movers 3', totalSessions: 48 },
  campus: { id: 'c1', code: 'Q1', name: 'Quận 1' },
  schedules: [{ weekday: 2, startTime: '18:00:00', endTime: '19:30:00' }],
  teachers: [
    {
      id: 't1',
      firstName: 'Lan',
      lastName: null,
      email: null,
      role: ClassTeacherRole.MAIN,
    },
  ],
  activeEnrollmentCount: 0,
};

const waitUntil = async (check: () => boolean) => {
  while (!check()) await new Promise((r) => setTimeout(r, 5));
};

describe('EditClass', () => {
  it('keeps unsaved schedules and retries them after a later step fails', async () => {
    let getCount = 0;
    let patchCount = 0;
    const scheduleBodies: unknown[] = [];
    server.use(
      http.get(`${API_URL}/classes/:id`, () => {
        getCount += 1;
        return HttpResponse.json(
          patchCount ? { ...classItem, name: 'Movers 3B' } : classItem,
        );
      }),
      http.get(`${API_URL}/campuses`, () => HttpResponse.json({ data: [] })),
      http.get(`${API_URL}/courses`, () => HttpResponse.json({ data: [] })),
      http.get(`${API_URL}/roles`, () => HttpResponse.json({ data: [] })),
      http.patch(`${API_URL}/classes/:id`, () => {
        patchCount += 1;
        return HttpResponse.json({ ...classItem, name: 'Movers 3B' });
      }),
      http.put(`${API_URL}/classes/:id/schedules`, async ({ request }) => {
        scheduleBodies.push(await request.json());
        // Fail only after the PATCH-triggered refetch has landed.
        await waitUntil(() => getCount >= 2);
        return HttpResponse.json(
          { message: 'Boom', statusCode: 500 },
          { status: 500 },
        );
      }),
    );

    renderWithProviders(
      <MemoryRouter>
        <EditClass id="cls1" />
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByDisplayValue('Movers 3'), {
      target: { value: 'Movers 3B' },
    });
    fireEvent.change(screen.getByDisplayValue('18:00'), {
      target: { value: '17:00' },
    });

    fireEvent.click(screen.getByText('Save'));
    await waitFor(() => expect(toast.danger).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(getCount).toBeGreaterThanOrEqual(2));

    expect(patchCount).toBe(1);
    expect(screen.getByDisplayValue('17:00')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Movers 3B')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Save'));
    await waitFor(() => expect(scheduleBodies).toHaveLength(2));
    expect(scheduleBodies[1]).toEqual({
      schedules: [{ weekday: 2, startTime: '17:00', endTime: '19:30' }],
    });
  });

  it('shows a single success toast after every step succeeds', async () => {
    server.use(
      http.get(`${API_URL}/classes/:id`, () => HttpResponse.json(classItem)),
      http.get(`${API_URL}/campuses`, () => HttpResponse.json({ data: [] })),
      http.get(`${API_URL}/courses`, () => HttpResponse.json({ data: [] })),
      http.get(`${API_URL}/roles`, () => HttpResponse.json({ data: [] })),
      http.patch(`${API_URL}/classes/:id`, () => HttpResponse.json(classItem)),
      http.put(`${API_URL}/classes/:id/schedules`, () =>
        HttpResponse.json({ schedules: [], warnings: [] }),
      ),
    );
    vi.mocked(toast.success).mockClear();

    renderWithProviders(
      <MemoryRouter>
        <EditClass id="cls1" />
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByDisplayValue('Movers 3'), {
      target: { value: 'Movers 3B' },
    });
    fireEvent.change(screen.getByDisplayValue('18:00'), {
      target: { value: '17:00' },
    });
    fireEvent.click(screen.getByText('Save'));

    await waitFor(() => expect(toast.success).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 50));
    expect(toast.success).toHaveBeenCalledTimes(1);
  });
});
