import { describe, expect, it } from 'vitest';

import { dirtyPayload } from './dirtyPayload';

describe('dirtyPayload', () => {
  const values = { code: 'A', name: 'Name', note: '', age: 7 };

  it('picks only the dirty keys', () => {
    expect(dirtyPayload(values, { name: true })).toEqual({ name: 'Name' });
  });

  it('turns an empty string into null', () => {
    expect(dirtyPayload(values, { note: true })).toEqual({ note: null });
  });

  it('skips undefined values', () => {
    expect(
      dirtyPayload({ ...values, age: undefined }, { age: true, code: true }),
    ).toEqual({ code: 'A' });
  });

  it('returns an empty object when nothing is dirty', () => {
    expect(dirtyPayload(values, {})).toEqual({});
  });
});
