import { ChangeDetectionStrategy,Component,  computed,  ElementRef,  forwardRef,  HostListener,  input,  output,  signal,} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SuvyomFloatLabel } from '../input/input';

export type SuvyomCascadeSelectSize = 'sm' | 'md' | 'lg';
export type SuvyomCascadeSelectVariant = 'outlined' | 'filled';

export interface SuvyomCascadeOption {
  [key: string]: unknown;
}

@Component({
  selector: 'suvyom-cascade-select',
  standalone: true,
  templateUrl: './cascade-select.html',
  styleUrl: './cascade-select.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SuvyomCascadeSelect),
      multi: true,
    },
  ],
  host: {
    '[class.suvyom-cascade-select--disabled]': 'isDisabled()',
    '[class.suvyom-cascade-select--open]': 'isOpen()',
    '[class.suvyom-cascade-select--invalid]': 'invalid()',
    '[class.suvyom-cascade-select--fluid]': 'fluid()',
    '[class.suvyom-cascade-select--filled]': 'variant() === "filled"',
    '[class.suvyom-cascade-select--sm]': 'size() === "sm"',
    '[class.suvyom-cascade-select--lg]': 'size() === "lg"',
  },
})
export class SuvyomCascadeSelect implements ControlValueAccessor {
  readonly options = input<SuvyomCascadeOption[]>([]);

  readonly optionLabel = input('label');
  readonly optionValue = input('value');
  readonly optionChildren = input('children');

  readonly placeholder = input('Select an option');
  readonly label = input('');
  readonly floatLabel = input<SuvyomFloatLabel>('none');

  readonly size = input<SuvyomCascadeSelectSize>('md');
  readonly variant = input<SuvyomCascadeSelectVariant>('outlined');

  readonly fluid = input(false);
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly required = input(false);
  readonly loading = input(false);
  readonly showClear = input(false);

  readonly helperText = input('');
  readonly errorMessage = input('');
  readonly emptyMessage = input('No options available');

  readonly inputId = input('suvyom-cascade-select');
  readonly ariaLabel = input('');
  readonly name = input('');

  readonly valueChange = output<unknown>();
  readonly opened = output<void>();
  readonly closed = output<void>();
  readonly cleared = output<void>();

  readonly isOpen = signal(false);
  readonly value = signal<unknown>(null);
  readonly selectedOption = signal<SuvyomCascadeOption | null>(null);
  readonly focusedIndex = signal(0);

  readonly navigation = signal<SuvyomCascadeOption[][]>([]);
  readonly currentOptions = computed(() => this.navigation().at(-1) ?? this.options());

  readonly currentPath = computed(() =>
    this.navigation()
      .map((level) => {
        const selected = level.find((option) => this.getChildren(option).length > 0);
        return selected ? this.getLabel(selected) : '';
      })
      .filter(Boolean),
  );

  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  readonly formDisabled = signal(false);

  readonly selectedLabel = computed(() => {
    const option = this.selectedOption();
    return option ? this.getLabel(option) : '';
  });

  readonly hasValue = computed(() => this.value() !== null);

  private onChange: (value: unknown) => void = () => {};
  private onTouched: () => void = () => {};

  private getProperty(option: SuvyomCascadeOption, key: string): unknown {
    return option[key];
  }

  getLabel(option: SuvyomCascadeOption): string {
    return String(this.getProperty(option, this.optionLabel()) ?? '');
  }

  getValue(option: SuvyomCascadeOption): unknown {
    return this.getProperty(option, this.optionValue()) ?? option;
  }

  getChildren(option: SuvyomCascadeOption): SuvyomCascadeOption[] {
    const children = this.getProperty(option, this.optionChildren());

    return Array.isArray(children) ? (children as SuvyomCascadeOption[]) : [];
  }

  isGroup(option: SuvyomCascadeOption): boolean {
    return this.getChildren(option).length > 0;
  }

  open(): void {
    if (this.isDisabled() || this.loading() || this.isOpen()) {
      return;
    }

    this.navigation.set([]);
    this.focusedIndex.set(0);
    this.isOpen.set(true);
    this.opened.emit();
  }

  close(): void {
    if (!this.isOpen()) {
      return;
    }

    this.isOpen.set(false);
    this.navigation.set([]);
    this.focusedIndex.set(0);
    this.onTouched();
    this.closed.emit();
  }

  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  selectOption(option: SuvyomCascadeOption): void {
    if (option['disabled'] === true) {
      return;
    }

    const children = this.getChildren(option);

    if (children.length > 0) {
      this.navigation.update((current) => [...current, children]);
      this.focusedIndex.set(0);
      return;
    }

    const selectedValue = this.getValue(option);

    this.value.set(selectedValue);
    this.selectedOption.set(option);

    this.onChange(selectedValue);
    this.valueChange.emit(selectedValue);

    this.close();
  }

  goBack(): void {
    this.navigation.update((current) => current.slice(0, -1));
    this.focusedIndex.set(0);
  }

  clear(event?: Event): void {
    event?.stopPropagation();

    if (this.isDisabled()) {
      return;
    }

    this.value.set(null);
    this.selectedOption.set(null);

    this.onChange(null);
    this.valueChange.emit(null);
    this.cleared.emit();
    this.onTouched();
  }

  setFocusedIndex(index: number): void {
    const options = this.currentOptions();
    if (index >= 0 && index < options.length) {
      this.focusedIndex.set(index);
    }
  }

  handleKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }

    const options = this.currentOptions();

    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();

        if (!this.isOpen()) {
          this.open();
        } else if (options[this.focusedIndex()]) {
          this.selectOption(options[this.focusedIndex()]);
        }
        break;

      case 'ArrowDown':
        event.preventDefault();

        if (!this.isOpen()) {
          this.open();
        } else {
          this.setFocusedIndex(Math.min(this.focusedIndex() + 1, options.length - 1));
        }
        break;

      case 'ArrowUp':
        event.preventDefault();

        if (this.isOpen()) {
          this.setFocusedIndex(Math.max(this.focusedIndex() - 1, 0));
        }
        break;

      case 'ArrowRight':
        event.preventDefault();

        if (this.isOpen() && options[this.focusedIndex()]) {
          this.selectOption(options[this.focusedIndex()]);
        }
        break;

      case 'ArrowLeft':
        event.preventDefault();

        if (this.navigation().length > 0) {
          this.goBack();
        }
        break;

      case 'Escape':
        event.preventDefault();
        this.close();
        break;

      case 'Tab':
        this.close();
        break;
    }
  }

  writeValue(value: unknown): void {
    this.value.set(value);

    if (value === null || value === undefined) {
      this.selectedOption.set(null);
      return;
    }

    this.selectedOption.set(this.findOption(this.options(), value));
  }

  private findOption(options: SuvyomCascadeOption[], value: unknown): SuvyomCascadeOption | null {
    for (const option of options) {
      if (Object.is(this.getValue(option), value)) {
        return option;
      }

      const match = this.findOption(this.getChildren(option), value);

      if (match) {
        return match;
      }
    }

    return null;
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  @HostListener('document:click', ['$event'])
  handleOutsideClick(event: MouseEvent): void {
    if (this.isOpen() && event.target instanceof Node && !this.elementContains(event.target)) {
      this.close();
    }
  }

  private elementContains(target: Node): boolean {
    return this.hostElementContains(target);
  }

  private hostElementContains(target: Node): boolean {
    return this.hostElement.nativeElement.contains(target);
  }

  constructor(private readonly hostElement: ElementRef<HTMLElement>) {}
}
