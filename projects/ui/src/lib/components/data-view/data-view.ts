
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  input,
  model,
  output,
} from '@angular/core';
import { JsonPipe, NgTemplateOutlet } from '@angular/common';

import { SuvyomDataViewItem } from './data-view-item.directive';
import { SuvyomDataViewHeader } from './data-view-header.directive';
import { SuvyomDataViewFooter } from './data-view-footer.directive';
import { SuvyomDataViewEmpty } from './data-view-empty.directive';

import type {
  DataViewLayout,
  DataViewPageEvent,
  DataViewPaginatorPosition,
  DataViewSortOption,
  DataViewSortState,
} from './data-view.types';

@Component({
  selector: 'suv-data-view',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    JsonPipe, ],
  templateUrl: './data-view.html',
  styleUrl: './data-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.suvyom-data-view-host]': 'true',
  },
})
export class SuvyomDataView {
  // Data
  readonly value = input<readonly unknown[]>([]);

  // Layout
  readonly layout = model<DataViewLayout>('list');
  readonly showLayoutSwitcher = input(true);
  readonly gridColumns = input<number | 'auto'>('auto');
  readonly minItemWidth = input('16rem');

  // Loading and empty state
  readonly loading = input(false);
  readonly emptyMessage = input('No records found');

  // Pagination
  readonly paginator = input(false);
  readonly lazy = input(false);
  readonly first = model(0);
  readonly rows = model(10);
  readonly totalRecords = input<number | undefined>(undefined);
  readonly rowsPerPageOptions = input<readonly number[]>([
    5, 10, 20, 50,
  ]);
  readonly paginatorPosition =
    input<DataViewPaginatorPosition>('bottom');
  readonly showCurrentPageReport = input(true);

  // Sorting
  readonly sortOptions = input<readonly DataViewSortOption[]>([]);
  readonly sort = model<DataViewSortState | null>(null);

  // Events
  readonly pageChange = output<DataViewPageEvent>();

  // Content templates
  readonly itemTemplate = contentChild(SuvyomDataViewItem);
  readonly headerTemplate = contentChild(SuvyomDataViewHeader);
  readonly footerTemplate = contentChild(SuvyomDataViewFooter);
  readonly emptyTemplate = contentChild(SuvyomDataViewEmpty);

  // Computed values
  readonly total = computed(
    () => this.totalRecords() ?? this.value().length,
  );

  readonly sortedItems = computed(() => {
    const items = [...this.value()];
    const currentSort = this.sort();

    if (!currentSort) {
      return items;
    }

    return items.sort((a, b) => {
      const firstValue = this.getFieldValue(
        a,
        currentSort.field,
      );

      const secondValue = this.getFieldValue(
        b,
        currentSort.field,
      );

      return (
        this.compareValues(firstValue, secondValue) *
        currentSort.order
      );
    });
  });

  readonly displayedItems = computed(() => {
    const items = this.sortedItems();

    if (!this.paginator() || this.lazy()) {
      return items;
    }

    const start = Math.max(0, this.first());
    const end = start + Math.max(1, this.rows());

    return items.slice(start, end);
  });

  readonly pageCount = computed(() => {
    return Math.max(
      1,
      Math.ceil(
        this.total() / Math.max(1, this.rows()),
      ),
    );
  });

  readonly currentPage = computed(() => {
    return Math.floor(
      this.first() / Math.max(1, this.rows()),
    ) + 1;
  });

  readonly currentPageReport = computed(() => {
    const total = this.total();

    if (total === 0) {
      return 'Showing 0 to 0 of 0 entries';
    }

    const start = this.first() + 1;
    const end = Math.min(
      this.first() + this.rows(),
      total,
    );

    return `Showing ${start} to ${end} of ${total} entries`;
  });

  readonly gridTemplateColumns = computed(() => {
    const columns = this.gridColumns();

    if (typeof columns === 'number') {
      return `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`;
    }

    return `repeat(auto-fill, minmax(min(100%, ${this.minItemWidth()}), 1fr))`;
  });

  readonly showPaginatorTop = computed(
    () =>
      this.paginator() &&
      ['top', 'both'].includes(this.paginatorPosition()),
  );

  readonly showPaginatorBottom = computed(
    () =>
      this.paginator() &&
      ['bottom', 'both'].includes(this.paginatorPosition()),
  );

  // Layout
  setLayout(layout: DataViewLayout): void {
    this.layout.set(layout);
  }

  // Sorting
  onSortChange(event: Event): void {
    const field = (event.target as HTMLSelectElement).value;

    if (!field) {
      this.sort.set(null);
      return;
    }

    const option = this.sortOptions().find(
      (item) => item.field === field,
    );

    if (!option) {
      return;
    }

    this.sort.set({
      field: option.field,
      order: option.order ?? 1,
    });

    this.first.set(0);
  }

  // Pagination
  onRowsChange(event: Event): void {
    const rows = Number(
      (event.target as HTMLSelectElement).value,
    );

    if (!Number.isFinite(rows) || rows < 1) {
      return;
    }

    this.rows.set(rows);
    this.first.set(0);
    this.emitPageChange();
  }

  previousPage(): void {
    if (this.first() <= 0) {
      return;
    }

    this.first.set(
      Math.max(0, this.first() - this.rows()),
    );

    this.emitPageChange();
  }

  nextPage(): void {
    if (this.currentPage() >= this.pageCount()) {
      return;
    }

    this.first.set(
      this.first() + this.rows(),
    );

    this.emitPageChange();
  }

  goToPage(page: number): void {
    const nextPage = Math.max(
      1,
      Math.min(page, this.pageCount()),
    );

    this.first.set(
      (nextPage - 1) * this.rows(),
    );

    this.emitPageChange();
  }

  private emitPageChange(): void {
    this.pageChange.emit({
      first: this.first(),
      rows: this.rows(),
      page: this.currentPage() - 1,
      pageCount: this.pageCount(),
    });
  }

  // Item tracking
  trackItem(index: number, item: unknown): unknown {
    if (item !== null && typeof item === 'object') {
      return item;
    }

    return `${index}-${String(item)}`;
  }

  // Sorting helpers
  private getFieldValue(
    item: unknown,
    field: string,
  ): unknown {
    return field.split('.').reduce<unknown>(
      (current, key) => {
        if (
          current === null ||
          typeof current !== 'object'
        ) {
          return undefined;
        }

        return (current as Record<string, unknown>)[key];
      },
      item,
    );
  }

  private compareValues(a: unknown, b: unknown): number {
    if (a === b) {
      return 0;
    }

    if (a === null || a === undefined) {
      return -1;
    }

    if (b === null || b === undefined) {
      return 1;
    }

    if (a instanceof Date && b instanceof Date) {
      return a.getTime() - b.getTime();
    }

    if (typeof a === 'number' && typeof b === 'number') {
      return a - b;
    }

    if (typeof a === 'boolean' && typeof b === 'boolean') {
      return Number(a) - Number(b);
    }

    return String(a).localeCompare(
      String(b),
      undefined,
      { numeric: true, sensitivity: 'base' },
    );
  }
}
