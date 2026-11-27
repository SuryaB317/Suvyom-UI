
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

export interface SuvyomMultiSelectOption {
  label: string;
  value: string | number;
  group?: string;
  description?: string;
  disabled?: boolean;
}

@Component({
  selector: 'suvyom-multi-select',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './multi-select.html',
  styleUrl: './multi-select.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SuvyomMultiSelect),
    multi: true,
  }],
})
export class SuvyomMultiSelect implements ControlValueAccessor {
  readonly options = input<SuvyomMultiSelectOption[]>([]);
  readonly label = input('');
  readonly placeholder = input('Select options');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly disabled = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly loading = input(false);
  readonly filter = input(true);
  readonly showSelectAll = input(true);
  readonly showClear = input(true);
  readonly display = input<'comma' | 'chip'>('chip');
  readonly maxSelectedLabels = input(3);
  readonly selectionLimit = input<number | null>(null);
  readonly inputId = input('suvyom-multi-select');
  readonly name = input('');
  readonly helperText = input('');
  readonly errorMessage = input('');
  readonly emptyMessage = input('No options found');
  readonly ariaLabel = input('');

  readonly valueChange = output<Array<string | number>>();
  readonly selectedChange = output<SuvyomMultiSelectOption[]>();

  readonly value = signal<Array<string | number>>([]);
  readonly query = signal('');
  readonly open = signal(false);
  readonly isDisabled = signal(false);

  readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  readonly triggerElement = viewChild<ElementRef<HTMLElement>>('trigger');
  readonly panelPosition = signal({ top: 0, left: 0, width: 0, maxHeight: 304 });
  private readonly host = inject(ElementRef<HTMLElement>);

  private onChange: (value: Array<string | number>) => void = () => {};
  private onTouched: () => void = () => {};

  readonly filteredOptions = () => {
    const query = this.query().trim().toLocaleLowerCase();
    return this.options().filter(option =>
      !query ||
      option.label.toLocaleLowerCase().includes(query) ||
      option.description?.toLocaleLowerCase().includes(query)
    );
  };

  readonly selectedOptions = () =>
    this.options().filter(option => this.value().includes(option.value));

  readonly groupedOptions = () => {
    const groups = new Map<string, SuvyomMultiSelectOption[]>();
    for (const option of this.filteredOptions()) {
      const group = option.group || '';
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group)!.push(option);
    }
    return Array.from(groups.entries());
  };

  readonly allVisibleSelected = () => {
    const enabled = this.filteredOptions().filter(option => !option.disabled);
    return enabled.length > 0 && enabled.every(option => this.value().includes(option.value));
  };

  writeValue(value: Array<string | number> | null): void {
    this.value.set(Array.isArray(value) ? [...value] : []);
  }

  registerOnChange(fn: (value: Array<string | number>) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled.set(disabled);
  }

  toggle(): void {
    if (this.disabled() || this.isDisabled()) return;
    this.open.update(open => !open);
    if (this.open()) {
      setTimeout(() => {
        this.updatePanelPosition();
        if (this.filter()) this.searchInput()?.nativeElement.focus();
      });
    }
  }

  isSelected(option: SuvyomMultiSelectOption): boolean {
    return this.value().includes(option.value);
  }

  toggleOption(option: SuvyomMultiSelectOption): void {
    if (option.disabled || this.disabled() || this.isDisabled()) return;

    const current = this.value();
    if (current.includes(option.value)) {
      this.commit(current.filter(value => value !== option.value));
      return;
    }

    const limit = this.selectionLimit();
    if (limit !== null && current.length >= limit) return;

    this.commit([...current, option.value]);
  }

  toggleAll(): void {
    const enabled = this.filteredOptions().filter(option => !option.disabled);
    if (this.allVisibleSelected()) {
      const remove = new Set(enabled.map(option => option.value));
      this.commit(this.value().filter(value => !remove.has(value)));
    } else {
      const next = [...this.value()];
      for (const option of enabled) {
        if (!next.includes(option.value)) {
          if (this.selectionLimit() !== null && next.length >= this.selectionLimit()!) break;
          next.push(option.value);
        }
      }
      this.commit(next);
    }
  }

  removeOption(option: SuvyomMultiSelectOption, event?: Event): void {
    event?.stopPropagation();
    this.commit(this.value().filter(value => value !== option.value));
  }

  clear(): void {
    if (this.disabled() || this.isDisabled()) return;
    this.commit([]);
    this.query.set('');
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.open.set(false);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!this.open()) this.toggle();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!this.open()) this.toggle();
      else this.searchInput()?.nativeElement.focus();
    } else if (event.key === 'Tab') {
      this.open.set(false);
      this.onTouched();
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
    const trigger = this.triggerElement()?.nativeElement;
    if (!trigger || !this.open()) return;
    const rect = trigger.getBoundingClientRect();
    const gap = 6;
    const below = window.innerHeight - rect.bottom - gap;
    const above = rect.top - gap;
    const placeBelow = below >= Math.min(240, above) || below >= 160;
    const maxHeight = Math.max(120, Math.min(304, placeBelow ? below : above));
    this.panelPosition.set({
      top: placeBelow ? rect.bottom + gap : Math.max(8, rect.top - gap - maxHeight),
      left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
      width: Math.min(rect.width, window.innerWidth - 16),
      maxHeight,
    });
  }

  private commit(values: Array<string | number>): void {
    this.value.set(values);
    this.onChange(values);
    this.valueChange.emit(values);
    this.selectedChange.emit(this.selectedOptions());
  }
}
