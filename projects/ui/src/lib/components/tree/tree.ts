
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  input,
  model,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import type { TemplateRef } from '@angular/core';

import { SuvyomIcon } from '../icons/icons';
import { SuvyomButton } from '../button/button';
import { SuvyomCheckbox } from '../checkbox/checkbox';

export type SuvyomTreeSelectionMode =
  | 'single'
  | 'multiple'
  | 'checkbox'
  | 'none';

export interface SuvyomTreeNode {
  key?: string | number;
  label: string;
  data?: unknown;
  icon?: string;
  children?: SuvyomTreeNode[];
  expanded?: boolean;
  leaf?: boolean;
  disabled?: boolean;
  selectable?: boolean;
}

@Component({
  selector: 'suv-tree',
  standalone: true,
  imports: [
    CommonModule,
    SuvyomIcon,
    SuvyomButton,
    SuvyomCheckbox,
  ],
  templateUrl: './tree.html',
  styleUrl: './tree.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomTree {
  // Data
  readonly value = input<SuvyomTreeNode[]>([]);

  // State
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly selectionMode = input<SuvyomTreeSelectionMode>('single');

  // Selection and expansion
  readonly selection = model<SuvyomTreeNode[]>([]);
  readonly expandedKeys = model<Record<string, boolean>>({});

  // Filtering
  readonly filterable = input<boolean>(false);
  readonly filterPlaceholder = input<string>('Search...');
  readonly filterValue = model<string>('');

  // Presentation
  readonly ariaLabel = input<string>('Tree');
  readonly emptyMessage = input<string>('No records found');
  readonly loadingMessage = input<string>('Loading...');
  readonly showNodeIcons = input<boolean>(true);

  // Events
  readonly onNodeSelect = output<SuvyomTreeNode>();
  readonly onNodeUnselect = output<SuvyomTreeNode>();
  readonly onNodeExpand = output<SuvyomTreeNode>();
  readonly onNodeCollapse = output<SuvyomTreeNode>();
  readonly onSelectionChange = output<SuvyomTreeNode[]>();
  readonly onFilter = output<string>();

  // Custom node template:
  // <ng-template #nodeTemplate let-node>...</ng-template>
  readonly nodeTemplate =
    contentChild<TemplateRef<{ $implicit: SuvyomTreeNode }>>(
      'nodeTemplate',
    );

  readonly filteredNodes = computed(() => {
    const query = this.filterValue().trim().toLowerCase();

    if (!query) {
      return this.value();
    }

    return this.filterNodes(this.value(), query);
  });

  private filterNodes(
    nodes: SuvyomTreeNode[],
    query: string,
  ): SuvyomTreeNode[] {
    return nodes.reduce<SuvyomTreeNode[]>((result, node) => {
      const matchingChildren = this.filterNodes(
        node.children ?? [],
        query,
      );

      const matches = node.label.toLowerCase().includes(query);

      if (matches || matchingChildren.length > 0) {
        result.push({
          ...node,
          children: matchingChildren,
        });
      }

      return result;
    }, []);
  }

  // Node helpers
  isLeaf(node: SuvyomTreeNode): boolean {
    return node.leaf === true || !node.children?.length;
  }

  getNodeKey(node: SuvyomTreeNode): string {
    return String(node.key ?? node.label);
  }

  trackByNode(index: number, node: SuvyomTreeNode): unknown {
    return node.key ?? node;
  }

  isExpanded(node: SuvyomTreeNode): boolean {
    if (this.filterValue().trim() && !this.isLeaf(node)) {
      return true;
    }

    return (
      this.expandedKeys()[this.getNodeKey(node)] ??
      !!node.expanded
    );
  }

  toggleNode(node: SuvyomTreeNode, event?: MouseEvent): void {
    event?.stopPropagation();

    if (
      this.disabled() ||
      this.disabledNode(node) ||
      this.isLeaf(node)
    ) {
      return;
    }

    const key = this.getNodeKey(node);
    const expanded = this.isExpanded(node);

    this.expandedKeys.update((keys) => ({
      ...keys,
      [key]: !expanded,
    }));

    if (expanded) {
      this.onNodeCollapse.emit(node);
    } else {
      this.onNodeExpand.emit(node);
    }
  }

  disabledNode(node: SuvyomTreeNode): boolean {
    return node.disabled === true;
  }

  // Selection helpers
  private isSameNode(
    first: SuvyomTreeNode,
    second: SuvyomTreeNode,
  ): boolean {
    if (
      first.key !== undefined &&
      second.key !== undefined
    ) {
      return first.key === second.key;
    }

    return first === second;
  }

  isNodeSelected(node: SuvyomTreeNode): boolean {
    if (this.selectionMode() === 'checkbox') {
      const nodes = this.collectSubtree(node)
        .filter((item) => !item.disabled);

      return (
        nodes.length > 0 &&
        nodes.every((item) =>
          this.selection().some((selected) =>
            this.isSameNode(selected, item),
          ),
        )
      );
    }

    return this.selection().some((selected) =>
      this.isSameNode(selected, node),
    );
  }

  isNodeIndeterminate(node: SuvyomTreeNode): boolean {
    if (this.selectionMode() !== 'checkbox') {
      return false;
    }

    const nodes = this.collectSubtree(node)
      .filter((item) => !item.disabled);

    const selectedCount = nodes.filter((item) =>
      this.selection().some((selected) =>
        this.isSameNode(selected, item),
      ),
    ).length;

    return selectedCount > 0 && selectedCount < nodes.length;
  }

  private collectSubtree(
    node: SuvyomTreeNode,
  ): SuvyomTreeNode[] {
    return [
      node,
      ...(node.children ?? []).flatMap((child) =>
        this.collectSubtree(child),
      ),
    ];
  }

  selectNode(node: SuvyomTreeNode): void {
    if (
      this.disabled() ||
      this.disabledNode(node) ||
      node.selectable === false ||
      this.selectionMode() === 'none'
    ) {
      return;
    }

    if (this.selectionMode() === 'checkbox') {
      this.toggleNodeSelection(
        node,
        !this.isNodeSelected(node),
      );
      return;
    }

    const current = this.selection();
    const alreadySelected = current.some((selected) =>
      this.isSameNode(selected, node),
    );

    let next: SuvyomTreeNode[];

    if (this.selectionMode() === 'single') {
      next = alreadySelected ? [] : [node];
    } else {
      next = alreadySelected
        ? current.filter(
            (selected) => !this.isSameNode(selected, node),
          )
        : [...current, node];
    }

    this.updateSelection(next, node, !alreadySelected);
  }

  toggleNodeSelection(
    node: SuvyomTreeNode,
    checked: boolean,
  ): void {
    if (
      this.disabled() ||
      this.disabledNode(node) ||
      node.selectable === false
    ) {
      return;
    }

    if (this.selectionMode() !== 'checkbox') {
      this.selectNode(node);
      return;
    }

    const subtree = this.collectSubtree(node)
      .filter((item) => !item.disabled && item.selectable !== false);

    const next = this.selection().filter(
      (selected) =>
        !subtree.some((item) =>
          this.isSameNode(selected, item),
        ),
    );

    if (checked) {
      next.push(...subtree);
    }

    this.updateSelection(next, node, checked);
  }

  private updateSelection(
    next: SuvyomTreeNode[],
    node: SuvyomTreeNode,
    selected: boolean,
  ): void {
    this.selection.set(next);
    this.onSelectionChange.emit(next);

    if (selected) {
      this.onNodeSelect.emit(node);
    } else {
      this.onNodeUnselect.emit(node);
    }
  }

  // Filter
  setFilter(value: string): void {
    if (this.disabled()) {
      return;
    }

    this.filterValue.set(value);
    this.onFilter.emit(value);
  }

  clearFilter(): void {
    this.setFilter('');
  }
}
