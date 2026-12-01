// Picks only the edited form fields; '' becomes null so cleared inputs reach the API.
export const dirtyPayload = <T extends Record<string, unknown>>(
  values: T,
  dirtyFields: Partial<Record<keyof T, unknown>>,
): Partial<T> => {
  const out: Partial<T> = {};
  (Object.keys(dirtyFields) as (keyof T)[]).forEach((key) => {
    if (!dirtyFields[key]) return;
    const v = values[key];
    if (v === undefined) return;
    out[key] = (v === '' ? null : v) as T[keyof T];
  });
  return out;
};
