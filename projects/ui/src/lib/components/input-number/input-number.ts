
import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SuvyomIcon } from '../icons/icons';
export type SuvyomInputNumberSize = 'sm' | 'md' | 'lg';
export type SuvyomNumberMode = 'decimal' | 'currency';

@Component({
  selector: 'suvyom-input-number',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './input-number.html',
  styleUrl: './input-number.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SuvyomInputNumber),
    multi: true,
  }],
  host: {
    '[class.suvyom-input-number--disabled]': 'isDisabled()',
    '[class.suvyom-input-number--invalid]': 'invalid()',
  },
})
export class SuvyomInputNumber implements ControlValueAccessor {
  readonly label = input('');
  readonly placeholder = input('Enter a number');
  readonly size = input<SuvyomInputNumberSize>('md');
  readonly mode = input<SuvyomNumberMode>('decimal');
  readonly currency = input('USD');
  readonly locale = input('en-US');
  readonly prefix = input('');
  readonly suffix = input('');
  readonly min = input<number | null>(null);
  readonly max = input<number | null>(null);
  readonly step = input(1);
  readonly minFractionDigits = input(0);
  readonly maxFractionDigits = input(2);
  readonly useGrouping = input(true);
  readonly showButtons = input(true);
  readonly buttonLayout = input<'stacked' | 'horizontal'>('stacked');
  readonly showClear = input(false);
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly inputId = input('suvyom-input-number');
  readonly name = input('');
  readonly helperText = input('');
  readonly errorMessage = input('');
  readonly ariaLabel = input('');

  readonly valueChange = output<number | null>();

  readonly value = signal<number | null>(null);
  readonly isDisabled = signal(false);
  readonly focused = signal(false);
  readonly editing = signal(false);

  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  readonly formattedValue = () => {
    const value = this.value();
    if (value === null || !Number.isFinite(value)) return '';

    if (this.editing()) return String(value);

    const options: Intl.NumberFormatOptions = {
      useGrouping: this.useGrouping(),
      minimumFractionDigits: this.minFractionDigits(),
      maximumFractionDigits: this.maxFractionDigits(),
    };

    if (this.mode() === 'currency') {
      options.style = 'currency';
      options.currency = this.currency();
    }

    return new Intl.NumberFormat(this.locale(), options).format(value);
  };

  writeValue(value: number | null): void {
    this.value.set(value == null || !Number.isFinite(Number(value))
      ? null
      : Number(value));
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled.set(disabled);
  }

  onInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const normalized = raw.replace(/,/g, '').trim();

    if (normalized === '' || normalized === '-') {
      this.value.set(null);
      this.emitValue(null);
      return;
    }

    const parsed = Number(normalized);
    if (!Number.isFinite(parsed)) return;

    this.value.set(this.clamp(parsed));
    this.emitValue(this.value());
  }

  onFocus(): void {
    this.focused.set(true);
    this.editing.set(true);
  }

  onBlur(): void {
    this.focused.set(false);
    this.editing.set(false);
    this.onTouched();
  }

  increment(): void {
    if (this.isDisabled() || this.readonly()) return;
    const current = this.value() ?? 0;
    this.updateValue(current + this.step());
  }

  decrement(): void {
    if (this.isDisabled() || this.readonly()) return;
    const current = this.value() ?? 0;
    this.updateValue(current - this.step());
  }

  clear(): void {
    if (this.isDisabled() || this.readonly()) return;
    this.value.set(null);
    this.emitValue(null);
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.increment();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.decrement();
    }
  }

  private updateValue(value: number): void {
    const next = this.clamp(value);
    this.value.set(Number(next.toFixed(this.maxFractionDigits())));
    this.emitValue(this.value());
  }

  private clamp(value: number): number {
    let result = value;
    if (this.min() !== null) result = Math.max(result, this.min()!);
    if (this.max() !== null) result = Math.min(result, this.max()!);
    return result;
  }

  private emitValue(value: number | null): void {
    this.onChange(value);
    this.valueChange.emit(value);
  }
}

