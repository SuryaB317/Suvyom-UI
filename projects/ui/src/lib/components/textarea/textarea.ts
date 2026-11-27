
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SuvyomIcon } from '../icons/icons';


export type SuvyomTextareaSize = 'sm' | 'md' | 'lg';
export type SuvyomTextareaVariant = 'outlined' | 'filled' | 'underlined';
export type SuvyomTextareaFloatLabel = 'none' | 'over' | 'in';
export type SuvyomTextareaResize = 'none' | 'both' | 'horizontal' | 'vertical';

let textareaId = 0;

@Component({
  selector: 'suvyom-textarea',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './textarea.html',
  styleUrl: './textarea.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: SuvyomTextarea,
      multi: true,
    },
  ],
  host: {
    '[class.suvyom-textarea--disabled]': 'isDisabled()',
    '[class.suvyom-textarea--invalid]': 'invalid()',
    '[class.suvyom-textarea--focused]': 'focused()',
    '[class.suvyom-textarea--sm]': 'size() === "sm"',
    '[class.suvyom-textarea--lg]': 'size() === "lg"',
    '[class.suvyom-textarea--filled]': 'variant() === "filled"',
    '[class.suvyom-textarea--underlined]': 'variant() === "underlined"',
  },
})
export class SuvyomTextarea implements ControlValueAccessor, AfterViewInit {
  @ViewChild('textareaElement')
  textareaElement?: ElementRef<HTMLTextAreaElement>;

  readonly label = input('');
  readonly placeholder = input('');
  readonly helperText = input('');
  readonly errorMessage = input('');

  readonly size = input<SuvyomTextareaSize>('md');
  readonly variant = input<SuvyomTextareaVariant>('outlined');
  readonly floatLabel = input<SuvyomTextareaFloatLabel>('none');

  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly invalid = input(false);

  readonly autoResize = input(false);
  readonly rows = input(3);
  readonly minRows = input(3);
  readonly maxRows = input(8);
  readonly resize = input<SuvyomTextareaResize>('vertical');

  readonly maxlength = input<number | null>(null);
  readonly minlength = input<number | null>(null);
  readonly showCount = input(false);
  readonly clearable = input(false);

  readonly name = input('');
  readonly inputId = input(`suvyom-textarea-${++textareaId}`);
  readonly ariaLabel = input('');
  readonly autocomplete = input('off');
  readonly spellcheck = input(true);

  readonly valueChange = output<string>();
  readonly cleared = output<void>();
  readonly focusedChange = output<boolean>();

  readonly value = signal('');
  readonly focused = signal(false);
  readonly isDisabled = signal(false);

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  get characterCount(): number {
    return this.value().length;
  }

  get hasValue(): boolean {
    return this.value().length > 0;
  }

  get describedBy(): string | null {
    return this.errorMessage() && this.invalid()
      ? `${this.inputId()}-error`
      : this.helperText()
        ? `${this.inputId()}-helper`
        : null;
  }

  ngAfterViewInit(): void {
    this.adjustHeight();
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
    queueMicrotask(() => this.adjustHeight());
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

  onInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    const nextValue = target.value;

    this.value.set(nextValue);
    this.onChange(nextValue);
    this.valueChange.emit(nextValue);

    this.adjustHeight();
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

  clearValue(): void {
    if (this.disabled() || this.isDisabled() || this.readonly()) return;

    this.value.set('');
    this.onChange('');
    this.valueChange.emit('');
    this.cleared.emit();

    this.adjustHeight();
    this.textareaElement?.nativeElement.focus();
  }

  adjustHeight(): void {
    const element = this.textareaElement?.nativeElement;

    if (!element || !this.autoResize()) return;

    element.style.height = 'auto';

    const styles = getComputedStyle(element);
    const lineHeight = Number.parseFloat(styles.lineHeight) || 24;
    const padding =
      (Number.parseFloat(styles.paddingTop) || 0) +
      (Number.parseFloat(styles.paddingBottom) || 0);

    const minHeight = lineHeight * this.minRows() + padding;
    const maxHeight = lineHeight * this.maxRows() + padding;

    const nextHeight = Math.max(
      minHeight,
      Math.min(element.scrollHeight, maxHeight),
    );

    element.style.height = `${nextHeight}px`;
    element.style.overflowY =
      element.scrollHeight > maxHeight ? 'auto' : 'hidden';
  }
}
