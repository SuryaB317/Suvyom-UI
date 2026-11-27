
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type SuvyomInputTagsSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'suvyom-input-tags',
  standalone: true,
  templateUrl: './input-tags.html',
  styleUrl: './input-tags.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: SuvyomInputTags,
      multi: true,
    },
  ],
  host: {
    '[class.suvyom-input-tags--disabled]': 'isDisabled() || disabled()',
    '[class.suvyom-input-tags--invalid]': 'invalid()',
    '[class.suvyom-input-tags--sm]': 'size() === "sm"',
    '[class.suvyom-input-tags--lg]': 'size() === "lg"',
  },
})
export class SuvyomInputTags implements ControlValueAccessor {
  readonly label = input('');
  readonly placeholder = input('Add a tag...');
  readonly helperText = input('');
  readonly errorMessage = input('');
  readonly size = input<SuvyomInputTagsSize>('md');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly inputId = input('suvyom-tags');
  readonly name = input('');
  readonly ariaLabel = input('Tags');
  readonly maxTags = input<number | null>(null);
  readonly minLength = input(1);
  readonly maxLength = input<number | null>(null);
  readonly allowDuplicates = input(false);
  readonly addOnBlur = input(false);
  readonly separators = input<string[]>([',']);
  readonly trimWhitespace = input(true);

  readonly tagsChange = output<string[]>();
  readonly tagAdded = output<string>();
  readonly tagRemoved = output<string>();

  readonly tags = signal<string[]>([]);
  readonly inputValue = signal('');
  readonly isDisabled = signal(false);

  readonly canAddMore = computed(
    () => this.maxTags() === null || this.tags().length < this.maxTags()!
  );

  readonly messageId = computed(() => `${this.inputId()}-message`);

  private onChange: (value: string[]) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string[] | null): void {
    this.tags.set(Array.isArray(value) ? [...value] : []);
  }

  registerOnChange(fn: (value: string[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled.set(disabled);
  }

  onInput(value: string): void {
    this.inputValue.set(value);

    const separators = this.separators();
    const separator = separators.find((item) => item && value.includes(item));

    if (separator) {
      const parts = value.split(separator);
      const completed = parts.slice(0, -1);
      const remaining = parts.at(-1) ?? '';

      completed.forEach((part) => this.addTag(part));
      this.inputValue.set(remaining);
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.addCurrentTag();
      return;
    }

    if (
      event.key === 'Backspace' &&
      !this.inputValue() &&
      this.tags().length > 0
    ) {
      this.removeTag(this.tags().length - 1);
    }
  }

  onPaste(event: ClipboardEvent): void {
    const pasted = event.clipboardData?.getData('text');
    if (!pasted) return;

    const separators = this.separators();
    const pattern = new RegExp(
      separators.map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
    );

    if (pattern.test(pasted)) {
      event.preventDefault();
      pasted.split(pattern).forEach((part) => this.addTag(part));
      this.inputValue.set('');
    }
  }

  addCurrentTag(): void {
    this.addTag(this.inputValue());
  }

  addTag(rawValue: string): void {
    if (this.disabled() || this.isDisabled() || this.readonly()) return;

    const tag = this.trimWhitespace() ? rawValue.trim() : rawValue;

    if (
      !tag ||
      tag.length < this.minLength() ||
      (this.maxLength() !== null && tag.length > this.maxLength()!) ||
      !this.canAddMore()
    ) {
      return;
    }

    const exists = this.tags().some(
      (item) => item.toLocaleLowerCase() === tag.toLocaleLowerCase()
    );

    if (exists && !this.allowDuplicates()) return;

    const next = [...this.tags(), tag];
    this.tags.set(next);
    this.inputValue.set('');
    this.commit(next);
    this.tagAdded.emit(tag);
  }

  removeTag(index: number): void {
    if (this.disabled() || this.isDisabled() || this.readonly()) return;

    const current = this.tags();
    if (index < 0 || index >= current.length) return;

    const removed = current[index];
    const next = current.filter((_, itemIndex) => itemIndex !== index);

    this.tags.set(next);
    this.commit(next);
    this.tagRemoved.emit(removed);
  }

  onBlur(): void {
    if (this.addOnBlur() && this.inputValue()) {
      this.addCurrentTag();
    }

    this.onTouched();
  }

  private commit(value: string[]): void {
    this.onChange(value);
    this.tagsChange.emit(value);
  }
}
