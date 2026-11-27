import { api, type ApiResponse } from './client';
import type {
  AdminCategory,
  AdminListQuery,
  AdminListResponse,
  AdminLocation,
  AdminProgram,
  AdminProgramContentPayload,
  AdminProgramListQuery,
  AdminUser,
  CreateAdminProgramPayload,
  CreateCategoryPayload,
  CreateLocationPayload,
  DeleteCategoryResponse,
  DeleteLocationResponse,
  DeleteProgramResponse,
  InstituteApplicationDetail,
  InstituteApplicationListItem,
  ChangePasswordPayload,
  ChangePasswordResponse,
  ContactMessageDetail,
  ContactMessageListItem,
  DashboardStats,
  LoginCredentials,
  LoginResponse,
  LogoutResponse,
  PublishProgramPayload,
  ReviewProgramPayload,
  TemporaryPasswordResponse,
  TrainerApplicationDetail,
  TrainerApplicationListItem,
  UpdateApplicationPayload,
  UpdateCategoryPayload,
  UpdateInstituteAccountPayload,
  UpdateInstituteApplicationPayload,
  UpdateLocationPayload,
} from '@/types/admin';

/**
 * Admin API methods — blueprint sections 7.5 and 7.6.
 *
 * NOTE: The frontend NEVER reads, generates or stores the JWT.
 * The session token is stored exclusively in a secure, httpOnly cookie
 * (`rd_admin_token`) issued by the backend on login/change-password.
 */

/** POST /auth/login */
export function login(credentials: LoginCredentials): Promise<LoginResponse> {
  return api.post<LoginResponse>('/auth/login', credentials);
}

/** POST /auth/logout */
export function logout(): Promise<LogoutResponse> {
  return api.post<LogoutResponse>('/auth/logout');
}

/** GET /auth/me */
export function me(): Promise<{ admin: AdminUser }> {
  return api.get<{ admin: AdminUser }>('/auth/me');
}

/** GET /admin/dashboard/stats */
export function getStats(): Promise<DashboardStats> {
  return api.get<DashboardStats>('/admin/dashboard/stats');
}

/** POST /auth/change-password */
export function changePassword(payload: ChangePasswordPayload): Promise<ChangePasswordResponse> {
  return api.post<ChangePasswordResponse>('/auth/change-password', payload);
}

function requireListMeta<T>(response: ApiResponse<T[]>): AdminListResponse<T> {
  if (!response.meta) {
    throw new Error('The admin list response did not include pagination metadata.');
  }

  return { data: response.data, meta: response.meta };
}

/** GET /admin/trainer-applications */
export async function listTrainerApplications(
  query: AdminListQuery,
): Promise<AdminListResponse<TrainerApplicationListItem>> {
  return requireListMeta(
    await api.getWithMeta<TrainerApplicationListItem[]>('/admin/trainer-applications', {
      query: { ...query },
    }),
  );
}

/** GET /admin/trainer-applications/:id */
export function getTrainerApplication(id: string): Promise<TrainerApplicationDetail> {
  return api.get<TrainerApplicationDetail>(`/admin/trainer-applications/${encodeURIComponent(id)}`);
}

/** PATCH /admin/trainer-applications/:id */
export function updateTrainerApplication(
  id: string,
  payload: UpdateApplicationPayload,
): Promise<TrainerApplicationDetail> {
  return api.patch<TrainerApplicationDetail>(
    `/admin/trainer-applications/${encodeURIComponent(id)}`,
    payload,
  );
}

/** GET /admin/institute-applications */
export async function listInstituteApplications(
  query: AdminListQuery,
): Promise<AdminListResponse<InstituteApplicationListItem>> {
  return requireListMeta(
    await api.getWithMeta<InstituteApplicationListItem[]>('/admin/institute-applications', {
      query: { ...query },
    }),
  );
}

/** GET /admin/institute-applications/:id */
export function getInstituteApplication(id: string): Promise<InstituteApplicationDetail> {
  return api.get<InstituteApplicationDetail>(
    `/admin/institute-applications/${encodeURIComponent(id)}`,
  );
}

/** PATCH /admin/institute-applications/:id */
export function updateInstituteApplication(
  id: string,
  payload: UpdateInstituteApplicationPayload,
): Promise<InstituteApplicationDetail> {
  return api.patch<InstituteApplicationDetail>(
    `/admin/institute-applications/${encodeURIComponent(id)}`,
    payload,
  );
}

/** PATCH /admin/institute-applications/:id/account */
export function setInstituteAccountActive(
  id: string,
  payload: UpdateInstituteAccountPayload,
): Promise<InstituteApplicationDetail> {
  return api.patch<InstituteApplicationDetail>(
    `/admin/institute-applications/${encodeURIComponent(id)}/account`,
    payload,
  );
}

/** POST /admin/institute-applications/:id/temporary-password */
export function issueInstituteTemporaryPassword(
  id: string,
): Promise<TemporaryPasswordResponse> {
  return api.post<TemporaryPasswordResponse>(
    `/admin/institute-applications/${encodeURIComponent(id)}/temporary-password`,
  );
}

