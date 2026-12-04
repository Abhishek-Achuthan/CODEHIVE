export interface SuccessResponse<T = unknown> {
  success: true;
  message: string;
  data?: T;
}

export interface CreatedResponse<T = unknown> {
  success: true;
  message: string;
  data: T;
}

export interface PaginatedResponse<T = unknown> {
  success: true;
  message: string;
  data: {
    items: T[];
    totalItems: number;
    totalPages: number;
  };
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    itemsPerPage: number;
  };
}

export interface ErrorResponse {
  success: false;
  message: string;
  errors?: Array<{
    path: string;
    message: string;
  }>;
}

export type ApiResponse<T = unknown> =
  | SuccessResponse<T>
  | CreatedResponse<T>
  | PaginatedResponse<T>
  | ErrorResponse;
