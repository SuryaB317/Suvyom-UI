import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  forwardRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SuvyomIcon } from '../icons/icons';

export interface SuvyomAutocompleteOption {
  label: string;
  value: string | number;
  description?: string;
  disabled?: boolean;
}

@Component({
  selector: 'suvyom-autocomplete',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './autocomplete.html',
  styleUrl: './autocomplete.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SuvyomAutocomplete),
      multi: true,
    },
  ],
})
export class SuvyomAutocomplete implements ControlValueAccessor {
  readonly options = input<SuvyomAutocompleteOption[]>([]);
  readonly label = input('');
  readonly placeholder = input('Search...');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly disabled = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly loading = input(false);
  readonly showClear = input(true);
  readonly minLength = input(1);
  readonly maxResults = input(8);
  readonly inputId = input('suvyom-autocomplete');
  readonly name = input('');
  readonly helperText = input('');
  readonly errorMessage = input('');
  readonly emptyMessage = input('No results found');
  readonly ariaLabel = input('');

  readonly valueChange = output<string | number | null>();
  readonly selected = output<SuvyomAutocompleteOption>();

  readonly value = signal<string | number | null>(null);
  readonly query = signal('');
  readonly open = signal(false);
  readonly activeIndex = signal(-1);
  readonly isDisabled = signal(false);
  readonly panelPosition = signal({ top: 0, left: 0, width: 0, maxHeight: 272 });
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly inputElement = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  private onChange: (value: string | number | null) => void = () => {};
  private onTouched: () => void = () => {};

  readonly filteredOptions = () => {
    const query = this.query().trim().toLocaleLowerCase();
    if (query.length < this.minLength()) return [];

    return this.options()
      .filter(
        (option) =>
          option.label.toLocaleLowerCase().includes(query) ||
          option.description?.toLocaleLowerCase().includes(query),
      )
      .slice(0, this.maxResults());
  };

  readonly selectedLabel = () =>
    this.options().find((option) => option.value === this.value())?.label ?? '';

  writeValue(value: string | number | null): void {
    this.value.set(value);
    const option = this.options().find((item) => item.value === value);
    this.query.set(option?.label ?? '');
  }

  registerOnChange(fn: (value: string | number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled.set(disabled);
  }

  onQueryChange(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.query.set(query);
    this.open.set(true);
    this.activeIndex.set(-1);
    setTimeout(() => this.updatePanelPosition());

    if (this.value() !== null) {
      this.value.set(null);
      this.emitValue(null);
    }
  }

  selectOption(option: SuvyomAutocompleteOption): void {
    if (option.disabled || this.isDisabled() || this.disabled()) return;

    this.value.set(option.value);
    this.query.set(option.label);
    this.open.set(false);
    this.activeIndex.set(-1);
    this.emitValue(option.value);
    this.selected.emit(option);
    this.onTouched();
  }

  clear(): void {
    this.value.set(null);
    this.query.set('');
    this.activeIndex.set(-1);
    this.open.set(false);
    this.emitValue(null);
    this.inputElement()?.nativeElement.focus();
  }

  onKeydown(event: KeyboardEvent): void {
    const options = this.filteredOptions();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.open.set(true);
        this.activeIndex.set(Math.min(this.activeIndex() + 1, options.length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.set(Math.max(this.activeIndex() - 1, 0));
        break;
      case 'Enter':
        if (this.open() && this.activeIndex() >= 0) {
          event.preventDefault();
          const option = options[this.activeIndex()];
          if (option) this.selectOption(option);
        }
        break;
      case 'Escape':
        this.open.set(false);
        this.activeIndex.set(-1);
        break;
      case 'Tab':
        this.open.set(false);
        break;
    }
  }

  onBlur(): void {
    this.onTouched();
    setTimeout(() => {
      if (!this.host.nativeElement.contains(document.activeElement)) this.open.set(false);
    }, 120);
  }

  onFocus(): void {
    if (this.query().length >= this.minLength()) {
      this.open.set(true);
      setTimeout(() => this.updatePanelPosition());
    }
  }

  @HostListener('document:pointerdown', ['$event'])
  onDocumentPointerDown(event: PointerEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) this.open.set(false);
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (this.open()) this.updatePanelPosition();
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (this.open()) this.updatePanelPosition();
  }

  private updatePanelPosition(): void {
    const input = this.inputElement()?.nativeElement;
    if (!input || !this.open()) return;
    const rect = input.getBoundingClientRect();
    const gap = 6;
    const below = window.innerHeight - rect.bottom - gap;
    const above = rect.top - gap;
    const placeBelow = below >= Math.min(220, above) || below >= 160;
    const maxHeight = Math.max(120, Math.min(272, placeBelow ? below : above));
    this.panelPosition.set({
      top: placeBelow ? rect.bottom + gap : Math.max(8, rect.top - gap - maxHeight),
      left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
      width: Math.min(rect.width, window.innerWidth - 16),
      maxHeight,
    });
  }

  private emitValue(value: string | number | null): void {
    this.onChange(value);
    this.valueChange.emit(value);
  }
}
