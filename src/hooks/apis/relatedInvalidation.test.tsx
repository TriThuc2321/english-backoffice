import { act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import { REACT_QUERY_KEYS } from '@/constants/reactQuery';
import { API_URL } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { createTestQueryClient, renderHookWithProviders } from '@/test/utils';

import useEditCourse from './courses/useEditCourse';
import useEditLevel from './levels/useEditLevel';
import useEditProgram from './programs/useEditProgram';
import useEditStudent from './students/useEditStudent';

vi.mock('@heroui/react', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  toast: { success: vi.fn(), danger: vi.fn(), warning: vi.fn() },
}));

const run = async <T extends { mutateAsync: (p: { id: string }) => unknown }>(
  resource: string,
  hook: () => T,
) => {
  server.use(
    http.patch(`${API_URL}/${resource}/:id`, () =>
      HttpResponse.json({ id: 'x1' }),
    ),
  );
  const queryClient = createTestQueryClient();
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const { result } = renderHookWithProviders(hook, { queryClient });
  await act(async () => {
    await result.current.mutateAsync({ id: 'x1' });
  });
  return (key: string) =>
    expect(invalidate).toHaveBeenCalledWith({ queryKey: [key] });
};

const { CLASS, COURSE, ENROLLMENT } = REACT_QUERY_KEYS;

describe('edits refresh views that embed the edited record', () => {
  it('course edit refreshes classes', async () => {
    const expectKey = await run('courses', useEditCourse);
    expectKey(CLASS.LIST);
    expectKey(CLASS.BY_ID);
  });

  it('student edit refreshes class rosters', async () => {
    const expectKey = await run('students', useEditStudent);
    expectKey(ENROLLMENT.BY_CLASS);
  });

  it('program edit refreshes courses', async () => {
    const expectKey = await run('programs', useEditProgram);
    expectKey(COURSE.LIST);
    expectKey(COURSE.BY_ID);
  });

  it('level edit refreshes courses', async () => {
    const expectKey = await run('levels', useEditLevel);
    expectKey(COURSE.LIST);
    expectKey(COURSE.BY_ID);
  });
});
