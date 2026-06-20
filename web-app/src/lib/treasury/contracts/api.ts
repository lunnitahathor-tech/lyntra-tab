export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string | { code: string; message: string; details?: any };
  meta?: Record<string, any>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
