
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  contentChild,
  input,
  model,
  output
} from '@angular/core';

export interface SuvyomOrganizationChartNode {
  key?: string | number;
  label?: string;
  type?: string;
  styleClass?: string;
  style?: Record<string, string>;
  data?: unknown;
  children?: SuvyomOrganizationChartNode[];
  disabled?: boolean;
}

@Component({
  selector: 'suv-organization-chart',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './organization-chart.html',
  styleUrl: './organization-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomOrganizationChart {
  // Data
  readonly value = input<SuvyomOrganizationChartNode[]>([]);

  // Layout
  readonly layout = input<'vertical' | 'horizontal'>('vertical');

  // Selection
  readonly selectionMode = input<'single' | 'multiple' | 'none'>('single');
  readonly selection = model<SuvyomOrganizationChartNode[]>([]);

  // Configuration
  readonly disabled = input<boolean>(false);
  readonly collapsible = input<boolean>(true);
  readonly connector = input<boolean>(true);
  readonly ariaLabel = input<string>('Organization chart');

  // Expansion state
  readonly collapsedKeys = model<string[]>([]);

  // Events
  readonly onSelectionChange = output<SuvyomOrganizationChartNode[]>();
  readonly onNodeSelect = output<SuvyomOrganizationChartNode>();
  readonly onNodeUnselect = output<SuvyomOrganizationChartNode>();

  readonly onNodeExpand = output<SuvyomOrganizationChartNode>();
  readonly onNodeCollapse = output<SuvyomOrganizationChartNode>();

  // Custom node template
  readonly nodeTemplate = contentChild<
    TemplateRef<{
      $implicit: SuvyomOrganizationChartNode;
      index: number;
      selected: boolean;
      expanded: boolean;
    }>
  >('nodeContent');

  getNodeKey(
    node: SuvyomOrganizationChartNode,
    parentPath: string,
    index: number
  ): string {
    return String(node.key ?? `${parentPath}-${index}`);
  }

  isSelected(node: SuvyomOrganizationChartNode): boolean {
    return this.selection().includes(node);
  }

  isExpanded(
    node: SuvyomOrganizationChartNode,
    parentPath: string,
    index: number
  ): boolean {
    const key = this.getNodeKey(node, parentPath, index);
    return !this.collapsedKeys().includes(key);
  }

  hasChildren(node: SuvyomOrganizationChartNode): boolean {
    return !!node.children?.length;
  }

  selectNode(node: SuvyomOrganizationChartNode): void {
    if (
      this.disabled() ||
      node.disabled ||
      this.selectionMode() === 'none'
    ) {
      return;
    }

    const current = this.selection();
    const selected = current.includes(node);

    let next: SuvyomOrganizationChartNode[];

    if (this.selectionMode() === 'single') {
      next = selected ? [] : [node];
    } else {
      next = selected
        ? current.filter(item => item !== node)
        : [...current, node];
    }

    this.selection.set(next);
    this.onSelectionChange.emit(next);

    if (selected) {
      this.onNodeUnselect.emit(node);
    } else {
      this.onNodeSelect.emit(node);
    }
  }

  toggleNode(
    node: SuvyomOrganizationChartNode,
    parentPath: string,
    index: number
  ): void {
    if (
      this.disabled() ||
      node.disabled ||
      !this.collapsible() ||
      !this.hasChildren(node)
    ) {
      return;
    }

    const key = this.getNodeKey(node, parentPath, index);
    const current = this.collapsedKeys();

    if (current.includes(key)) {
      this.collapsedKeys.set(current.filter(item => item !== key));
      this.onNodeExpand.emit(node);
    } else {
      this.collapsedKeys.set([...current, key]);
      this.onNodeCollapse.emit(node);
    }
  }
}
