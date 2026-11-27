import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, computed, forwardRef, input, output, signal
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type SuvyomPasswordSize = 'sm' | 'md' | 'lg';
export type SuvyomPasswordStrength = 'weak' | 'fair' | 'good' | 'strong';

@Component({
  selector: 'suvyom-password',
  standalone: true,
  templateUrl: './password.html',
  styleUrl: './password.scss',
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SuvyomPassword),
    multi: true,
  }],
})
export class SuvyomPassword implements ControlValueAccessor {
  readonly label = input('');
  private static nextId = 0;
  readonly placeholder = input('Enter password');
  readonly size = input<SuvyomPasswordSize>('md');
  readonly inputId = input(`suvyom-password-${++SuvyomPassword.nextId}`);
  readonly name = input('');
  readonly autocomplete = input('new-password');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly helperText = input('');
  readonly errorMessage = input('');
  readonly showToggle = input(true);
  readonly showStrength = input(false);
  readonly showRequirements = input(false);
  readonly minLength = input(8);
  readonly requireUppercase = input(true);
  readonly requireLowercase = input(true);
  readonly requireNumber = input(true);
  readonly requireSpecial = input(false);
  readonly strengthLabel = input('Password strength');
  readonly ariaLabel = input('');

  readonly valueChange = output<string>();
  readonly visibilityChange = output<boolean>();

  readonly value = signal('');
  readonly visible = signal(false);
  readonly isDisabled = signal(false);
  readonly focused = signal(false);

  readonly requirements = computed(() => {
    const value = this.value();
    return [
      { label: `At least ${this.minLength()} characters`, met: value.length >= this.minLength(), enabled: true },
      { label: 'An uppercase letter', met: /[A-Z]/.test(value), enabled: this.requireUppercase() },
      { label: 'A lowercase letter', met: /[a-z]/.test(value), enabled: this.requireLowercase() },
      { label: 'A number', met: /\d/.test(value), enabled: this.requireNumber() },
      { label: 'A special character', met: /[^A-Za-z0-9]/.test(value), enabled: this.requireSpecial() },
    ].filter(item => item.enabled);
  });

  readonly strength = computed<SuvyomPasswordStrength>(() => {
    const passed = this.requirements().filter(item => item.met).length;
    const total = this.requirements().length || 1;
    const ratio = passed / total;
    if (!this.value()) return 'weak';
    if (ratio <= 0.4) return 'weak';
    if (ratio <= 0.6) return 'fair';
    if (ratio < 1) return 'good';
    return 'strong';
  });

  readonly strengthScore = computed(() => {
    const score: Record<SuvyomPasswordStrength, number> = { weak: 1, fair: 2, good: 3, strong: 4 };
    return this.value() ? score[this.strength()] : 0;
  });

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null): void { this.value.set(value ?? ''); }
  registerOnChange(fn: (value: string) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void { this.isDisabled.set(disabled); }

  onInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.value.set(next);
    this.onChange(next);
    this.valueChange.emit(next);
  }

  toggleVisibility(): void {
    if (!this.showToggle() || this.disabled() || this.isDisabled()) return;
    this.visible.update(value => !value);
    this.visibilityChange.emit(this.visible());
  }

  onBlur(): void { this.focused.set(false); this.onTouched(); }
}
