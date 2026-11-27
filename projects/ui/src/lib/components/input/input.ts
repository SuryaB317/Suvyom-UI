import { ChangeDetectionStrategy, Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type SuvyomInputType = 'text' | 'email' | 'password' | 'number' | 'search';

export type SuvyomInputSize = 'sm' | 'md' | 'lg';

export type SuvyomFloatLabel = 'none' | 'over' | 'in' | 'on';

let nextInputId = 0;

@Component({
  selector: 'suvyom-input',
  standalone: true,
  templateUrl: './input.html',
  styleUrl: './input.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SuvyomInput),
      multi: true,
    },
  ],
  host: {
    '[class.suvyom-input--sm]': 'size() === "sm"',
    '[class.suvyom-input--md]': 'size() === "md"',
    '[class.suvyom-input--lg]': 'size() === "lg"',
    '[class.suvyom-input--disabled]': 'disabled()',
    '[class.suvyom-input--invalid]': 'invalid() || !!errorMessage()',
  },
})
export class SuvyomInput implements ControlValueAccessor {
  readonly type = input<SuvyomInputType>('text');
  readonly size = input<SuvyomInputSize>('md');

  readonly label = input<string>('');
  readonly floatLabel = input<SuvyomFloatLabel>('none');
  readonly placeholder = input<string>('');

  readonly helperText = input<string>('');
  readonly errorMessage = input<string>('');

  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly invalid = input(false);

  readonly autocomplete = input<string>('off');
  readonly name = input<string>('');

  readonly inputId = input<string>('');

  readonly value = signal<string | number>('');
  readonly focused = signal(false);

  readonly generatedId = `suvyom-input-${nextInputId++}`;

  protected readonly effectiveId = () => this.inputId() || this.generatedId;

  protected readonly hasValue = () => {
    const currentValue = this.value();
    return currentValue !== '' && currentValue !== null;
  };

  protected readonly isFloating = () => this.focused() || this.hasValue();

  protected readonly describedBy = () => {
    const ids: string[] = [];

    if (this.errorMessage()) {
      ids.push(`${this.effectiveId()}-error`);
    } else if (this.helperText()) {
      ids.push(`${this.effectiveId()}-helper`);
    }

    return ids.length ? ids.join(' ') : null;
  };

  private onChange: (value: string | number) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | number | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string | number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    // The disabled state is controlled through the component input.
    // Forms can still disable the native input through this internal state.
    this.formDisabled.set(isDisabled);
  }

  readonly formDisabled = signal(false);

  protected readonly isDisabled = () => this.disabled() || this.formDisabled();

  protected handleInput(event: Event): void {
    const element = event.target as HTMLInputElement;
    const nextValue =
      this.type() === 'number' && element.value !== '' ? element.valueAsNumber : element.value;

    this.value.set(nextValue);
    this.onChange(nextValue);
  }

  protected handleFocus(): void {
    this.focused.set(true);
  }

  protected handleBlur(): void {
    this.focused.set(false);
    this.onTouched();
  }
}
