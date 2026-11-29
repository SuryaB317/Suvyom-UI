
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';

import { SuvyomIcon, SuvyomIconName } from '../icons/icons';

export interface SuvyomMegaMenuItem {
  id: string;
  label: string;
  url?: string;
  icon?: SuvyomIconName;
  disabled?: boolean;
  command?: () => void;
}

export interface SuvyomMegaMenuColumn {
  id: string;
  title?: string;
  items: SuvyomMegaMenuItem[];
}

export interface SuvyomMegaMenuSection {
  id: string;
  label: string;
  icon?: SuvyomIconName;
  disabled?: boolean;
  columns: SuvyomMegaMenuColumn[];
}

@Component({
  selector: 'suv-mega-menu',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './mega-menu.html',
  styleUrl: './mega-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomMegaMenu {
  readonly sections = input<SuvyomMegaMenuSection[]>([]);
  readonly ariaLabel = input('Main navigation');

  readonly activeSection = signal<string | null>(null);
  readonly itemSelect = output<SuvyomMegaMenuItem>();

  toggleSection(id: string): void {
    this.activeSection.update(current => current === id ? null : id);
  }

  close(): void {
    this.activeSection.set(null);
  }

  selectItem(item: SuvyomMegaMenuItem): void {
    if (item.disabled) return;

    item.command?.();
    this.itemSelect.emit(item);
    this.close();
  }
}
