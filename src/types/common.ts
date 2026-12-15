export type IsoTimestamp = string;

export type SortDirection = 'asc' | 'desc';

export interface RouteDefinition {
  readonly key: string;
  readonly label: string;
  readonly path: string;
}

export interface PaginatedResult<T> {
  readonly items: readonly T[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
  readonly hasMore: boolean;
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface AsyncState<TData, TError = string> {
  readonly status: AsyncStatus;
  readonly data: TData | null;
  readonly error: TError | null;
}

export interface ApiResult<TData> {
  readonly ok: boolean;
  readonly data: TData | null;
  readonly error: string | null;
}
