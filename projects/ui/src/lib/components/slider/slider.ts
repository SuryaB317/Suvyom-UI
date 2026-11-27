import {
  ChangeDetectionStrategy, Component, computed, forwardRef, input, output, signal
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type SuvyomSliderValue = number | [number, number];
export type SuvyomSliderOrientation = 'horizontal' | 'vertical';

@Component({
  selector: 'suvyom-slider',
  standalone: true,
  templateUrl: './slider.html',
  styleUrl: './slider.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SuvyomSlider),
    multi: true,
  }],
})
export class SuvyomSlider implements ControlValueAccessor {
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  private static nextId = 0;
  readonly range = input(false);
  readonly orientation = input<SuvyomSliderOrientation>('horizontal');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly showValue = input(true);
  readonly showTooltip = input(false);
  readonly showMarks = input(false);
  readonly marks = input<number[]>([]);
  readonly label = input('');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly inputId = input(`suvyom-slider-${++SuvyomSlider.nextId}`);
  readonly ariaLabel = input('');
  readonly valueChange = output<SuvyomSliderValue>();

  readonly value = signal<SuvyomSliderValue>(0);
  readonly isDisabled = signal(false);
  readonly focusedIndex = signal(-1);
  readonly isRange = computed(() => this.range() || Array.isArray(this.value()));
  readonly values = computed<[number, number]>(() => {
    const current = this.value();
    return Array.isArray(current) ? current : [this.min(), current];
  });
  readonly lowerPercent = computed(() => this.toPercent(this.isRange() ? this.values()[0] : this.numericValue()));
  readonly upperPercent = computed(() => this.toPercent(this.isRange() ? this.values()[1] : this.numericValue()));

  private onChange: (value: SuvyomSliderValue) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: SuvyomSliderValue | null): void {
    if (Array.isArray(value)) this.value.set(this.normalizeRange(value));
    else if (typeof value === 'number' && Number.isFinite(value)) this.value.set(this.clamp(value));
    else this.value.set(this.range() ? [this.min(), this.max()] : this.min());
  }
  registerOnChange(fn: (value: SuvyomSliderValue) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void { this.isDisabled.set(disabled); }

  numericValue(): number { return typeof this.value() === 'number' ? this.value() as number : this.values()[0]; }
  toPercent(value: number): number {
    const span = this.max() - this.min();
    return span <= 0 ? 0 : ((value - this.min()) / span) * 100;
  }
  onSingleInput(event: Event): void {
    this.commit(this.clamp(Number((event.target as HTMLInputElement).value)));
  }
  onRangeInput(index: 0 | 1, event: Event): void {
    const next = Number((event.target as HTMLInputElement).value);
    const current = this.values();
    const updated: [number, number] = index === 0
      ? [Math.min(next, current[1]), current[1]]
      : [current[0], Math.max(next, current[0])];
    this.commit(updated);
  }
  onBlur(): void { this.focusedIndex.set(-1); this.onTouched(); }
  private clamp(value: number): number {
    const bounded = Math.min(this.max(), Math.max(this.min(), value));
    const step = this.step() > 0 ? this.step() : 1;
    const stepped = this.min() + Math.round((bounded - this.min()) / step) * step;
    return Number(Math.min(this.max(), Math.max(this.min(), stepped)).toFixed(8));
  }
  private normalizeRange(value: [number, number]): [number, number] {
    const a = this.clamp(value[0]); const b = this.clamp(value[1]);
    return a <= b ? [a, b] : [b, a];
  }
  private commit(value: SuvyomSliderValue): void {
    this.value.set(value);
    this.onChange(value);
    this.valueChange.emit(value);
  }
}
