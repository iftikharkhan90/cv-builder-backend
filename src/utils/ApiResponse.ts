/**
 * Uniform success envelope. A single response shape across the API means the
 * frontend's RTK Query `transformResponse` can be trivial and consistent.
 */
export class ApiResponse<T = unknown> {
  public readonly success = true;
  constructor(
    public readonly data: T,
    public readonly message = 'OK',
    public readonly meta?: Record<string, unknown>,
  ) {}
}

export interface PaginatedMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
