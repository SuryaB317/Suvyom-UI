import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, computed, forwardRef, input, output, signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type SuvyomColorFormat = 'hex' | 'rgb' | 'hsl';
export type SuvyomColorSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'suvyom-color-picker',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './color-picker.html',
  styleUrl: './color-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SuvyomColorPicker),
    multi: true,
  }],
})
export class SuvyomColorPicker implements ControlValueAccessor {
  readonly label = input('');
  readonly inputId = input(`suvyom-color-${++colorPickerId}`);
  readonly name = input('');
  readonly size = input<SuvyomColorSize>('md');
  readonly format = input<SuvyomColorFormat>('hex');
  readonly disabled = input(false);
  readonly required = input(false);
  readonly showTextInput = input(true);
  readonly showAlpha = input(false);
  readonly presets = input<string[]>([]);
  readonly helperText = input('');
  readonly errorMessage = input('');
  readonly ariaLabel = input('Choose a color');

  readonly value = signal('#6366f1');
  readonly isDisabled = signal(false);
  readonly textValue = signal('#6366f1');
  readonly valueChange = output<string>();

  readonly displayValue = computed(() => this.formatColor(this.value(), this.format()));
  readonly swatchStyle = computed(() => this.value());
  readonly effectiveDisabled = computed(() => this.disabled() || this.isDisabled());

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    const normalized = this.normalizeHex(value || '#6366f1');
    this.value.set(normalized);
    this.textValue.set(normalized);
  }
  registerOnChange(fn: (value: string) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void { this.isDisabled.set(disabled); }

  onNativeChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.setColor(value);
  }

  onTextChange(value: string): void {
    this.textValue.set(value);
    const normalized = this.normalizeHex(value);
    if (normalized) this.setColor(normalized);
  }

  selectPreset(color: string): void {
    const normalized = this.normalizeHex(color);
    if (normalized) this.setColor(normalized);
  }

  markTouched(): void { this.onTouched(); }

  private setColor(color: string): void {
    const normalized = this.normalizeHex(color);
    if (!normalized) return;
    this.value.set(normalized);
    this.textValue.set(normalized);
    this.onChange(normalized);
    this.valueChange.emit(normalized);
  }

  private normalizeHex(value: string): string {
    const input = value.trim();
    if (/^#[0-9a-f]{6}$/i.test(input)) return input.toLowerCase();
    if (/^#[0-9a-f]{3}$/i.test(input)) {
      return `#${input.slice(1).split('').map((part) => part + part).join('')}`.toLowerCase();
    }
    return '';
  }

  private formatColor(hex: string, format: SuvyomColorFormat): string {
    if (format === 'hex') return hex;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    if (format === 'rgb') return `rgb(${r}, ${g}, ${b})`;
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break;
        case gn: h = (bn - rn) / d + 2; break;
        default: h = (rn - gn) / d + 4;
      }
      h /= 6;
    }
    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  }
}

let colorPickerId = 0;
