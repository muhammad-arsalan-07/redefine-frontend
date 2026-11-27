import { describe, expect, it } from 'vitest';
import {
  buildInstituteProgramListHref,
  parseInstituteProgramListState,
  toInstituteProgramQuery,
} from './institute-program-list-state';

describe('institute program list state', () => {
  it('parses page, limit, search and status from the URL', () => {
    expect(
      parseInstituteProgramListState('?page=3&limit=25&search=leadership&status=rejected'),
    ).toEqual({
      page: 3,
      limit: 25,
      search: 'leadership',
      status: 'rejected',
    });
  });

  it('falls back to safe defaults for invalid values', () => {
    expect(parseInstituteProgramListState('?page=0&limit=99&status=unknown')).toEqual({
      page: 1,
      limit: 10,
      search: '',
      status: '',
    });
  });

  it('builds an API query without empty filters', () => {
    expect(
      toInstituteProgramQuery({
        page: 2,
        limit: 10,
        search: '  ',
        status: '',
      }),
    ).toEqual({ page: 2, limit: 10, search: undefined, status: undefined });
  });

  it('resets the page when a filter changes', () => {
    expect(
      buildInstituteProgramListHref('/institute/programs', '?page=4&status=approved', {
        search: 'leadership',
      }),
    ).toBe('/institute/programs?status=approved&search=leadership');
  });

  it('keeps an explicitly requested page', () => {
    expect(
      buildInstituteProgramListHref('/institute/programs', '?page=2', { page: 5 }),
    ).toBe('/institute/programs?page=5');
  });
});
