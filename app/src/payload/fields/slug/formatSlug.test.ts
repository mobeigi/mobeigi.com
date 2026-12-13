import { formatSlugHook } from './formatSlug';

describe('formatSlugHook', () => {
  const hook = formatSlugHook('title');

  const updateSlug = (autosave: boolean | string, value: string | null = null): unknown =>
    hook({
      data: { title: 'Still typing' },
      operation: 'update',
      req: { query: { autosave } },
      value,
    } as unknown as Parameters<typeof hook>[0]);

  it.each([true, 'true'])('does not fill a missing slug during autosave (%s)', (autosave) => {
    expect(updateSlug(autosave)).toBeNull();
  });

  it('keeps formatting an explicit slug during autosave', () => {
    expect(updateSlug(true, 'Manual Slug')).toBe('manual-slug');
  });

  it('still fills a missing slug on a regular save', () => {
    expect(updateSlug(false)).toBe('still-typing');
  });
});
