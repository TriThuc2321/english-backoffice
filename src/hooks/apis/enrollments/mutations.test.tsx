import { toast } from '@heroui/react';
import { act, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import i18n from '@/i18n';
import { API_URL } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { createTestQueryClient, renderHookWithProviders } from '@/test/utils';
import { WarningCode } from '@/types/common';
import { EnrollmentState } from '@/types/enrollment';

import useCloseEnrollment from './useCloseEnrollment';
import useEnrollStudent from './useEnrollStudent';
import useTransferEnrollment from './useTransferEnrollment';

vi.mock('@heroui/react', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  toast: { success: vi.fn(), danger: vi.fn(), warning: vi.fn() },
}));

const renderWithClient = <T,>(hook: () => T) => {
  const queryClient = createTestQueryClient();
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const { result } = renderHookWithProviders(hook, { queryClient });
  return { result, invalidate };
};

beforeEach(() => {
  vi.mocked(toast.success).mockClear();
  vi.mocked(toast.danger).mockClear();
  vi.mocked(toast.warning).mockClear();
});

describe('useEnrollStudent', () => {
  it('enrolls and warns when the class is full', async () => {
    server.use(
      http.post(`${API_URL}/classes/:id/enrollments`, () =>
        HttpResponse.json(
          {
            enrollment: { id: 'e1' },
            warnings: [{ code: WarningCode.CLASS_FULL, message: '21 / 20' }],
          },
          { status: 201 },
        ),
      ),
    );
    const { result, invalidate } = renderWithClient(useEnrollStudent);

    await act(() =>
      result.current.mutateAsync({ classId: 'c1', studentId: 's1' }),
    );

    expect(toast.warning).toHaveBeenCalledTimes(1);
    expect(toast.warning).toHaveBeenCalledWith(i18n.t('warnings.CLASS_FULL'), {
      description: '21 / 20',
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [REACT_QUERY_KEYS.ENROLLMENT.BY_CLASS],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [REACT_QUERY_KEYS.CLASS.BY_ID],
    });
  });

  it('toasts the translated reason when the student is already enrolled', async () => {
    server.use(
      http.post(`${API_URL}/classes/:id/enrollments`, () =>
        HttpResponse.json(
          { message: 'dup', statusCode: 409, code: 'ALREADY_ENROLLED' },
          { status: 409 },
        ),
      ),
    );
    const { result } = renderWithClient(useEnrollStudent);

    act(() => result.current.mutate({ classId: 'c1', studentId: 's1' }));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(toast.danger).toHaveBeenCalledWith(
      i18n.t('enrollments.toast.enrollError'),
      { description: i18n.t('apiErrors.ALREADY_ENROLLED') },
    );
  });
});

describe('useTransferEnrollment', () => {
  it('posts the target class and date to the enrollment', async () => {
    let body: unknown;
    server.use(
      http.post(`${API_URL}/enrollments/e1/transfer`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          { enrollment: { id: 'e2' }, warnings: [] },
          { status: 201 },
        );
      }),
    );
    const { result } = renderWithClient(useTransferEnrollment);

    await act(() =>
      result.current.mutateAsync({
        id: 'e1',
        classId: 'c2',
        date: '2026-12-15',
      }),
    );

    expect(body).toEqual({ classId: 'c2', date: '2026-12-15' });
  });
});

describe('useCloseEnrollment', () => {
  it('patches the closing state and end date', async () => {
    let body: unknown;
    server.use(
      http.patch(`${API_URL}/enrollments/e1`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ id: 'e1' });
      }),
    );
    const { result } = renderWithClient(useCloseEnrollment);

    await act(() =>
      result.current.mutateAsync({
        id: 'e1',
        state: EnrollmentState.DROPPED,
        endedAt: '2026-12-10',
      }),
    );

    expect(body).toEqual({ state: 'DROPPED', endedAt: '2026-12-10' });
  });
});
