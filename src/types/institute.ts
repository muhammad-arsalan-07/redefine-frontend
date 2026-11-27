/**
 * Institute portal types — CR-03 Phase 7/9.
 *
 * The institute profile shape mirrors the Phase 6 backend response from
 * `GET /institute/auth/me`. Program shapes mirror the Phase 8 institute
 * program API. No token is ever part of these types.
 */

import type { PaginationMeta } from '@/types/api';

export type InstituteAccountStatus = 'pending' | 'contacted' | 'approved' | 'rejected';

export interface InstituteUser {
  id: string;
  companyName: string;
  email: string;
  status: InstituteAccountStatus;
  mustChangePassword: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface InstituteLoginResponse {
  institute: InstituteUser;
}

export type InstituteSessionResponse = InstituteLoginResponse;

export interface InstituteChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface InstituteChangePasswordResponse {
  changed: true;
}

export interface InstituteLogoutResponse {
  loggedOut: true;
}

/** Institute-owned program status from the Phase 8 API. */
export type InstituteProgramStatus = 'pending' | 'approved' | 'rejected';

/** Backend-managed category/location reference returned by program endpoints. */
export interface ProgramReference {
  id: string;
  name: string;
}

/** Institute form options loaded from GET /institute/program-options. */
export interface InstituteProgramOptions {
  categories: ProgramReference[];
  locations: ProgramReference[];
}

/**
 * A program owned by the signed-in institute. Review/publication fields are
 * read-only here; the form payload below deliberately has no equivalent keys.
 */
export interface InstituteProgram {
  id: string;
  title: string;
  slug: string;
  category: ProgramReference;
  description: string;
  shortDescription: string;
  startDate: string;
  startTime: string;
  location: ProgramReference;
  totalSeats: number;
  totalDays: number;
  price: number;
  currency: string;
  source: string;
  institute?: string;
  status: InstituteProgramStatus;
  isPublished: boolean;
  reviewNote?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  imageUrl: string | null;
  createdAt?: string;
  updatedAt?: string;
}

/** Body accepted by program create/update endpoints (CR-04 Phase 6). */
export interface InstituteProgramPayload {
  title: string;
  categoryId: string;
  description: string;
  startDate: string;
  startTime: string;
  locationId: string;
  totalSeats: number;
  totalDays: number;
  price: number;
}

export interface InstituteProgramListQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: InstituteProgramStatus;
}

export interface InstituteProgramListResponse {
  data: InstituteProgram[];
  meta: PaginationMeta;
}
