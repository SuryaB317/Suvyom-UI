
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

import { SuvyomMenuItem } from '../menu/menu';
import { SuvyomIcon } from '../icons/icons';

@Component({
  selector: 'suv-menubar',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './menubar.html',
  styleUrl: './menubar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomMenubar {
  readonly items = input<SuvyomMenuItem[]>([]);
  readonly ariaLabel = input('Main menu');

  readonly itemSelect = output<SuvyomMenuItem>();

  selectItem(item: SuvyomMenuItem, event: Event): void {
    if (item.disabled || item.separator || item.items?.length) {
      return;
    }

    item.command?.(event);
    this.itemSelect.emit(item);
  }
}
