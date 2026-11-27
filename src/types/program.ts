/** Reference object returned by the public programs API. */
export interface PublicProgramRef {
  id: string;
  name: string;
  slug: string;
}

/**
 * Public program shape returned by `GET /programs` and `GET /programs/:slug`.
 * Internal review, institute and status fields are intentionally absent.
 */
export interface PublicProgram {
  id: string;
  slug: string;
  title: string;
  description: string;
  shortDescription: string;
  category: PublicProgramRef;
  location: PublicProgramRef;
  startDate?: string;
  startTime?: string;
  totalSeats?: number;
  totalDays?: number;
  price?: number;
  currency?: string;
  imageUrl: string | null;
}

/** Backward-compatible alias while public UI migrates off static Program naming. */
export type Program = PublicProgram;

export interface PublicProgramFilterOptions {
  categories: PublicProgramRef[];
  locations: PublicProgramRef[];
}
