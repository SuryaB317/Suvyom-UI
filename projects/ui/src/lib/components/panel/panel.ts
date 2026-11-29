
import {
  ChangeDetectionStrategy,
  Component,
  input,
  model
} from '@angular/core';

import { SuvyomIcon, type SuvyomIconName } from '../icons/icons';
import { SuvyomButton } from '../button/button';

export type SuvyomPanelPadding = 'none' | 'sm' | 'md' | 'lg';
export type SuvyomPanelRadius = 'none' | 'sm' | 'md' | 'lg';
export type SuvyomPanelTogglePosition = 'start' | 'end';

@Component({
  selector: 'suv-panel',
  standalone: true,
  imports: [SuvyomIcon, SuvyomButton],
  templateUrl: './panel.html',
  styleUrl: './panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomPanel {
  readonly header = input('');
  readonly subtitle = input('');
  readonly icon = input<SuvyomIconName | null>(null);

  readonly toggleable = input(false);
  readonly collapsed = model(false);

  readonly expandIcon = input<SuvyomIconName>('chevron-down');
  readonly collapseIcon = input<SuvyomIconName>('chevron-up');
  readonly togglePosition = input<SuvyomPanelTogglePosition>('end');

  readonly padding = input<SuvyomPanelPadding>('md');
  readonly radius = input<SuvyomPanelRadius>('md');

  readonly bordered = input(true);
  readonly shadow = input(false);
  readonly disabled = input(false);

  readonly ariaLabel = input('');

  toggle(): void {
    if (!this.toggleable() || this.disabled()) {
      return;
    }

    this.collapsed.update(value => !value);
  }
}
