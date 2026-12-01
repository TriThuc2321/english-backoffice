import { describe, expect, it } from 'vitest';

import { createEditProgramSchema } from './program';

describe('createEditProgramSchema', () => {
  it('accepts a valid program', async () => {
    await expect(
      createEditProgramSchema.isValid({
        code: 'KIDS',
        name: 'Kids',
        sortOrder: 0,
      }),
    ).resolves.toBe(true);
  });

  it('rejects a negative sortOrder', async () => {
    await expect(
      createEditProgramSchema.isValid({
        code: 'KIDS',
        name: 'Kids',
        sortOrder: -1,
      }),
    ).resolves.toBe(false);
  });

  it('rejects a DELETED status', async () => {
    await expect(
      createEditProgramSchema.isValid({
        code: 'KIDS',
        name: 'Kids',
        status: 'DELETED',
      }),
    ).resolves.toBe(false);
  });
});
