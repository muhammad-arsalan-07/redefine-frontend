import { api, type ApiResponse } from './client';
import type {
  InstituteChangePasswordPayload,
  InstituteChangePasswordResponse,
  InstituteLoginResponse,
  InstituteLogoutResponse,
  InstituteProgram,
  InstituteProgramListQuery,
  InstituteProgramListResponse,
  InstituteProgramOptions,
  InstituteProgramPayload,
  InstituteSessionResponse,
  LoginCredentials,
} from '@/types/institute';

/**
 * Institute portal API methods — CR-03 Phase 6/7.
 *
 * The frontend NEVER reads, generates or stores the JWT. The session cookie
 * (`rd_institute_token`) is issued and cleared by the backend; every request
 * below relies on `api`'s `credentials: 'include'` behaviour.
 */

/** Messages mirrored from the backend institute auth constants. */
export const INSTITUTE_LOGIN_ERRORS = {
  generic: 'Invalid email or password',
  locked: 'Account temporarily locked. Try again later.',
  pending: 'Your application is pending approval',
  notApproved: 'Your application was not approved',
  suspended: 'Your account is suspended',
} as const;

/** POST /institute/auth/login */
export function login(credentials: LoginCredentials): Promise<InstituteLoginResponse> {
  return api.post<InstituteLoginResponse>('/institute/auth/login', credentials);
}

/** POST /institute/auth/logout */
export function logout(): Promise<InstituteLogoutResponse> {
  return api.post<InstituteLogoutResponse>('/institute/auth/logout');
}

/** GET /institute/auth/me */
export function me(): Promise<InstituteSessionResponse> {
  return api.get<InstituteSessionResponse>('/institute/auth/me');
}

/** POST /institute/auth/change-password */
export function changePassword(
  payload: InstituteChangePasswordPayload,
): Promise<InstituteChangePasswordResponse> {
  return api.post<InstituteChangePasswordResponse>('/institute/auth/change-password', payload);
}

function requireListMeta(
  response: ApiResponse<InstituteProgram[]>,
): InstituteProgramListResponse {
  if (!response.meta) {
    throw new Error('The institute program list response did not include pagination metadata.');
  }

  return { data: response.data, meta: response.meta };
}

/** GET /institute/programs — the backend always scopes results to the token owner. */
export async function listInstitutePrograms(
  query: InstituteProgramListQuery,
): Promise<InstituteProgramListResponse> {
  return requireListMeta(
    await api.getWithMeta<InstituteProgram[]>('/institute/programs', { query: { ...query } }),
  );
}

/** GET /institute/programs/:id */
export function getInstituteProgram(id: string): Promise<InstituteProgram> {
  return api.get<InstituteProgram>(`/institute/programs/${encodeURIComponent(id)}`);
}

/** POST /institute/programs */
export function createInstituteProgram(payload: InstituteProgramPayload): Promise<InstituteProgram> {
  return api.post<InstituteProgram>('/institute/programs', payload);
}

/** PATCH /institute/programs/:id */
export function updateInstituteProgram(
  id: string,
  payload: InstituteProgramPayload,
): Promise<InstituteProgram> {
  return api.patch<InstituteProgram>(`/institute/programs/${encodeURIComponent(id)}`, payload);
}

/** DELETE /institute/programs/:id */
export function deleteInstituteProgram(id: string): Promise<{ id: string; deleted: true }> {
  return api.delete<{ id: string; deleted: true }>(
    `/institute/programs/${encodeURIComponent(id)}`,
  );
}

/** PUT /institute/programs/:id/image */
export function uploadInstituteProgramImage(id: string, file: File): Promise<InstituteProgram> {
  const formData = new FormData();
  formData.append('image', file);
  return api.put<InstituteProgram>(`/institute/programs/${encodeURIComponent(id)}/image`, formData);
}

/** DELETE /institute/programs/:id/image */
export function removeInstituteProgramImage(id: string): Promise<InstituteProgram> {
  return api.delete<InstituteProgram>(`/institute/programs/${encodeURIComponent(id)}/image`);
}

/** GET /institute/program-options */
export function getInstituteProgramOptions(): Promise<InstituteProgramOptions> {
  return api.get<InstituteProgramOptions>('/institute/program-options');
}
