
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';
import { SuvyomIcon } from '../icons/icons';

export type SuvyomSelectSize = 'sm' | 'md' | 'lg';
export type SuvyomSelectVariant = 'outlined' | 'filled' | 'underlined';
export type SuvyomSelectValue =
  | string
  | number
  | null
  | Array<string | number>;

export interface SuvyomSelectOption {
  label: string;
  value: string | number;
  description?: string;
  disabled?: boolean;
  group?: string;
}

let selectId = 0;

@Component({
  selector: 'suvyom-select',
  standalone: true,
  templateUrl: './select.html',
  styleUrl: './select.scss',
  imports: [SuvyomIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SuvyomSelect),
      multi: true,
    },
  ],
  host: {
    '[class.suvyom-select--open]': 'isOpen()',
    '[class.suvyom-select--disabled]': 'isDisabled()',
    '[class.suvyom-select--invalid]': 'invalid()',
  },
})
export class SuvyomSelect implements ControlValueAccessor {
  readonly options = input.required<readonly SuvyomSelectOption[]>();

  readonly label = input('');
  readonly placeholder = input('Select an option');
  readonly helperText = input('');
  readonly errorMessage = input('');
  readonly emptyMessage = input('No results found');
  readonly searchPlaceholder = input('Search options...');
  readonly inputId = input(`suvyom-select-${++selectId}`);
  readonly name = input('');

  readonly multiple = input(false);
  readonly searchable = input(false);
  readonly clearable = input(false);
  readonly required = input(false);
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly loading = input(false);
  readonly closeOnSelect = input(true);

  readonly size = input<SuvyomSelectSize>('md');
  readonly variant = input<SuvyomSelectVariant>('outlined');

  readonly value = model<SuvyomSelectValue>(null);
  readonly isOpen = signal(false);
  readonly isDisabled = signal(false);
  readonly searchTerm = signal('');
  readonly activeIndex = signal(0);

  readonly filteredOptions = computed(() => {
    const term = this.searchTerm().trim().toLocaleLowerCase();

    if (!term) return this.options();

    return this.options().filter((option) =>
      `${option.label} ${option.description ?? ''} ${option.group ?? ''}`
        .toLocaleLowerCase()
        .includes(term),
    );
  });

  readonly selectedOptions = computed(() => {
    const current = this.value();

    if (Array.isArray(current)) {
      return this.options().filter((option) =>
        current.includes(option.value),
      );
    }

    return this.options().filter(
      (option) => option.value === current,
    );
  });

  readonly selectedLabel = computed(
    () => this.selectedOptions()[0]?.label ?? '',
  );

  private onChange: (value: SuvyomSelectValue) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  writeValue(value: SuvyomSelectValue): void {
    this.value.set(value ?? null);
  }

  registerOnChange(fn: (value: SuvyomSelectValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled.set(disabled);
    if (disabled) this.close();
  }

  toggle(): void {
    if (this.disabled() || this.isDisabled() || this.loading()) return;

    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  open(): void {
    if (this.disabled() || this.isDisabled() || this.loading()) return;

    this.isOpen.set(true);
    this.activeIndex.set(this.firstEnabledIndex());
  }

  close(): void {
    this.isOpen.set(false);
    this.searchTerm.set('');
    this.activeIndex.set(0);
    this.onTouched();
  }

  select(option: SuvyomSelectOption): void {
    if (
      option.disabled ||
      this.disabled() ||
      this.isDisabled()
    ) {
      return;
    }

    if (this.multiple()) {
      const current = Array.isArray(this.value())
        ? [...this.value() as Array<string | number>]
        : [];

      const index = current.indexOf(option.value);

      if (index >= 0) {
        current.splice(index, 1);
      } else {
        current.push(option.value);
      }

      this.updateValue(current);
      return;
    }

    this.updateValue(option.value);

    if (this.closeOnSelect()) {
      this.close();
    }
  }

  clear(event?: Event): void {
    event?.stopPropagation();

    if (this.disabled() || this.isDisabled()) return;

    this.updateValue(this.multiple() ? [] : null);
  }

  removeSelected(value: string | number, event: Event): void {
    event.stopPropagation();

    if (this.disabled() || this.isDisabled()) return;

    const current = Array.isArray(this.value())
      ? [...this.value() as Array<string | number>]
      : [];

    this.updateValue(current.filter((item) => item !== value));
  }

  isSelected(option: SuvyomSelectOption): boolean {
    const current = this.value();

    return Array.isArray(current)
      ? current.includes(option.value)
      : current === option.value;
  }

  isOptionDisabled(option: SuvyomSelectOption): boolean {
    return !!option.disabled;
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
    this.activeIndex.set(this.firstEnabledIndex());
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (this.isOpen()) {
        event.preventDefault();
        this.close();
      }
      return;
    }

    if (event.key === 'Tab') {
      this.close();
      return;
    }

    if (!this.isOpen()) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        this.open();
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.moveActive(1);
        break;

      case 'ArrowUp':
        event.preventDefault();
        this.moveActive(-1);
        break;

      case 'Home':
        event.preventDefault();
        this.activeIndex.set(this.firstEnabledIndex());
        this.focusActiveOption();
        break;

      case 'End':
        event.preventDefault();
        this.activeIndex.set(this.lastEnabledIndex());
        this.focusActiveOption();
        break;

      case 'Enter':
      case ' ':
        event.preventDefault();
        this.activateCurrentOption();
        break;
    }
  }

  onSearchKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.moveActive(event.key === 'ArrowDown' ? 1 : -1);
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      this.activateCurrentOption();
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    }
  }

  showGroup(option: SuvyomSelectOption, index: number): boolean {
    if (!option.group) return false;

    return index === 0 ||
      this.filteredOptions()[index - 1]?.group !== option.group;
  }

  private updateValue(value: SuvyomSelectValue): void {
    this.value.set(value);
    this.onChange(value);
  }

  private moveActive(direction: number): void {
    const options = this.filteredOptions();

    if (!options.length) return;

    let next = this.activeIndex();

    for (let i = 0; i < options.length; i++) {
      next = (next + direction + options.length) % options.length;

      if (!options[next].disabled) {
        this.activeIndex.set(next);
        this.focusActiveOption();
        return;
      }
    }
  }

  private activateCurrentOption(): void {
    const option = this.filteredOptions()[this.activeIndex()];
    if (option) this.select(option);
  }

  private firstEnabledIndex(): number {
    return this.filteredOptions().findIndex((option) => !option.disabled);
  }

  private lastEnabledIndex(): number {
    const options = this.filteredOptions();

    for (let i = options.length - 1; i >= 0; i--) {
      if (!options[i].disabled) return i;
    }

    return -1;
  }

  private focusActiveOption(): void {
    const index = this.activeIndex();

    if (index < 0) return;

    queueMicrotask(() => {
      const option = this.elementRef.nativeElement.querySelector<HTMLElement>(
        `[data-option-index="${index}"]`,
      );

      option?.focus();
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      if (this.isOpen()) this.close();
    }
  }
}
