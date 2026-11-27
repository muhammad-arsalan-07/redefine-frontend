import { describe, expect, it } from 'vitest';
import {
  activeAdminProgramTab,
  buildAdminProgramListHref,
  parseAdminProgramListState,
  toAdminProgramQuery,
} from './admin-program-list-state';

describe('admin program list state', () => {
  it('parses allowed filters and safe pagination values', () => {
    expect(
      parseAdminProgramListState(
        '?page=2&limit=25&search=retreat&status=pending&source=institute&category=65f1a2b3c4d5e6f7a8b9c0d1',
      ),
    ).toEqual({
      page: 2,
      limit: 25,
      search: 'retreat',
      status: 'pending',
      source: 'institute',
      category: '65f1a2b3c4d5e6f7a8b9c0d1',
    });

    expect(
      parseAdminProgramListState(
        '?page=0&limit=99&status=contacted&source=other&category=%20%20',
      ),
    ).toEqual({
      page: 1,
      limit: 10,
      search: '',
      status: '',
      source: '',
      category: '',
    });
  });

  it('builds an API query without empty filters', () => {
    expect(
      toAdminProgramQuery({
        page: 2,
        limit: 25,
        search: '  ',
        status: 'pending',
        source: '',
        category: '65f1a2b3c4d5e6f7a8b9c0d2',
      }),
    ).toEqual({
      page: 2,
      limit: 25,
      search: undefined,
      status: 'pending',
      source: undefined,
      category: '65f1a2b3c4d5e6f7a8b9c0d2',
    });
  });

  it('resets pagination when a filter changes but not when the page changes', () => {
    expect(
      buildAdminProgramListHref('/admin/programs', '?page=3&status=pending', {
        source: 'institute',
      }),
    ).toBe('/admin/programs?status=pending&source=institute');

    expect(
      buildAdminProgramListHref(
        '/admin/programs',
        '?page=1&status=pending&search=retreat',
        { page: 4 },
      ),
    ).toBe('/admin/programs?page=4&status=pending&search=retreat');

    expect(
      buildAdminProgramListHref('/admin/programs', '?status=pending&search=retreat', {
        status: '',
        search: '',
      }),
    ).toBe('/admin/programs');
  });

  it('derives the active tab from the status and source filters', () => {
    const base = {
      page: 1,
      limit: 10 as const,
      search: '',
      status: '' as const,
      source: '' as const,
      category: '',
    };

    expect(activeAdminProgramTab(base)).toBe('all');
    expect(activeAdminProgramTab({ ...base, status: 'pending' })).toBe('pending');
    expect(activeAdminProgramTab({ ...base, source: 'institute' })).toBe('institute');
    expect(activeAdminProgramTab({ ...base, source: 'admin' })).toBe('admin');
    expect(activeAdminProgramTab({ ...base, status: 'pending', source: 'admin' })).toBe('admin');
  });
});
