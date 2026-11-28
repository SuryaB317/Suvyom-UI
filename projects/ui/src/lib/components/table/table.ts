
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  signal,
} from '@angular/core';

import { SuvyomPaginator } from '../paginator/paginator';
import { SuvyomIcon } from '../icons/icons';
import { SuvyomButton } from '../button/button';
import { SuvyomCheckbox } from '../checkbox/checkbox';

export type SuvyomTableSelectionMode = 'single' | 'multiple' | 'none';

export type SuvyomTableSortOrder = 1 | -1;

export interface SuvyomTableColumn {
  field: string;
  header: string;
  sortable?: boolean;
  filterable?: boolean;
  hidden?: boolean;
  width?: string;
  minWidth?: string;
  align?: 'left' | 'center' | 'right';
}

export interface SuvyomTableSortEvent {
  field: string;
  order: SuvyomTableSortOrder;
}

export interface SuvyomTablePageEvent {
  first: number;
  rows: number;
  page: number;
  pageCount: number;
}

export interface SuvyomTableRowEvent {
  data: unknown;
  index: number;
}

@Component({
  selector: 'suv-table',
  standalone: true,
  imports: [
    SuvyomPaginator,
    SuvyomIcon,
    SuvyomButton,
    SuvyomCheckbox,
  ],
  templateUrl: './table.html',
  styleUrl: './table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomTable {
  readonly value = input<unknown[]>([]);
  readonly columns = input<SuvyomTableColumn[]>([]);

  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly stripedRows = input<boolean>(false);
  readonly showGridlines = input<boolean>(true);
  readonly responsive = input<boolean>(true);

  readonly emptyMessage = input<string>('No records found');
  readonly loadingMessage = input<string>('Loading...');
  readonly ariaLabel = input<string>('Data table');

  readonly sortable = input<boolean>(true);
  readonly sortField = signal<string | null>(null);
  readonly sortOrder = signal<SuvyomTableSortOrder>(1);

  readonly filterable = input<boolean>(false);
  readonly globalFilterFields = input<string[]>([]);
  readonly globalFilter = signal<string>('');
  readonly columnFilters = signal<Record<string, string>>({});

  readonly paginator = input<boolean>(false);
  readonly first = model<number>(0);
  readonly rows = model<number>(10);
  readonly rowsPerPageOptions = input<number[]>([5, 10, 20, 50]);

  readonly selectionMode = input<SuvyomTableSelectionMode>('none');
  readonly selection = model<unknown[]>([]);
  readonly dataKey = input<string | undefined>(undefined);

  readonly onSort = output<SuvyomTableSortEvent>();
  readonly onFilter = output<void>();
  readonly onPage = output<SuvyomTablePageEvent>();

  readonly onRowSelect = output<SuvyomTableRowEvent>();
  readonly onRowUnselect = output<SuvyomTableRowEvent>();
  readonly onSelectionChange = output<unknown[]>();

  readonly onSelectAll = output<unknown[]>();
  readonly onUnselectAll = output<void>();

  readonly visibleColumns = computed(() =>
    this.columns().filter((column) => !column.hidden),
  );

  readonly filteredValue = computed(() => {
    const data = this.value();
    const globalQuery = this.globalFilter().trim().toLowerCase();
    const filters = this.columnFilters();

    return data.filter((row) => {
      if (globalQuery) {
        const fields = this.globalFilterFields().length
          ? this.globalFilterFields()
          : this.visibleColumns().map((column) => column.field);

        const globalMatch = fields.some((field) =>
          this.getFieldValue(row, field).toLowerCase().includes(globalQuery),
        );

        if (!globalMatch) {
          return false;
        }
      }

      for (const [field, query] of Object.entries(filters)) {
        const normalizedQuery = query.trim().toLowerCase();

        if (!normalizedQuery) {
          continue;
        }

        if (
          !this.getFieldValue(row, field)
            .toLowerCase()
            .includes(normalizedQuery)
        ) {
          return false;
        }
      }

      return true;
    });
  });

  readonly sortedValue = computed(() => {
    const data = [...this.filteredValue()];
    const field = this.sortField();
    const order = this.sortOrder();

    if (!field) {
      return data;
    }

    return data.sort((a, b) => {
      const valueA = this.getRawFieldValue(a, field);
      const valueB = this.getRawFieldValue(b, field);

      return this.compareValues(valueA, valueB) * order;
    });
  });

  readonly totalRecords = computed(() => this.filteredValue().length);

  readonly pageCount = computed(() => {
    const rows = Math.max(1, this.rows());
    return Math.ceil(this.totalRecords() / rows);
  });

  readonly paginatedValue = computed(() => {
    const data = this.sortedValue();

    if (!this.paginator()) {
      return data;
    }

    const start = Math.max(0, this.first());
    const rows = Math.max(1, this.rows());

    return data.slice(start, start + rows);
  });

  readonly allRowsSelected = computed(() => {
    const currentRows = this.paginatedValue();

    return (
      currentRows.length > 0 &&
      currentRows.every((row) => this.isSelected(row))
    );
  });

  readonly someRowsSelected = computed(() => {
    const currentRows = this.paginatedValue();

    return (
      currentRows.some((row) => this.isSelected(row)) &&
      !this.allRowsSelected()
    );
  });

  getRawFieldValue(row: unknown, field: string): unknown {
    if (row === null || row === undefined) {
      return undefined;
    }

    return field.split('.').reduce<unknown>((current, key) => {
      if (current && typeof current === 'object') {
        return (current as Record<string, unknown>)[key];
      }

      return undefined;
    }, row);
  }

  getFieldValue(row: unknown, field: string): string {
    const value = this.getRawFieldValue(row, field);

    if (value === null || value === undefined) {
      return '';
    }

    if (value instanceof Date) {
      return value.toLocaleDateString();
    }

    return String(value);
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

    if (typeof a === 'number' && typeof b === 'number') {
      return a - b;
    }

    if (a instanceof Date && b instanceof Date) {
      return a.getTime() - b.getTime();
    }

    return String(a).localeCompare(String(b), undefined, {
      numeric: true,
      sensitivity: 'base',
    });
  }

  sortBy(field: string): void {
    if (this.disabled() || !this.sortable()) {
      return;
    }

    const column = this.columns().find((item) => item.field === field);

    if (!column || column.sortable === false) {
      return;
    }

    const nextOrder: SuvyomTableSortOrder =
      this.sortField() === field
        ? this.sortOrder() === 1
          ? -1
          : 1
        : 1;

    this.sortField.set(field);
    this.sortOrder.set(nextOrder);
    this.first.set(0);

    this.onSort.emit({
      field,
      order: nextOrder,
    });
  }

  setGlobalFilter(value: string): void {
    if (this.disabled()) {
      return;
    }

    this.globalFilter.set(value);
    this.first.set(0);
    this.onFilter.emit();
  }

  setColumnFilter(field: string, value: string): void {
    if (this.disabled()) {
      return;
    }

    this.columnFilters.update((filters) => ({
      ...filters,
      [field]: value,
    }));

    this.first.set(0);
    this.onFilter.emit();
  }

  clearFilters(): void {
    if (this.disabled()) {
      return;
    }

    this.globalFilter.set('');
    this.columnFilters.set({});
    this.first.set(0);
    this.onFilter.emit();
  }

  changePage(event: SuvyomTablePageEvent): void {
    if (this.disabled()) {
      return;
    }

    this.first.set(event.first);
    this.rows.set(event.rows);
    this.onPage.emit(event);
  }

  isSelected(row: unknown): boolean {
    return this.selection().some((selected) =>
      this.isSameRow(selected, row),
    );
  }

  private isSameRow(a: unknown, b: unknown): boolean {
    const key = this.dataKey();

    if (!key) {
      return a === b;
    }

    const valueA = this.getRawFieldValue(a, key);
    const valueB = this.getRawFieldValue(b, key);

    return valueA === valueB;
  }
toggleRowSelection(
  row: unknown,
  index: number,
  checked?: boolean,
): void {
  if (this.disabled() || this.selectionMode() === 'none') {
    return;
  }

  const currentSelection = this.selection();
  const alreadySelected = this.isSelected(row);

  // Use the checkbox's actual value when supplied.
  const shouldSelect = checked ?? !alreadySelected;

  if (shouldSelect === alreadySelected) {
    return;
  }

  let nextSelection: unknown[];

  if (this.selectionMode() === 'single') {
    nextSelection = shouldSelect ? [row] : [];
  } else {
    nextSelection = shouldSelect
      ? [...currentSelection, row]
      : currentSelection.filter(
          (item) => !this.isSameRow(item, row),
        );
  }

  this.selection.set(nextSelection);
  this.onSelectionChange.emit(nextSelection);

  const event: SuvyomTableRowEvent = { data: row, index };

  if (shouldSelect) {
    this.onRowSelect.emit(event);
  } else {
    this.onRowUnselect.emit(event);
  }
}

  toggleSelectAll(checked: boolean): void {
  if (this.disabled() || this.selectionMode() !== 'multiple') {
    return;
  }

  const currentRows = this.paginatedValue();

  const nextSelection = checked
    ? [
        ...this.selection().filter(
          (selected) =>
            !currentRows.some((row) => this.isSameRow(selected, row)),
        ),
        ...currentRows,
      ]
    : this.selection().filter(
        (selected) =>
          !currentRows.some((row) => this.isSameRow(selected, row)),
      );

  this.selection.set(nextSelection);
  this.onSelectionChange.emit(nextSelection);

  if (checked) {
    this.onSelectAll.emit(currentRows);
  } else {
    this.onUnselectAll.emit();
  }
}

  onGlobalFilterInput(event: Event): void {
    this.setGlobalFilter(
      (event.target as HTMLInputElement).value,
    );
  }

  onColumnFilterInput(event: Event, field: string): void {
    this.setColumnFilter(
      field,
      (event.target as HTMLInputElement).value,
    );
  }

  trackByRow(index: number, row: unknown): unknown {
    const key = this.dataKey();

    return key
      ? this.getRawFieldValue(row, key)
      : (row ?? index);
  }
}
