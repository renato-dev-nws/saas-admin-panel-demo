export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  page_size: number
}

export interface DataListResponse<T> {
  data: T[]
}

export interface MessageResponse {
  message: string
}

export interface ErrorResponse {
  error: string | Record<string, string>
}
