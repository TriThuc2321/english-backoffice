import { waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { API_URL } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderHookWithProviders } from '@/test/utils';
import { PermissionAction, SubjectName } from '@/types/auth';

import useGetTeacherUsers from './useGetTeacherUsers';

const trackRequests = () => {
  const urls: string[] = [];
  server.use(
    http.get(`${API_URL}/roles`, ({ request }) => {
      urls.push(request.url);
      return HttpResponse.json({
        data: [{ id: 'r1', code: 'TEACHER', name: 'Teacher' }],
      });
    }),
    http.get(`${API_URL}/users`, ({ request }) => {
      urls.push(request.url);
      return HttpResponse.json({
        data: [{ id: 'u1', firstName: 'Lan' }],
      });
    }),
  );
  return urls;
};

describe('useGetTeacherUsers', () => {
  it('fires no requests and reports unavailable without role and user read access', async () => {
    const urls = trackRequests();
    const { result } = renderHookWithProviders(() => useGetTeacherUsers(''), {
      permissions: [
        { action: PermissionAction.Read, subject: SubjectName.Roles },
      ],
    });

    await new Promise((r) => setTimeout(r, 50));

    expect(urls).toEqual([]);
    expect(result.current).toEqual({
      data: [],
      isLoading: false,
      isUnavailable: true,
    });
  });

  it('loads teachers when both subjects are readable', async () => {
    const urls = trackRequests();
    const { result } = renderHookWithProviders(() => useGetTeacherUsers(''), {
      permissions: [
        { action: PermissionAction.Read, subject: SubjectName.Roles },
        { action: PermissionAction.Read, subject: SubjectName.Users },
      ],
    });

    await waitFor(() => expect(result.current.data).toHaveLength(1));
    expect(result.current.isUnavailable).toBe(false);
    expect(urls).toHaveLength(2);
  });
});
