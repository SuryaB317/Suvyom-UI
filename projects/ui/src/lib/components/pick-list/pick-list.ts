
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  input,
  model,
  output,
  signal,
  TemplateRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { SuvyomIcon } from '../icons/icons';

export type SuvyomPickListPosition = 'source' | 'target';

export interface SuvyomPickListMoveEvent<T = unknown> {
  items: T[];
  from: SuvyomPickListPosition;
  to: SuvyomPickListPosition;
}

export interface SuvyomPickListReorderEvent<T = unknown> {
  items: T[];
  list: SuvyomPickListPosition;
  fromIndex: number;
  toIndex: number;
}

@Component({
  selector: 'suv-pick-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pick-list.html',
  styleUrl: './pick-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomPickList {
  // Data
  readonly source = model<unknown[]>([]);
  readonly target = model<unknown[]>([]);

  // General configuration
  readonly sourceHeader = input<string>('Available');
  readonly targetHeader = input<string>('Selected');
  readonly disabled = input<boolean>(false);
  readonly responsive = input<boolean>(true);
  readonly ariaLabel = input<string>('Pick list');

  // Filtering
  readonly filter = input<boolean>(false);
  readonly filterPlaceholder = input<string>('Search items...');
  readonly filterBy = input<string>('label');

  // Item configuration
  readonly itemTemplate = contentChild<TemplateRef<{
    $implicit: unknown;
    index: number;
    selected: boolean;
    list: SuvyomPickListPosition;
  }>>('itemTemplate');

  // Empty states
  readonly sourceEmptyMessage = input<string>('No available items');
  readonly targetEmptyMessage = input<string>('No selected items');

  // Control visibility
  readonly showMoveControls = input<boolean>(true);
  readonly showReorderControls = input<boolean>(true);

  // Selection
  readonly selectedSource = signal<unknown[]>([]);
  readonly selectedTarget = signal<unknown[]>([]);

  // Search
  readonly sourceFilter = signal('');
  readonly targetFilter = signal('');

  // Events
  readonly onMove = output<SuvyomPickListMoveEvent>();
  readonly onMoveToTarget = output<SuvyomPickListMoveEvent>();
  readonly onMoveToSource = output<SuvyomPickListMoveEvent>();
  readonly onSourceReorder = output<SuvyomPickListReorderEvent>();
  readonly onTargetReorder = output<SuvyomPickListReorderEvent>();

  readonly filteredSource = computed(() =>
    this.filterItems(this.source(), this.sourceFilter())
  );

  readonly filteredTarget = computed(() =>
    this.filterItems(this.target(), this.targetFilter())
  );

  readonly canMoveToTarget = computed(
    () => !this.disabled() && this.selectedSource().length > 0
  );

  readonly canMoveToSource = computed(
    () => !this.disabled() && this.selectedTarget().length > 0
  );

  readonly canMoveAllToTarget = computed(
    () => !this.disabled() && this.source().length > 0
  );

  readonly canMoveAllToSource = computed(
    () => !this.disabled() && this.target().length > 0
  );

  readonly canReorderSource = computed(
    () => !this.disabled() && this.selectedSource().length === 1
  );

  readonly canReorderTarget = computed(
    () => !this.disabled() && this.selectedTarget().length === 1
  );

  private filterItems(items: unknown[], query: string): unknown[] {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return items;
    }

    const property = this.filterBy();

    return items.filter(item =>
      this.getItemLabel(item, property)
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }

  getItemLabel(item: unknown, property = this.filterBy()): string {
    if (item === null || item === undefined) {
      return '';
    }

    if (typeof item !== 'object') {
      return String(item);
    }

    const value = property.split('.').reduce<unknown>(
      (current, key) => {
        if (current && typeof current === 'object') {
          return (current as Record<string, unknown>)[key];
        }
        return undefined;
      },
      item
    );

    return value === null || value === undefined
      ? String(item)
      : String(value);
  }

  isSelected(
    item: unknown,
    list: SuvyomPickListPosition
  ): boolean {
    const selection = list === 'source'
      ? this.selectedSource()
      : this.selectedTarget();

    return selection.includes(item);
  }

  toggleSelection(
    item: unknown,
    list: SuvyomPickListPosition,
    event?: MouseEvent
  ): void {
    if (this.disabled()) {
      return;
    }

    const selectionSignal = list === 'source'
      ? this.selectedSource
      : this.selectedTarget;

    const current = selectionSignal();

    let next: unknown[];

    if (event?.ctrlKey || event?.metaKey) {
      next = current.includes(item)
        ? current.filter(selected => selected !== item)
        : [...current, item];
    } else {
      next = current.includes(item) ? [] : [item];
    }

    selectionSignal.set(next);
  }

  setFilter(value: string, list: SuvyomPickListPosition): void {
    if (list === 'source') {
      this.sourceFilter.set(value);
    } else {
      this.targetFilter.set(value);
    }
  }

  moveSelectedToTarget(): void {
    this.moveItems(
      this.selectedSource(),
      'source',
      'target'
    );
  }

  moveSelectedToSource(): void {
    this.moveItems(
      this.selectedTarget(),
      'target',
      'source'
    );
  }

  moveAllToTarget(): void {
    this.moveItems(this.source(), 'source', 'target');
  }

  moveAllToSource(): void {
    this.moveItems(this.target(), 'target', 'source');
  }

  private moveItems(
    items: unknown[],
    from: SuvyomPickListPosition,
    to: SuvyomPickListPosition
  ): void {
    if (this.disabled() || items.length === 0) {
      return;
    }

    const sourceItems = this.source();
    const targetItems = this.target();

    if (from === 'source') {
      this.source.set(
        sourceItems.filter(item => !items.includes(item))
      );
      this.target.set([...targetItems, ...items]);
      this.selectedSource.set([]);
    } else {
      this.target.set(
        targetItems.filter(item => !items.includes(item))
      );
      this.source.set([...sourceItems, ...items]);
      this.selectedTarget.set([]);
    }

    const event: SuvyomPickListMoveEvent = {
      items: [...items],
      from,
      to
    };

    this.onMove.emit(event);

    if (to === 'target') {
      this.onMoveToTarget.emit(event);
    } else {
      this.onMoveToSource.emit(event);
    }
  }

  moveUp(list: SuvyomPickListPosition): void {
    this.reorder(list, -1);
  }

  moveDown(list: SuvyomPickListPosition): void {
    this.reorder(list, 1);
  }

  moveToTop(list: SuvyomPickListPosition): void {
    this.reorder(list, -Infinity);
  }

  moveToBottom(list: SuvyomPickListPosition): void {
    this.reorder(list, Infinity);
  }

  private reorder(
    list: SuvyomPickListPosition,
    direction: number
  ): void {
    if (this.disabled()) {
      return;
    }

    const selectionSignal = list === 'source'
      ? this.selectedSource
      : this.selectedTarget;

    const itemsSignal = list === 'source'
      ? this.source
      : this.target;

    const selected = selectionSignal();

    if (selected.length !== 1) {
      return;
    }

    const items = [...itemsSignal()];
    const fromIndex = items.findIndex(item => item === selected[0]);

    if (fromIndex < 0) {
      return;
    }

    let toIndex: number;

    if (direction === -Infinity) {
      toIndex = 0;
    } else if (direction === Infinity) {
      toIndex = items.length - 1;
    } else {
      toIndex = Math.max(
        0,
        Math.min(items.length - 1, fromIndex + direction)
      );
    }

    if (fromIndex === toIndex) {
      return;
    }

    const [item] = items.splice(fromIndex, 1);
    items.splice(toIndex, 0, item);

    itemsSignal.set(items);

    const event: SuvyomPickListReorderEvent = {
      items,
      list,
      fromIndex,
      toIndex
    };

    if (list === 'source') {
      this.onSourceReorder.emit(event);
    } else {
      this.onTargetReorder.emit(event);
    }
  }

  trackByIndex(index: number): number {
    return index;
  }
  onFilterInput(event: Event, list: SuvyomPickListPosition): void {
  const value = (event.target as HTMLInputElement).value;
  this.setFilter(value, list);
}
}
