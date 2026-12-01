import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import i18n from '@/i18n';
import { API_URL } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/utils';

import StudentEnrollmentHistory from './StudentEnrollmentHistory';

describe('StudentEnrollmentHistory', () => {
  it('does not claim the student is unenrolled while loading', async () => {
    server.use(
      http.get(`${API_URL}/students/s1/enrollments`, async () => {
        await new Promise((r) => setTimeout(r, 100));
        return HttpResponse.json([]);
      }),
    );
    renderWithProviders(<StudentEnrollmentHistory studentId="s1" />);

    expect(screen.queryByText(i18n.t('enrollments.history.empty'))).toBeNull();
    expect(
      await screen.findByText(i18n.t('enrollments.history.empty')),
    ).toBeTruthy();
  });

  it('shows an error line when the request fails', async () => {
    server.use(
      http.get(`${API_URL}/students/s1/enrollments`, () =>
        HttpResponse.json(
          { message: 'Boom', statusCode: 500 },
          { status: 500 },
        ),
      ),
    );
    renderWithProviders(<StudentEnrollmentHistory studentId="s1" />);

    expect(
      await screen.findByText(i18n.t('enrollments.history.error')),
    ).toBeTruthy();
    expect(screen.queryByText(i18n.t('enrollments.history.empty'))).toBeNull();
  });
});
