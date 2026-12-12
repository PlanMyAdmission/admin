export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly rid: string;

  constructor(code: string, message: string, status: number, rid: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.rid = rid;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}