/** GET /admin/contact-messages */
export async function listContactMessages(
  query: AdminListQuery,
): Promise<AdminListResponse<ContactMessageListItem>> {
  return requireListMeta(
    await api.getWithMeta<ContactMessageListItem[]>('/admin/contact-messages', {
      query: { ...query },
    }),
  );
}

/** GET /admin/contact-messages/:id */
export function getContactMessage(id: string): Promise<ContactMessageDetail> {
  return api.get<ContactMessageDetail>(`/admin/contact-messages/${encodeURIComponent(id)}`);
}

/** PATCH /admin/contact-messages/:id */
export function updateContactMessage(
  id: string,
  payload: { status: 'new' | 'handled' },
): Promise<ContactMessageDetail> {
  return api.patch<ContactMessageDetail>(
    `/admin/contact-messages/${encodeURIComponent(id)}`,
    payload,
  );
}

/** GET /admin/programs */
export async function listAdminPrograms(
  query: AdminProgramListQuery,
): Promise<AdminListResponse<AdminProgram>> {
  return requireListMeta(
    await api.getWithMeta<AdminProgram[]>('/admin/programs', { query: { ...query } }),
  );
}

/** GET /admin/programs/:id */
export function getAdminProgram(id: string): Promise<AdminProgram> {
  return api.get<AdminProgram>(`/admin/programs/${encodeURIComponent(id)}`);
}

/** POST /admin/programs */
export function createAdminProgram(payload: CreateAdminProgramPayload): Promise<AdminProgram> {
  return api.post<AdminProgram>('/admin/programs', payload);
}

/** PATCH /admin/programs/:id */
export function updateAdminProgram(
  id: string,
  payload: AdminProgramContentPayload,
): Promise<AdminProgram> {
  return api.patch<AdminProgram>(`/admin/programs/${encodeURIComponent(id)}`, payload);
}

/** PATCH /admin/programs/:id/review */
export function reviewAdminProgram(
  id: string,
  payload: ReviewProgramPayload,
): Promise<AdminProgram> {
  return api.patch<AdminProgram>(`/admin/programs/${encodeURIComponent(id)}/review`, payload);
}

/** PATCH /admin/programs/:id/publish */
export function publishAdminProgram(
  id: string,
  payload: PublishProgramPayload,
): Promise<AdminProgram> {
  return api.patch<AdminProgram>(`/admin/programs/${encodeURIComponent(id)}/publish`, payload);
}

/** DELETE /admin/programs/:id */
export function deleteAdminProgram(id: string): Promise<DeleteProgramResponse> {
  return api.delete<DeleteProgramResponse>(`/admin/programs/${encodeURIComponent(id)}`);
}

/** PUT /admin/programs/:id/image */
export function uploadAdminProgramImage(id: string, file: File): Promise<AdminProgram> {
  const formData = new FormData();
  formData.append('image', file);
  return api.put<AdminProgram>(`/admin/programs/${encodeURIComponent(id)}/image`, formData);
}

/** DELETE /admin/programs/:id/image */
export function removeAdminProgramImage(id: string): Promise<AdminProgram> {
  return api.delete<AdminProgram>(`/admin/programs/${encodeURIComponent(id)}/image`);
}

/** GET /admin/categories */
export function listAdminCategories(): Promise<AdminCategory[]> {
  return api.get<AdminCategory[]>('/admin/categories');
}

/** POST /admin/categories */
export function createAdminCategory(payload: CreateCategoryPayload): Promise<AdminCategory> {
  return api.post<AdminCategory>('/admin/categories', payload);
}

/** PATCH /admin/categories/:id */
export function updateAdminCategory(
  id: string,
  payload: UpdateCategoryPayload,
): Promise<AdminCategory> {
  return api.patch<AdminCategory>(`/admin/categories/${encodeURIComponent(id)}`, payload);
}

/** DELETE /admin/categories/:id */
export function deleteAdminCategory(id: string): Promise<DeleteCategoryResponse> {
  return api.delete<DeleteCategoryResponse>(`/admin/categories/${encodeURIComponent(id)}`);
}

/** GET /admin/locations */
export function listAdminLocations(): Promise<AdminLocation[]> {
  return api.get<AdminLocation[]>('/admin/locations');
}

/** POST /admin/locations */
export function createAdminLocation(payload: CreateLocationPayload): Promise<AdminLocation> {
  return api.post<AdminLocation>('/admin/locations', payload);
}

/** PATCH /admin/locations/:id */
export function updateAdminLocation(
  id: string,
  payload: UpdateLocationPayload,
): Promise<AdminLocation> {
  return api.patch<AdminLocation>(`/admin/locations/${encodeURIComponent(id)}`, payload);
}

/** DELETE /admin/locations/:id */
export function deleteAdminLocation(id: string): Promise<DeleteLocationResponse> {
  return api.delete<DeleteLocationResponse>(`/admin/locations/${encodeURIComponent(id)}`);
}
