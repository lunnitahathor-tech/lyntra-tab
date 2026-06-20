import { NextResponse } from 'next/server';
import { ApiResponse } from '../contracts/api';

export function createSuccessResponse<T>(data: T, meta?: Record<string, any>, status = 200) {
  const payload: ApiResponse<T> = { success: true, data };
  if (meta) payload.meta = meta;
  return NextResponse.json(payload, { status });
}

export function createErrorResponse(message: string, code = 'INTERNAL_ERROR', status = 500, details?: any) {
  const payload: ApiResponse<null> = {
    success: false,
    error: {
      code,
      message,
      details
    }
  };
  return NextResponse.json(payload, { status });
}
