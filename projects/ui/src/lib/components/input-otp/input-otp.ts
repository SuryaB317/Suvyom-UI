
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  QueryList,
  ViewChildren,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type SuvyomOtpType = 'number' | 'alphanumeric';
export type SuvyomOtpSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'suvyom-input-otp',
  standalone: true,
  templateUrl: './input-otp.html',
  styleUrl: './input-otp.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: SuvyomInputOtp,
      multi: true,
    },
  ],
  host: {
    '[class.suvyom-input-otp--disabled]': 'isDisabled()',
    '[class.suvyom-input-otp--invalid]': 'invalid()',
    '[class.suvyom-input-otp--sm]': 'size() === "sm"',
    '[class.suvyom-input-otp--lg]': 'size() === "lg"',
  },
})
export class SuvyomInputOtp implements ControlValueAccessor {
  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  readonly length = input(6);
  readonly type = input<SuvyomOtpType>('number');
  readonly size = input<SvyomOtpSize>('md');
  readonly mask = input(false);
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly inputId = input('suvyom-otp');
  readonly ariaLabel = input('One-time password');
  readonly autoFocus = input(false);
  readonly separatorAfter = input(0);

  readonly valueChange = output<string>();
  readonly completed = output<string>();

  readonly value = signal('');
  readonly isDisabled = signal(false);

  readonly slots = computed(() =>
    Array.from({ length: Math.max(1, Math.min(12, this.length())) })
  );

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    this.value.set(this.sanitize(value ?? '').slice(0, this.slots().length));
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled.set(disabled);
  }

  private sanitize(value: string): string {
    const pattern = this.type() === 'number' ? /[^0-9]/g : /[^a-zA-Z0-9]/g;
    return value.replace(pattern, '');
  }

  digitAt(index: number): string {
    return this.value().charAt(index);
  }

  onInput(event: Event, index: number): void {
    const inputElement = event.target as HTMLInputElement;
    const entered = this.sanitize(inputElement.value);

    if (!entered) {
      this.updateValue(this.value().slice(0, index) + this.value().slice(index + 1));
      inputElement.value = '';
      return;
    }

    const characters = this.value().split('');
    const incoming = entered.split('');

    incoming.forEach((character, offset) => {
      const targetIndex = index + offset;
      if (targetIndex < this.slots().length) {
        characters[targetIndex] = character;
      }
    });

    this.updateValue(characters.join('').slice(0, this.slots().length));

    const nextIndex = Math.min(index + incoming.length, this.slots().length - 1);
    this.focus(nextIndex);
  }

  onKeydown(event: KeyboardEvent, index: number): void {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.focus(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.focus(index + 1);
    } else if (event.key === 'Backspace' && !this.digitAt(index) && index > 0) {
      this.focus(index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.focus(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      this.focus(this.slots().length - 1);
    }
  }

  onPaste(event: ClipboardEvent, index: number): void {
    event.preventDefault();

    const pasted = this.sanitize(event.clipboardData?.getData('text') ?? '');
    if (!pasted) return;

    const characters = this.value().split('');
    pasted.split('').forEach((character, offset) => {
      const targetIndex = index + offset;
      if (targetIndex < this.slots().length) {
        characters[targetIndex] = character;
      }
    });

    this.updateValue(characters.join('').slice(0, this.slots().length));
    this.focus(Math.min(index + pasted.length, this.slots().length - 1));
  }

  focus(index: number): void {
    const inputs = this.otpInputs?.toArray();
    if (!inputs?.length) return;

    const safeIndex = Math.max(0, Math.min(index, inputs.length - 1));
    inputs[safeIndex]?.nativeElement.focus();
    inputs[safeIndex]?.nativeElement.select();
  }

  onBlur(): void {
    this.onTouched();
  }

  private updateValue(value: string): void {
    const next = value.slice(0, this.slots().length);
    this.value.set(next);
    this.onChange(next);
    this.valueChange.emit(next);

    if (next.length === this.slots().length) {
      this.completed.emit(next);
    }
  }
}

type SvyomOtpSize = SuvyomOtpSize;
