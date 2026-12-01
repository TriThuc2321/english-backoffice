import { toast } from '@heroui/react';
import { act, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import i18n from '@/i18n';
import { API_URL } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { createTestQueryClient, renderHookWithProviders } from '@/test/utils';
import { ClassState, DeliveryMode } from '@/types/class';

import useCreateClass from './useCreateClass';
import useDeleteClass from './useDeleteClass';
import useEditClass from './useEditClass';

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

describe('useCreateClass', () => {
  it('shows the overlap warning returned with the created class', async () => {
    server.use(
      http.post(`${API_URL}/classes`, () =>
        HttpResponse.json(
          {
            class: { id: 'cls1' },
            warnings: [
              { code: 'TEACHER_OVERLAP', message: 'Lan teaches at 18:00' },
            ],
          },
          { status: 201 },
        ),
      ),
    );
    const { result } = renderWithClient(useCreateClass);

    await act(() =>
      result.current.mutateAsync({
        code: 'Q1_MOVERS3',
        name: 'Movers 3',
        courseId: 'co1',
        deliveryMode: DeliveryMode.ONLINE,
        startDate: '2026-12-01',
      }),
    );

    expect(toast.warning).toHaveBeenCalledTimes(1);
    expect(toast.warning).toHaveBeenCalledWith(
      i18n.t('warnings.TEACHER_OVERLAP'),
      { description: 'Lan teaches at 18:00' },
    );
  });
});

describe('useEditClass', () => {
  it('invalidates enrollments when the class state changes', async () => {
    server.use(
      http.patch(`${API_URL}/classes/:id`, () =>
        HttpResponse.json({ id: 'cls1', state: ClassState.FINISHED }),
      ),
    );
    const { result, invalidate } = renderWithClient(useEditClass);

    await act(() =>
      result.current.mutateAsync({ id: 'cls1', state: ClassState.FINISHED }),
    );

    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [REACT_QUERY_KEYS.ENROLLMENT.BY_CLASS],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [REACT_QUERY_KEYS.ENROLLMENT.BY_STUDENT],
    });
  });

  it('refreshes enrollments even when only other fields change', async () => {
    server.use(
      http.patch(`${API_URL}/classes/:id`, () =>
        HttpResponse.json({ id: 'cls1' }),
      ),
    );
    const { result, invalidate } = renderWithClient(useEditClass);

    await act(() => result.current.mutateAsync({ id: 'cls1', name: 'B' }));

    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [REACT_QUERY_KEYS.ENROLLMENT.BY_CLASS],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [REACT_QUERY_KEYS.ENROLLMENT.BY_STUDENT],
    });
  });
});

describe('useDeleteClass', () => {
  it('toasts the translated reason when the class is in use', async () => {
    server.use(
      http.delete(`${API_URL}/classes`, () =>
        HttpResponse.json(
          { message: 'Class in use', statusCode: 409, code: 'CLASS_IN_USE' },
          { status: 409 },
        ),
      ),
    );
    const { result } = renderWithClient(useDeleteClass);

    act(() => result.current.mutate(['cls1']));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(toast.danger).toHaveBeenCalledWith(
      i18n.t('classes.toast.deleteError'),
      { description: i18n.t('apiErrors.CLASS_IN_USE') },
    );
  });
});
