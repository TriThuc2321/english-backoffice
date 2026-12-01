import { describe, expect, it } from 'vitest';

import { createEditCourseSchema } from './course';

const base = {
  levelId: '3f2b8c1e-5a4d-4e7b-9c3a-1d2e3f4a5b6c',
  code: 'MOVERS_3',
  name: 'Movers 3',
  totalSessions: 48,
  sessionsPerWeek: 2,
  sessionMinutes: 90,
  sortOrder: 3,
};

describe('createEditCourseSchema', () => {
  it('accepts a valid course', async () => {
    await expect(createEditCourseSchema.isValid(base)).resolves.toBe(true);
  });

  it('accepts flexible 1:1 courses with null session fields', async () => {
    await expect(
      createEditCourseSchema.isValid({
        ...base,
        totalSessions: null,
        sessionsPerWeek: null,
        sessionMinutes: null,
      }),
    ).resolves.toBe(true);
  });

  it('rejects zero total sessions', async () => {
    await expect(
      createEditCourseSchema.isValid({ ...base, totalSessions: 0 }),
    ).resolves.toBe(false);
  });

  it('requires a level', async () => {
    await expect(
      createEditCourseSchema.isValid({ ...base, levelId: undefined }),
    ).resolves.toBe(false);
  });

  it('rejects a lowercase code', async () => {
    await expect(
      createEditCourseSchema.isValid({ ...base, code: 'movers' }),
    ).resolves.toBe(false);
  });
});
