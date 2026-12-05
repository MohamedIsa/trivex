import type { ErrorResponse } from '../types/errorResponse';
import { corsResponse } from './cors';

export function errorResponse(
  error: string,
  retryable: boolean,
  status: number,
  headers?: Record<string, string>,
): Response {
  const body: ErrorResponse = { error, retryable };
  return corsResponse(JSON.stringify(body), status, headers);
}
