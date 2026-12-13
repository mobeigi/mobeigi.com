import type { FieldHook } from 'payload';

export const formatSlug = (val: string): string =>
  val
    .replace(/ /g, '-')
    .replace(/[^\w-]+/g, '')
    .toLowerCase();

export const formatSlugHook =
  (fallback: string): FieldHook =>
  ({ data, operation, req, value }) => {
    if (typeof value === 'string') {
      return formatSlug(value);
    }

    // Autosave can run before the editor leaves the source field.
    const autosave = req.query?.autosave;
    const isAutosave = autosave === true || autosave === 'true';
    const sourceValue: unknown = data?.[fallback];
    if (!isAutosave && (operation === 'create' || !data?.slug)) {
      if (typeof sourceValue === 'string' && sourceValue) return formatSlug(sourceValue);
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return value;
  };
