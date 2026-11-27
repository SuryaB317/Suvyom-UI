
import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';

import {
  SuvyomRadio,
  SuvyomRadioSize,
  SuvyomRadioVariant,
} from './radio';

export interface SuvyomRadioOption {
  label: string;
  value: string | number;
  description?: string;
  disabled?: boolean;
}

export type SuvyomRadioLayout = 'horizontal' | 'vertical';

let radioGroupId = 0;

@Component({
  selector: 'suvyom-radio-group',
  standalone: true,
  imports: [SuvyomRadio],
  templateUrl: './radio-group.html',
  styleUrl: './radio-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SuvyomRadioGroup),
      multi: true,
    },
  ],
  host: {
    '[class.suvyom-radio-group--disabled]': 'isDisabled()',
    '[class.suvyom-radio-group--invalid]': 'invalid()',
  },
})
export class SuvyomRadioGroup implements ControlValueAccessor {
  readonly options = input.required<readonly SuvyomRadioOption[]>();

  readonly label = input('');
  readonly description = input('');
  readonly helperText = input('');
  readonly errorMessage = input('');

  readonly name = input(`suvyom-radio-group-${++radioGroupId}`);
  readonly groupId = input(`suvyom-radio-label-${radioGroupId}`);

  readonly layout = input<SuvyomRadioLayout>('vertical');
  readonly variant = input<SuvyomRadioVariant>('standard');
  readonly size = input<SuvyomRadioSize>('md');

  readonly disabled = input(false);
  readonly required = input(false);
  readonly invalid = input(false);

  readonly value = signal<string | number | null>(null);
  readonly isDisabled = signal(false);

  private onChange: (value: string | number | null) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | number | null): void {
    this.value.set(value ?? null);
  }

  registerOnChange(
    fn: (value: string | number | null) => void,
  ): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled.set(disabled);
  }

  select(value: string | number): void {
    if (this.disabled() || this.isDisabled()) return;

    const option = this.options().find((item) => item.value === value);

    if (!option || option.disabled) return;

    this.value.set(value);
    this.onChange(value);
  }

  markTouched(): void {
    this.onTouched();
  }

  optionId(index: number): string {
    return `${this.groupId()}-option-${index}`;
  }

  optionDisabled(option: SuvyomRadioOption): boolean {
    return this.disabled() || this.isDisabled() || !!option.disabled;
  }
}
