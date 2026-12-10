import { pageSearchSchema } from './use-page-search';

describe('pageSearchSchema', () => {
  it('defaults to page 1', () => {
    expect(pageSearchSchema.parse({}).page).toBe(1);
  });

  it('reads the page from the URL', () => {
    expect(pageSearchSchema.parse({ page: '3' }).page).toBe(3);
  });

  it('falls back to 1 on invalid values', () => {
    expect(pageSearchSchema.parse({ page: 'abc' }).page).toBe(1);
    expect(pageSearchSchema.parse({ page: 0 }).page).toBe(1);
  });
});
