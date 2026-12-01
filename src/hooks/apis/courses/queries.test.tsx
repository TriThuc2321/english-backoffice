import { waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { API_URL } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderHookWithProviders } from '@/test/utils';

import useGetCourses from './useGetCourses';

describe('useGetCourses', () => {
  it('requests the filtered list and returns its data', async () => {
    const queries: URLSearchParams[] = [];
    const page = { data: [], meta: { page: 1, take: 10, totalCount: 0 } };
    server.use(
      http.get(`${API_URL}/courses`, ({ request }) => {
        queries.push(new URL(request.url).searchParams);
        return HttpResponse.json(page);
      }),
    );

    const { result } = renderHookWithProviders(() =>
      useGetCourses({ levelId: 'l1', page: 1, take: 10 }),
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(Object.fromEntries(queries[0])).toEqual({
      levelId: 'l1',
      page: '1',
      take: '10',
    });
    expect(result.current.data).toEqual(page);
  });
});
