import { describe, expect, it } from 'vitest';
import {
  buildAdminListHref,
  parseAdminListState,
  toAdminListQuery,
} from './admin-list-state';

describe('admin list URL state', () => {
  it('parses supported query values and builds the backend list query', () => {
    const state = parseAdminListState(
      '?page=3&limit=25&search=leadership&status=contacted&registrationType=institute&from=2026-10-01&to=2026-11-01',
      'trainers',
    );

    expect(state).toEqual({
      page: 3,
      limit: 25,
      search: 'leadership',
      status: 'contacted',
      registrationType: 'institute',
      from: '2026-10-01',
      to: '2026-11-01',
    });
    expect(toAdminListQuery(state)).toEqual({
      page: 3,
      limit: 25,
      search: 'leadership',
      status: 'contacted',
      registrationType: 'institute',
      from: '2026-10-01',
      to: '2026-11-01',
      sortBy: 'createdAt',
      order: 'desc',
    });
  });

  it('resets the page when changing filters and preserves filters when paging', () => {
    expect(
      buildAdminListHref(
        '/admin/messages',
        '?page=4&limit=25&search=budget&status=new',
        { status: 'handled' },
        'messages',
      ),
    ).toBe('/admin/messages?limit=25&search=budget&status=handled');

    expect(
      buildAdminListHref(
        '/admin/messages',
        '?page=4&limit=25&search=budget&status=new',
        { page: 5 },
        'messages',
      ),
    ).toBe('/admin/messages?page=5&limit=25&search=budget&status=new');
  });

  it('ignores invalid pages, page sizes, statuses and registration types', () => {
    expect(
      parseAdminListState('?page=0&limit=15&status=pending&registrationType=partner', 'messages'),
    ).toEqual({
      page: 1,
      limit: 10,
      search: '',
      status: '',
      registrationType: '',
      from: '',
      to: '',
    });
  });

  it('only accepts the registration type filter for trainer applications', () => {
    expect(
      parseAdminListState('?registrationType=institute', 'messages').registrationType,
    ).toBe('');
    expect(
      parseAdminListState('?registrationType=institute', 'business').registrationType,
    ).toBe('');
    expect(
      parseAdminListState('?registrationType=institute', 'trainers').registrationType,
    ).toBe('institute');
  });

  it('adds the registration type filter and resets the page when it changes', () => {
    expect(
      buildAdminListHref(
        '/admin/trainers',
        '?page=3&search=leadership&registrationType=individual',
        { registrationType: 'institute' },
        'trainers',
      ),
    ).toBe('/admin/trainers?search=leadership&registrationType=institute');

    expect(
      buildAdminListHref(
        '/admin/trainers',
        '?registrationType=institute',
        { registrationType: '' },
        'trainers',
      ),
    ).toBe('/admin/trainers');
  });
});
