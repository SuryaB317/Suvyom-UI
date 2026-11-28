
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  contentChild,
  input,
  model,
  output,
  signal
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

export interface SuvyomOrderListReorderEvent {
  value: unknown[];
  from: number[];
  to: number[];
}

@Component({
  selector: 'suv-order-list',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './order-list.html',
  styleUrl: './order-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomOrderList {

  readonly value = model<unknown[]>([]);

  readonly selection = model<unknown[]>([]);

  readonly header = input<string>('');

  readonly disabled = input<boolean>(false);

  readonly dragDrop = input<boolean>(false);

  readonly draggedIndex = signal<number | null>(null);

  readonly selectionMode = input<'single' | 'multiple'>('single');

  readonly controlsPosition = input<'left' | 'right'>('left');

  readonly ariaLabel = input<string>('Order list');

  readonly onReorder = output<SuvyomOrderListReorderEvent>();

  readonly onSelectionChange = output<unknown[]>();

  readonly itemTemplate = contentChild<
    TemplateRef<{
      $implicit: unknown;
      index: number;
      selected: boolean;
    }>
  >('itemTemplate');

  readonly selectedIndexes = computed(() => {
    const selected = this.selection();
    return this.value()
      .map((item, index) => selected.includes(item) ? index : -1)
      .filter(index => index !== -1);
  });

  readonly canMoveTop = computed(() => {
    const indexes = this.selectedIndexes();
    return !this.disabled()
      && indexes.length > 0
      && indexes[0] !== 0;
  });

 readonly canMovePrevious = computed(() => {
  const indexes = this.selectedIndexes();

  return !this.disabled() &&
    indexes.some(index =>
      index > 0 && !indexes.includes(index - 1)
    );
});

readonly canMoveNext = computed(() => {
  const indexes = this.selectedIndexes();

  return !this.disabled() &&
    indexes.some(index =>
      index < this.value().length - 1 &&
      !indexes.includes(index + 1)
    );
});

  readonly canMoveBottom = computed(() => {
    const indexes = this.selectedIndexes();
    return !this.disabled()
      && indexes.length > 0
      && indexes[indexes.length - 1] !== this.value().length - 1;
  });

  isSelected(item: unknown): boolean {
    return this.selection().includes(item);
  }

selectItem(item: unknown, additive = false): void {
  if (this.disabled()) return;

  let nextSelection: unknown[];

  if (this.selectionMode() === 'single') {
    nextSelection = this.isSelected(item) ? [] : [item];
  } else if (additive) {
    nextSelection = this.isSelected(item)
      ? this.selection().filter(selected => selected !== item)
      : [...this.selection(), item];
  } else {
    nextSelection = this.isSelected(item) ? [] : [item];
  }

  this.selection.set(nextSelection);
  this.onSelectionChange.emit(nextSelection);
}

selectItemWithMouse(item: unknown, event: MouseEvent): void {
  this.selectItem(item, event.ctrlKey || event.metaKey);
}

  moveTop(): void {
    if (!this.canMoveTop()) return;

    const current = [...this.value()];
    const selected = this.getSelectedSet(current);
    const selectedItems = current.filter(item => selected.has(item));
    const remainingItems = current.filter(item => !selected.has(item));

    this.commitReorder(current, [...selectedItems, ...remainingItems]);
  }

  movePrevious(): void {
    if (!this.canMovePrevious()) return;

    const current = [...this.value()];
    const selected = this.getSelectedSet(current);
    const next = [...current];

    for (let i = 1; i < next.length; i++) {
      if (selected.has(next[i]) && !selected.has(next[i - 1])) {
        [next[i - 1], next[i]] = [next[i], next[i - 1]];
      }
    }

    this.commitReorder(current, next);
  }

  moveNext(): void {
    if (!this.canMoveNext()) return;

    const current = [...this.value()];
    const selected = this.getSelectedSet(current);
    const next = [...current];

    for (let i = next.length - 2; i >= 0; i--) {
      if (selected.has(next[i]) && !selected.has(next[i + 1])) {
        [next[i], next[i + 1]] = [next[i + 1], next[i]];
      }
    }

    this.commitReorder(current, next);
  }

  moveBottom(): void {
    if (!this.canMoveBottom()) return;

    const current = [...this.value()];
    const selected = this.getSelectedSet(current);
    const remainingItems = current.filter(item => !selected.has(item));
    const selectedItems = current.filter(item => selected.has(item));

    this.commitReorder(current, [...remainingItems, ...selectedItems]);
  }

  private getSelectedSet(items: unknown[]): Set<unknown> {
    const available = new Set(items);
    return new Set(this.selection().filter(item => available.has(item)));
  }

  private commitReorder(previous: unknown[], next: unknown[]): void {
    const selected = this.getSelectedSet(previous);

    const from = previous
      .map((item, index) => selected.has(item) ? index : -1)
      .filter(index => index !== -1);

    const to = next
      .map((item, index) => selected.has(item) ? index : -1)
      .filter(index => index !== -1);

    this.value.set(next);

    this.onReorder.emit({
      value: next,
      from,
      to
    });
  }

  onDragStart(index: number, event: DragEvent): void {
  if (!this.dragDrop() || this.disabled()) {
    event.preventDefault();
    return;
  }

  this.draggedIndex.set(index);

  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(index));
  }
}

onDragOver(event: DragEvent): void {
  if (!this.dragDrop() || this.disabled()) return;

  event.preventDefault();

  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move';
  }
}

onDrop(targetIndex: number, event: DragEvent): void {
  event.preventDefault();

  if (!this.dragDrop() || this.disabled()) return;

  const fromIndex = this.draggedIndex();

  if (
    fromIndex === null ||
    fromIndex === targetIndex ||
    fromIndex < 0 ||
    fromIndex >= this.value().length
  ) {
    this.draggedIndex.set(null);
    return;
  }

  const next = [...this.value()];
  const [movedItem] = next.splice(fromIndex, 1);

  next.splice(targetIndex, 0, movedItem);

  this.value.set(next);

  this.onReorder.emit({
    value: next,
    from: [fromIndex],
    to: [targetIndex]
  });

  this.draggedIndex.set(null);
}

onDragEnd(): void {
  this.draggedIndex.set(null);
}
}
