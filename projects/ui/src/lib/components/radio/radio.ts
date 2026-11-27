
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

export type SuvyomRadioSize = 'sm' | 'md' | 'lg';
export type SuvyomRadioVariant = 'standard' | 'card';

@Component({
  selector: 'suvyom-radio',
  standalone: true,
  templateUrl: './radio.html',
  styleUrl: './radio.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.suvyom-radio--disabled]': 'disabled()',
    '[class.suvyom-radio--checked]': 'checked()',
    '[class.suvyom-radio--card]': 'variant() === "card"',
  },
})
export class SuvyomRadio {
  readonly id = input.required<string>();
  readonly name = input.required<string>();
  readonly value = input.required<string | number>();

  readonly label = input.required<string>();
  readonly description = input<string>('');

  readonly checked = input(false);
  readonly disabled = input(false);
  readonly required = input(false);

  readonly size = input<SuvyomRadioSize>('md');
  readonly variant = input<SuvyomRadioVariant>('standard');

  readonly selected = output<string | number>();
  readonly blurred = output<void>();

  onChange(): void {
    if (!this.disabled()) {
      this.selected.emit(this.value());
    }
  }

  onBlur(): void {
    this.blurred.emit();
  }
}
