/**
 * Admin domain types — blueprint sections 7.5 and 7.6.
 *
 * Types for admin authentication, session state and dashboard statistics.
 */

import type { InstituteProgram, InstituteProgramPayload } from '@/types/institute';

export type ApplicationStatus = 'pending' | 'contacted' | 'approved' | 'rejected';
export type ContactMessageStatus = 'new' | 'handled';

/** CR-02 discriminator: an application is either an individual or an institute. */
export type RegistrationType = 'individual' | 'institute';
export type OrganizationSize = '1-10' | '11-50' | '51-200' | '201-500' | '500+';

export interface AdminListQuery {
  page: number;
  limit: 10 | 25 | 50;
  search?: string;
  status?: ApplicationStatus | ContactMessageStatus;
  registrationType?: RegistrationType;
  sortBy?: 'createdAt' | 'updatedAt';
  order?: 'asc' | 'desc';
  from?: string;
  to?: string;
}

export interface AdminPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminListResponse<T> {
  data: T[];
  meta: AdminPaginationMeta;
}

export interface AdminActor {
  id: string;
  name: string;
}

export interface TrainerApplicationListItem {
  id: string;
  registrationType: RegistrationType;
  displayName: string;
  fullName?: string;
  organizationName?: string;
  email: string;
  phone: string;
  city?: string;
  organizationSize?: OrganizationSize;
  expertise?: string;
  yearsOfExperience?: number;
  status: ApplicationStatus;
  createdAt: string;
}

export interface TrainerApplicationDetail extends TrainerApplicationListItem {
  professionalTitle?: string;
  keySkills: string[];
  qualifications?: string;
  introduction: string;
  industryFocus?: string;
  registrationNumber?: string;
  profileUrl?: string;
  consentAccepted: boolean;
  adminNotes?: string;
  statusUpdatedAt?: string;
  statusUpdatedBy?: AdminActor;
  updatedAt?: string;
}

export interface InstituteApplicationListItem {
  id: string;
  companyName: string;
  contactPersonName: string;
  email: string;
  industry: string;
  status: ApplicationStatus;
  reviewNote?: string;
  hasPassword: boolean;
  isActive: boolean;
  approvedAt?: string;
  mustChangePassword: boolean;
  createdAt: string;
}

export interface InstituteApplicationDetail extends InstituteApplicationListItem {
  phone: string;
  requirements: string;
  message?: string;
  consentAccepted: boolean;
  adminNotes?: string;
  statusUpdatedAt?: string;
  statusUpdatedBy?: AdminActor;
  updatedAt?: string;
}

export interface ContactMessageListItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  status: ContactMessageStatus;
  createdAt: string;
}

export interface ContactMessageDetail extends ContactMessageListItem {
  phone?: string;
  message: string;
  consentAccepted: boolean;
  handledAt?: string;
  handledBy?: AdminActor;
  updatedAt?: string;
}

/** CR-03 Phase 10/11: server-owned program workflow values. */
export type ProgramStatus = 'pending' | 'approved' | 'rejected';
export type ProgramSource = 'admin' | 'institute';

/**
 * The admin program shape mirrors the Phase 10 `AdminProgramDetail` response.
 * The nine editable content fields are the Phase 8/9 fields; ownership and
 * review fields are read-only in every admin program form.
 */
export interface AdminProgram extends Omit<InstituteProgram, 'institute' | 'status'> {
  institute: string | null;
  instituteCompanyName?: string;
  status: ProgramStatus;
}

export interface AdminProgramListQuery {
  page: number;
  limit: 10 | 25 | 50;
  search?: string;
  status?: ProgramStatus;
  source?: ProgramSource;
  category?: string;
}

export type AdminProgramContentPayload = InstituteProgramPayload;

export interface CreateAdminProgramPayload extends AdminProgramContentPayload {
  isPublished: boolean;
}

export interface ReviewProgramPayload {
  status: 'approved' | 'rejected';
  reviewNote?: string;
}

export interface PublishProgramPayload {
  isPublished: boolean;
}

export interface DeleteProgramResponse {
  id: string;
  deleted: true;
}

export interface ProgramStatusCounts {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface UpdateApplicationPayload {
  status?: ApplicationStatus;
  adminNotes?: string;
}

/** CR-03 Phase 4: status decisions may carry a short plain-text review note. */
export interface UpdateInstituteApplicationPayload extends UpdateApplicationPayload {
  reviewNote?: string;
}

/** CR-03 Phase 4: account suspension is a boolean state change. */
export interface UpdateInstituteAccountPayload {
  isActive: boolean;
}

/** The plaintext exists only in the one-time issuing response. */
export interface TemporaryPasswordResponse {
  temporaryPassword: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  lastLoginAt?: string | Date;
}

export interface ApplicationStatusCounts {
  total: number;
  pending: number;
  contacted: number;
  approved: number;
  rejected: number;
}

export interface ContactMessageStatusCounts {
  total: number;
  new: number;
  handled: number;
}

export interface RecentTrainerApplication {
  id: string;
  fullName: string;
  status: ApplicationStatus | string;
  createdAt?: string;
}

export interface RecentInstituteApplication {
  id: string;
  companyName: string;
  status: ApplicationStatus | string;
  createdAt?: string;
}

export interface RecentContactMessage {
  id: string;
  name: string;
  subject: string;
  status: ContactMessageStatus | string;
  createdAt?: string;
}

export interface DashboardStats {
  trainerApplications: ApplicationStatusCounts;
  instituteApplications: ApplicationStatusCounts;
  contactMessages: ContactMessageStatusCounts;
  programs: ProgramStatusCounts;
  recent: {
    trainerApplications: RecentTrainerApplication[];
    instituteApplications: RecentInstituteApplication[];
    contactMessages: RecentContactMessage[];
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  admin: AdminUser;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  changed: true;
}

export interface LogoutResponse {
  loggedOut: true;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  programCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryPayload {
  name: string;
}

export interface UpdateCategoryPayload {
  name: string;
}

export interface DeleteCategoryResponse {
  id: string;
  deleted: true;
}

export interface AdminLocation {
  id: string;
  name: string;
  slug: string;
  programCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLocationPayload {
  name: string;
}

export interface UpdateLocationPayload {
  name: string;
}

export interface DeleteLocationResponse {
  id: string;
  deleted: true;
}
