
export type DataViewLayout = 'list' | 'grid';

export type DataViewPaginatorPosition = 'top' | 'bottom' | 'both';

export interface DataViewPageEvent {
  first: number;
  rows: number;
  page: number;
  pageCount: number;
}

export interface DataViewSortOption {
  label: string;
  field: string;
  order?: 1 | -1;
}

export interface DataViewSortState {
  field: string;
  order: 1 | -1;
}

export interface DataViewItemContext<T = any> {
  $implicit: T;
  index: number;
  first: boolean;
  last: boolean;
  even: boolean;
  odd: boolean;
}
