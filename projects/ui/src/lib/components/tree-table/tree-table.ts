import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { SuvyomIcon } from '../icons/icons';
import { SuvyomCheckbox } from '../checkbox/checkbox';

export type SuvyomTreeTableSelectionMode = 'single' | 'multiple' | 'none';
export type SuvyomTreeTableSortOrder = 1 | -1;

export interface SuvyomTreeTableColumn {
  field: string;
  header: string;
  sortable?: boolean;
  width?: string;
  minWidth?: string;
  align?: 'left' | 'center' | 'right';
}

export interface SuvyomTreeTableNode {
  key?: string | number;
  data: Record<string, unknown>;
  children?: SuvyomTreeTableNode[];
  expanded?: boolean;
  selectable?: boolean;
  disabled?: boolean;
}

export interface SuvyomTreeTableSortEvent {
  field: string;
  order: SuvyomTreeTableSortOrder;
}

export interface SuvyomTreeTableRowEvent {
  node: SuvyomTreeTableNode;
  index: number;
}

interface SuvyomTreeTableVisibleRow {
  node: SuvyomTreeTableNode;
  level: number;
  index: number;
}

@Component({
  selector: 'suv-tree-table',
  standalone: true,
  imports: [CommonModule, SuvyomIcon, SuvyomCheckbox],
  templateUrl: './tree-table.html',
  styleUrl: './tree-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomTreeTable {
  readonly value = input<SuvyomTreeTableNode[]>([]);
  readonly columns = input<SuvyomTreeTableColumn[]>([]);

  readonly disabled = input(false);
  readonly loading = input(false);
  readonly stripedRows = input(false);
  readonly showGridlines = input(true);
  readonly showRootToggler = input(true);

  readonly selectionMode = input<SuvyomTreeTableSelectionMode>('none');
  readonly selection = model<SuvyomTreeTableNode[]>([]);
  readonly dataKey = input('key');

  readonly expandedKeys = model<Record<string, boolean>>({});

  readonly sortable = input(true);
  readonly sortField = model<string | null>(null);
  readonly sortOrder = model<SuvyomTreeTableSortOrder>(1);

  readonly emptyMessage = input('No records found');
  readonly loadingMessage = input('Loading...');
  readonly ariaLabel = input('Tree table');

  readonly onSort = output<SuvyomTreeTableSortEvent>();
  readonly onNodeExpand = output<SuvyomTreeTableRowEvent>();
  readonly onNodeCollapse = output<SuvyomTreeTableRowEvent>();
  readonly onNodeSelect = output<SuvyomTreeTableRowEvent>();
  readonly onNodeUnselect = output<SuvyomTreeTableRowEvent>();
  readonly onSelectionChange = output<SuvyomTreeTableNode[]>();

  readonly sortedValue = computed(() => {
    const nodes = [...this.value()];
    const field = this.sortField();

    if (!field) {
      return nodes;
    }

    return this.sortNodes(nodes, field, this.sortOrder());
  });

  readonly visibleRows = computed<SuvyomTreeTableVisibleRow[]>(() => {
    const rows: SuvyomTreeTableVisibleRow[] = [];
    let index = 0;

    const visit = (nodes: SuvyomTreeTableNode[], level: number): void => {
      for (const node of nodes) {
        rows.push({ node, level, index });
        index++;

        if (this.isExpanded(node) && node.children?.length) {
          visit(node.children, level + 1);
        }
      }
    };

    visit(this.sortedValue(), 0);
    return rows;
  });

  readonly allVisibleSelected = computed(() => {
    const selectable = this.visibleRows()
      .map(row => row.node)
      .filter(node => this.isSelectable(node));

    return selectable.length > 0 &&
      selectable.every(node => this.isSelected(node));
  });

  readonly someVisibleSelected = computed(() => {
    const selectable = this.visibleRows()
      .map(row => row.node)
      .filter(node => this.isSelectable(node));

    const selectedCount = selectable.filter(node => this.isSelected(node)).length;

    return selectedCount > 0 && selectedCount < selectable.length;
  });

  getNodeKey(node: SuvyomTreeTableNode): string {
    const value = node.data?.[this.dataKey()] ?? node.key;
    return String(value ?? '');
  }

  hasChildren(node: SuvyomTreeTableNode): boolean {
    return !!node.children?.length;
  }

  isExpanded(node: SuvyomTreeTableNode): boolean {
    const key = this.getNodeKey(node);
    const expanded = this.expandedKeys();

    if (Object.prototype.hasOwnProperty.call(expanded, key)) {
      return !!expanded[key];
    }

    return !!node.expanded;
  }

  toggleNode(node: SuvyomTreeTableNode, index: number): void {
    if (this.disabled() || !this.hasChildren(node)) {
      return;
    }

    const key = this.getNodeKey(node);
    const nextExpanded = !this.isExpanded(node);

    this.expandedKeys.update(current => ({
      ...current,
      [key]: nextExpanded
    }));

    const event = { node, index };

    if (nextExpanded) {
      this.onNodeExpand.emit(event);
    } else {
      this.onNodeCollapse.emit(event);
    }
  }

  getCellValue(node: SuvyomTreeTableNode, field: string): unknown {
    return field.split('.').reduce<unknown>((value, key) => {
      if (value === null || value === undefined || typeof value !== 'object') {
        return undefined;
      }

      return (value as Record<string, unknown>)[key];
    }, node.data);
  }

  sortBy(column: SuvyomTreeTableColumn): void {
    if (
      this.disabled() ||
      !this.sortable() ||
      column.sortable === false
    ) {
      return;
    }

    const field = column.field;
    const nextOrder: SuvyomTreeTableSortOrder =
      this.sortField() === field && this.sortOrder() === 1 ? -1 : 1;

    this.sortField.set(field);
    this.sortOrder.set(nextOrder);
    this.onSort.emit({ field, order: nextOrder });
  }

  isSelected(node: SuvyomTreeTableNode): boolean {
    return this.selection().some(item => this.isSameNode(item, node));
  }

  isSelectable(node: SuvyomTreeTableNode): boolean {
    return !this.disabled() && !node.disabled && node.selectable !== false;
  }

  toggleSelection(
    node: SuvyomTreeTableNode,
    index: number,
    checked?: boolean
  ): void {
    if (!this.isSelectable(node) || this.selectionMode() === 'none') {
      return;
    }

    const currentlySelected = this.isSelected(node);
    const shouldSelect = checked ?? !currentlySelected;

    if (currentlySelected === shouldSelect) {
      return;
    }

    let nextSelection: SuvyomTreeTableNode[];

    if (this.selectionMode() === 'single') {
      nextSelection = shouldSelect ? [node] : [];
    } else {
      nextSelection = shouldSelect
        ? [...this.selection(), node]
        : this.selection().filter(item => !this.isSameNode(item, node));
    }

    this.selection.set(nextSelection);
    this.selectionChange(nextSelection);

    const event = { node, index };

    if (shouldSelect) {
      this.onNodeSelect.emit(event);
    } else {
      this.onNodeUnselect.emit(event);
    }
  }

  toggleSelectAll(checked: boolean): void {
    if (this.disabled() || this.selectionMode() !== 'multiple') {
      return;
    }

    const visibleSelectable = this.visibleRows()
      .map(row => row.node)
      .filter(node => this.isSelectable(node));

    const nextSelection = checked
      ? this.mergeSelection(this.selection(), visibleSelectable)
      : this.selection().filter(
          selected => !visibleSelectable.some(node => this.isSameNode(selected, node))
        );

    this.selection.set(nextSelection);
    this.selectionChange(nextSelection);
  }

  private selectionChange(value: SuvyomTreeTableNode[]): void {
    this.onSelectionChange.emit(value);
  }

  private isSameNode(
    first: SuvyomTreeTableNode,
    second: SuvyomTreeTableNode
  ): boolean {
    const firstKey = this.getNodeKey(first);
    const secondKey = this.getNodeKey(second);

    if (firstKey && secondKey) {
      return firstKey === secondKey;
    }

    return first === second;
  }

  private mergeSelection(
    current: SuvyomTreeTableNode[],
    additions: SuvyomTreeTableNode[]
  ): SuvyomTreeTableNode[] {
    const result = [...current];

    for (const node of additions) {
      if (!result.some(item => this.isSameNode(item, node))) {
        result.push(node);
      }
    }

    return result;
  }

  private sortNodes(
    nodes: SuvyomTreeTableNode[],
    field: string,
    order: SuvyomTreeTableSortOrder
  ): SuvyomTreeTableNode[] {
    return [...nodes]
      .sort((a, b) => {
        const first = this.getCellValue(a, field);
        const second = this.getCellValue(b, field);

        if (first === second) return 0;
        if (first === null || first === undefined) return 1 * order;
        if (second === null || second === undefined) return -1 * order;

        if (typeof first === 'number' && typeof second === 'number') {
          return (first - second) * order;
        }

        return String(first).localeCompare(String(second), undefined, {
          numeric: true,
          sensitivity: 'base'
        }) * order;
      })
      .map(node => ({
        ...node,
        children: node.children
          ? this.sortNodes(node.children, field, order)
          : undefined
      }));
  }
}
