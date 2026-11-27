/** Pagination metadata returned alongside list endpoints. */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Successful response envelope from blueprint section 7.1. */
export interface SuccessEnvelope<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

/** Field-level validation detail returned by the API on 422 responses. */
export interface ValidationErrorDetail {
  field: string;
  messages: string[];
}

/** Error response envelope from blueprint section 7.1. */
export interface ErrorEnvelope {
  success: false;
  statusCode: number;
  error: string;
  message: string;
  details?: ValidationErrorDetail[];
  path: string;
  timestamp: string;
}
