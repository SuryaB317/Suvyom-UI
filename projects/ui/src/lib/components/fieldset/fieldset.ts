
import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';

import { SuvyomIcon, type SuvyomIconName } from '../icons/icons';

export type SuvyomFieldsetRadius = 'none' | 'sm' | 'md' | 'lg';

export type SuvyomFieldsetPadding = 'none' | 'sm' | 'md' | 'lg';

@Component({
  selector: 'suv-fieldset',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './fieldset.html',
  styleUrl: './fieldset.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomFieldset {
  readonly legend = input('');

  readonly subtitle = input('');

  readonly icon = input<SuvyomIconName | null>(null);

  readonly toggleable = input(false);

  readonly collapsed = model(false);

  readonly expandIcon = input<SuvyomIconName>('chevron-down');

  readonly collapseIcon = input<SuvyomIconName>('chevron-up');

  readonly disabled = input(false);

  readonly padding = input<SuvyomFieldsetPadding>('md');

  readonly radius = input<SuvyomFieldsetRadius>('md');

  readonly borderColor = input<string | null>(null);

  readonly ariaLabel = input('');

  toggle(): void {
    if (!this.toggleable() || this.disabled()) {
      return;
    }

    this.collapsed.update(value => !value);
  }
}
