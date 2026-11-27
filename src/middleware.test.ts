import { describe, expect, it } from 'vitest';
import type { NextRequest } from 'next/server';
import { middleware } from './middleware';

function makeRequest(pathname: string, cookies: string[] = []): NextRequest {
  const url = `http://localhost${pathname}`;

  return {
    url,
    nextUrl: new URL(url),
    cookies: {
      has: (name: string) => cookies.includes(name),
    },
  } as unknown as NextRequest;
}

describe('portal cookie UX redirect', () => {
  it('redirects institute routes to login when the institute cookie is absent', () => {
    const response = middleware(makeRequest('/institute'));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost/institute/login');
  });

  it('allows institute routes when the cookie is present', () => {
    const response = middleware(makeRequest('/institute/account', ['rd_institute_token']));

    expect(response.headers.get('location')).toBeNull();
  });

  it('allows the institute login page without a cookie', () => {
    const response = middleware(makeRequest('/institute/login'));

    expect(response.headers.get('location')).toBeNull();
  });

  it('keeps the existing admin cookie redirect unchanged', () => {
    const response = middleware(makeRequest('/admin'));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost/admin/login');
  });

  it.each([
    '/admin',
    '/admin/dashboard',
    '/admin/business',
    '/admin/business/999999993',
    '/admin/programs',
    '/admin/programs/999999993',
    '/admin/messages',
    '/admin/trainers',
    '/admin/account',
  ])('redirects protected admin route %s without a cookie', (path) => {
    const response = middleware(makeRequest(path));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost/admin/login');
  });

  it.each([
    '/institute',
    '/institute/account',
    '/institute/programs',
    '/institute/programs/new',
    '/institute/programs/999999993',
  ])('redirects protected institute route %s without a cookie', (path) => {
    const response = middleware(makeRequest(path));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'http://localhost/institute/login',
    );
  });

  it('does not accept an admin cookie on institute routes', () => {
    const response = middleware(makeRequest('/institute', ['rd_admin_token']));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'http://localhost/institute/login',
    );
  });

  it('does not accept an institute cookie on admin routes', () => {
    const response = middleware(makeRequest('/admin', ['rd_institute_token']));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost/admin/login');
  });

  it('allows login and public routes without any portal cookie', () => {
    for (const path of [
      '/admin/login',
      '/institute/login',
      '/',
      '/programs',
      '/register/institute',
    ]) {
      expect(middleware(makeRequest(path)).headers.get('location')).toBeNull();
    }
  });
});
