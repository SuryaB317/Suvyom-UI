

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output
} from '@angular/core';
import { SuvyomSelect, SuvyomSelectOption, SuvyomSelectValue } from '../select/select';

export interface SuvyomPageEvent {
  first: number;
  rows: number;
  page: number;
  pageCount: number;
}

export type SuvyomPageItem = number | 'ellipsis';

@Component({
  selector: 'suv-paginator',
  standalone: true,
  imports: [SuvyomSelect],
  templateUrl: './paginator.html',
  styleUrl: './paginator.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomPaginator {
  // Data
  readonly totalRecords = input<number>(0);

  // Pagination state
  readonly first = model<number>(0);
  readonly rows = model<number>(10);

  // Configuration
  readonly rowsPerPageOptions = input<number[]>([5, 10, 20, 50]);
  readonly pageLinkCount = input<number>(4);
  readonly showPageLinks = input<boolean>(true);
  readonly showFirstLastIcon = input<boolean>(true);
  readonly showRowsPerPage = input<boolean>(true);
  readonly showCurrentPageReport = input<boolean>(true);
  readonly disabled = input<boolean>(false);

  readonly currentPageReportTemplate = input<string>(
    'Showing {first} to {last} of {totalRecords} entries'
  );

  readonly ariaLabel = input<string>('Pagination');

  // Events
  readonly onPageChange = output<SuvyomPageEvent>();

  // Computed state
  readonly pageCount = computed(() => {
    const total = Math.max(0, this.totalRecords());
    const rows = Math.max(1, this.rows());

    return Math.ceil(total / rows);
  });

  readonly currentPage = computed(() => {
    const count = this.pageCount();

    if (count === 0) return 0;

    return Math.min(
      Math.floor(Math.max(0, this.first()) / Math.max(1, this.rows())) + 1,
      count
    );
  });

  readonly last = computed(() => {
    return Math.min(
      this.first() + this.rows(),
      Math.max(0, this.totalRecords())
    );
  });

  readonly firstRecord = computed(() => {
    return this.totalRecords() === 0 ? 0 : this.first() + 1;
  });

  readonly pageItems = computed<SuvyomPageItem[]>(() => {
    const totalPages = this.pageCount();
    const current = this.currentPage();
    const visibleCount = Math.max(1, this.pageLinkCount());

    if (totalPages <= visibleCount + 3) {
      return Array.from(
        { length: totalPages },
        (_, index) => index + 1
      );
    }

    const firstPages = visibleCount;
    const lastPages = 2;

    // Near the beginning:
    // 1 2 3 4 ... 9 10
    if (current <= firstPages) {
      return [
        ...Array.from(
          { length: firstPages },
          (_, index) => index + 1
        ),
        'ellipsis',
        ...Array.from(
          { length: lastPages },
          (_, index) => totalPages - lastPages + index + 1
        )
      ];
    }

    // Near the end:
    // 1 2 ... 7 8 9 10
    if (current > totalPages - firstPages) {
      return [
        1,
        2,
        'ellipsis',
        ...Array.from(
          { length: firstPages },
          (_, index) => totalPages - firstPages + index + 1
        )
      ];
    }

    // In the middle:
    // 1 ... 4 5 6 ... 10
    return [
      1,
      'ellipsis',
      current - 1,
      current,
      current + 1,
      'ellipsis',
      totalPages
    ];
  });

  readonly pageReport = computed(() => {
    return this.currentPageReportTemplate()
      .replace('{first}', String(this.firstRecord()))
      .replace('{last}', String(this.last()))
      .replace('{totalRecords}', String(this.totalRecords()))
      .replace('{currentPage}', String(this.currentPage()))
      .replace('{totalPages}', String(this.pageCount()));
  });

  // Navigation state
  readonly isFirstPage = computed(() => {
    return this.currentPage() <= 1;
  });

  readonly isLastPage = computed(() => {
    return this.currentPage() === 0 ||
      this.currentPage() >= this.pageCount();
  });

  // Navigation methods
  goToPage(page: number): void {
    if (this.disabled()) return;

    const count = this.pageCount();

    if (count === 0) return;

    const targetPage = Math.max(1, Math.min(page, count));

    if (targetPage === this.currentPage()) return;

    this.updatePagination((targetPage - 1) * this.rows());
  }

  goToFirstPage(): void {
    this.goToPage(1);
  }

  goToPreviousPage(): void {
    this.goToPage(this.currentPage() - 1);
  }

  goToNextPage(): void {
    this.goToPage(this.currentPage() + 1);
  }

  goToLastPage(): void {
    this.goToPage(this.pageCount());
  }

 changeRows(value: SuvyomSelectValue): void {
  if (value === null || value === undefined) return;

  const nextRows = Number(value);

  if (!Number.isFinite(nextRows) || nextRows <= 0) return;

  this.rows.set(nextRows);
  this.first.set(0);
  this.emitPageChange();
}

  private updatePagination(first: number): void {
    this.first.set(first);
    this.emitPageChange();
  }

  private emitPageChange(): void {
    this.onPageChange.emit({
      first: this.first(),
      rows: this.rows(),
      page: this.currentPage(),
      pageCount: this.pageCount()
    });
  }

  readonly rowsOptions = computed<SuvyomSelectOption[]>(() =>
  this.rowsPerPageOptions().map(option => ({
    label: String(option),
    value: option
  }))
);
}
