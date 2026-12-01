import { describe, expect, it } from 'vitest';

import { createEditLevelSchema } from './level';

const base = {
  code: 'MOVERS',
  name: 'Movers',
  sortOrder: 2,
  minAge: 7,
  maxAge: 9,
};

describe('createEditLevelSchema', () => {
  it('accepts a valid level', async () => {
    await expect(createEditLevelSchema.isValid(base)).resolves.toBe(true);
  });

  it('rejects a lowercase code', async () => {
    await expect(
      createEditLevelSchema.isValid({ ...base, code: 'movers' }),
    ).resolves.toBe(false);
  });

  it('rejects maxAge below minAge on maxAge', async () => {
    await expect(
      createEditLevelSchema.validate(
        { ...base, minAge: 10, maxAge: 8 },
        { abortEarly: false },
      ),
    ).rejects.toMatchObject({
      inner: expect.arrayContaining([
        expect.objectContaining({ path: 'maxAge' }),
      ]),
    });
  });

  it('accepts null ages', async () => {
    await expect(
      createEditLevelSchema.isValid({ ...base, minAge: null, maxAge: null }),
    ).resolves.toBe(true);
  });

  it('rejects a DELETED status', async () => {
    await expect(
      createEditLevelSchema.isValid({ ...base, status: 'DELETED' }),
    ).resolves.toBe(false);
  });
});
