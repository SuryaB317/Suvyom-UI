
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import type { ComponentSize } from '../../types/common/component-size';
import type { ComponentVariant } from '../../types/common/component-variant';


export type ButtonVariant = ComponentVariant | 'destructive';

export type ButtonType = 'button' | 'submit' | 'reset';

@Component({
  selector: 'suv-button',
  standalone: true,
  imports: [],
  templateUrl: './button.html',
  styleUrl: './button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.suvyom-button-host--full-width]': 'fullWidth()',
  },
})
export class SuvyomButton {
  readonly variant = input<ButtonVariant>('primary');

  readonly size = input<ComponentSize>('md');

  readonly type = input<ButtonType>('button');

  readonly disabled = input(false);

  readonly loading = input(false);

  readonly fullWidth = input(false);

  readonly color = input();

  /**
   * Accessible name for icon-only buttons.
   * Also allows consumers to override the projected text name.
   */
  readonly ariaLabel = input<string | undefined>(undefined);

  /**
   * Customizable loading announcement for assistive technology.
   */
  readonly loadingText = input('Loading');

  readonly clicked = output<MouseEvent>();

  protected handleClick(event: MouseEvent): void {
    if (this.disabled() || this.loading()) {
      return;
    }

    this.clicked.emit(event);
  }
}
