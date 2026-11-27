
import {
  ChangeDetectionStrategy,
  Component,
  model,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type SuvyomToggleButtonSize = 'sm' | 'md' | 'lg';
export type SuvyomToggleButtonVariant = 'default' | 'outline' | 'ghost';

@Component({
  selector: 'suvyom-toggle-button',
  standalone: true,
  templateUrl: './toggle-button.html',
  styleUrl: './toggle-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: SuvyomToggleButton,
      multi: true,
    },
  ],
  host: {
    '[class.suvyom-toggle-button--disabled]': 'isDisabled()',
  },
})
export class SuvyomToggleButton implements ControlValueAccessor {
  readonly checked = model(false);
  readonly size = model<SuvyomToggleButtonSize>('md');
  readonly variant = model<SvyomToggleButtonVariant>('default');

  readonly disabled = model(false);
  readonly readonly = model(false);

  readonly ariaLabel = model('');
  readonly pressedLabel = model('');
  readonly unpressedLabel = model('');

  readonly changed = output<boolean>();

  readonly isDisabled = signal(false);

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

  onBlur(): void {
    this.onTouched();
  }
}

type SvyomToggleButtonVariant = SuvyomToggleButtonVariant;
