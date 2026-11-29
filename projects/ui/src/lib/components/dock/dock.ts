
import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
  output,
} from '@angular/core';

import { SuvyomIcon, SuvyomIconName } from '../icons/icons';

export interface SuvyomDockItem {
  id: string;
  label: string;
  icon: SuvyomIconName;
  disabled?: boolean;
  command?: () => void;
}

export type SuvyomDockPosition = 'top' | 'bottom' | 'left' | 'right';
export type SuvyomDockOrientation = 'horizontal' | 'vertical';

@Component({
  selector: 'suv-dock',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './dock.html',
  styleUrl: './dock.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomDock {
  readonly items = input<SuvyomDockItem[]>([]);
  readonly position = input<SuvyomDockPosition>('bottom');
  readonly orientation = input<SuvyomDockOrientation>('horizontal');
  readonly showLabels = input(false);

  readonly activeId = model<string | null>(null);
  readonly itemSelect = output<SuvyomDockItem>();

  selectItem(item: SuvyomDockItem): void {
    if (item.disabled) return;

    this.activeId.set(item.id);
    item.command?.();
    this.itemSelect.emit(item);
  }
}
