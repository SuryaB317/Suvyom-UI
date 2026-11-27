import {
  ChangeDetectionStrategy, Component, computed, forwardRef, input, output, signal
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'suvyom-rating',
  standalone: true,
  templateUrl: './rating.html',
  styleUrl: './rating.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SuvyomRating),
    multi: true,
  }],
})
export class SuvyomRating implements ControlValueAccessor {
  private static nextId = 0;
  readonly max = input(5);
  readonly allowHalf = input(false);
  readonly allowClear = input(true);
  readonly readonly = input(false);
  readonly disabled = input(false);
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly label = input('');
  readonly showValue = input(false);
  readonly cancelLabel = input('Clear rating');
  readonly icon = input<'star' | 'heart'>('star');
  readonly inputId = input(`suvyom-rating-${++SuvyomRating.nextId}`);
  readonly ariaLabel = input('Rating');
  readonly valueChange = output<number>();
  readonly hovered = signal(0);
  readonly value = signal(0);
  readonly isDisabled = signal(false);
  readonly items = computed(() => Array.from({ length: Math.max(0, Math.floor(this.max())) }, (_, i) => i + 1));
  readonly displayValue = computed(() => this.hovered() || this.value());

  private onChange: (value: number) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: number | null): void {
    this.value.set(this.normalize(value ?? 0));
  }
  registerOnChange(fn: (value: number) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void { this.isDisabled.set(disabled); }

  setRating(value: number): void {
    if (this.disabled() || this.isDisabled() || this.readonly()) return;
    const next = this.allowClear() && this.value() === value ? 0 : this.normalize(value);
    this.value.set(next);
    this.onChange(next);
    this.valueChange.emit(next);
    this.onTouched();
  }
  onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.isDisabled() || this.readonly()) return;
    let next = this.value();
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = Math.min(this.max(), next + (this.allowHalf() ? 0.5 : 1));
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = Math.max(0, next - (this.allowHalf() ? 0.5 : 1));
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = this.max();
    else return;
    event.preventDefault();
    this.value.set(this.normalize(next));
    this.onChange(this.value());
    this.valueChange.emit(this.value());
  }
  fillFor(item: number): 'full' | 'half' | 'empty' {
    const value = this.displayValue();
    if (value >= item) return 'full';
    if (this.allowHalf() && value >= item - 0.5) return 'half';
    return 'empty';
  }
  private normalize(value: number): number {
    const bounded = Math.min(Math.max(0, value), this.max());
    return this.allowHalf() ? Math.round(bounded * 2) / 2 : Math.round(bounded);
  }
}
