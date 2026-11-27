
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  model,
  output,
  ViewChild,
} from '@angular/core';
import type { FormCheckboxControl } from '@angular/forms/signals';

export type SuvyomCheckboxSize = 'sm' | 'md' | 'lg';
export type SuvyomCheckboxVariant = 'outlined' | 'filled';

let nextCheckboxId = 0;

@Component({
  selector: 'suvyom-checkbox',
  standalone: true,
  templateUrl: './checkbox.html',
  styleUrl: './checkbox.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.suvyom-checkbox-host]': 'true',
  },
})
export class SuvyomCheckbox implements FormCheckboxControl {
  @ViewChild('nativeInput')
  private nativeInput?: ElementRef<HTMLInputElement>;

  // Signal Forms contract.
  checked = model(false);

  // Component state.
  indeterminate = model(false);

  // Presentation.
  size = input<SuvyomCheckboxSize>('md');
  variant = input<SuvyomCheckboxVariant>('outlined');

  // Content.
  label = input('');
  description = input('');
  helperText = input('');
  errorMessage = input('');

  // State.
  disabled = input(false);
  readonly = input(false);
  required = input(false);
  invalid = input(false);

  // Accessibility and form metadata.
  inputId = input(`suvyom-checkbox-${++nextCheckboxId}`);
  name = input('');
  ariaLabel = input<string | undefined>(undefined);
  ariaLabelledBy = input<string | undefined>(undefined);

  // Events.
  onNativeChange(event: Event): void {
  const target = event.target as HTMLInputElement;
  const nextValue = target.checked;

  this.checked.set(nextValue);
  this.indeterminate.set(false);

  this.changed.emit(nextValue);
}
  changed = output<boolean>();
  touch = output<void>();

  readonly isInvalid = computed(
    () => this.invalid() || !!this.errorMessage(),
  );

  readonly isDisabled = computed(() => this.disabled());

  readonly showError = computed(
    () => this.isInvalid() && !!this.errorMessage(),
  );

  readonly messageId = computed(
    () => `${this.inputId()}-message`,
  );

  readonly descriptionId = computed(
    () => `${this.inputId()}-description`,
  );

  readonly describedBy = computed(() => {
    const ids: string[] = [];

    if (this.description()) {
      ids.push(this.descriptionId());
    }

    if (
      (this.showError() && this.errorMessage()) ||
      (!this.showError() && this.helperText())
    ) {
      ids.push(this.messageId());
    }

    return ids.join(' ') || null;
  });


  onClick(event: MouseEvent): void {
    if (this.readonly()) {
      event.preventDefault();
    }
  }

  onBlur(): void {
    this.touch.emit();
  }

  focus(options?: FocusOptions): void {
    this.nativeInput?.nativeElement.focus(options);
  }
}
