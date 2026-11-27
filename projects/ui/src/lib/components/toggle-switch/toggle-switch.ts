
import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type SuvyomToggleSwitchSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'suvyom-toggle-switch',
  standalone: true,
  templateUrl: './toggle-switch.html',
  styleUrl: './toggle-switch.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: SuvyomToggleSwitch,
      multi: true,
    },
  ],
})
export class SuvyomToggleSwitch implements ControlValueAccessor {
  readonly checked = model(false);
  readonly size = input<SuvyomToggleSwitchSize>('md');

  readonly label = input('');
  readonly description = input('');
  readonly onLabel = input('On');
  readonly offLabel = input('Off');

  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly invalid = input(false);

  readonly inputId = input(`suvyom-toggle-switch-${++toggleSwitchId}`);
  readonly name = input('');
  readonly ariaLabel = input('');

  readonly changed = output<boolean>();
  readonly focusedChange = output<boolean>();

  readonly isDisabled = signal(false);
  readonly focused = signal(false);

  private onChange: (value: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: boolean | null): void {
    this.checked.set(!!value);
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled.set(disabled);
  }

  toggle(): void {
    if (this.disabled() || this.isDisabled() || this.readonly()) return;

    const next = !this.checked();
    this.checked.set(next);
    this.onChange(next);
    this.changed.emit(next);
  }

  onFocus(): void {
    this.focused.set(true);
    this.focusedChange.emit(true);
  }

  onBlur(): void {
    this.focused.set(false);
    this.focusedChange.emit(false);
    this.onTouched();
  }
}

let toggleSwitchId = 0;
