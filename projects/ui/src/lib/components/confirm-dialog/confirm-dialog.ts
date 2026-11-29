

import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  input,
  model,
  output
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { SuvyomIcon, type SuvyomIconName } from '../icons/icons';
import { SuvyomButton } from '../button/button';

export type SuvyomConfirmDialogSeverity =
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger';

  export type SuvyomConfirmDialogPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

@Component({
  selector: 'suv-confirm-dialog',
  standalone: true,
  imports: [CommonModule, SuvyomIcon, SuvyomButton],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomConfirmDialog {
  readonly open = model(false);

  readonly title = input('Confirm Action');
  readonly message = input('Are you sure you want to continue?');
  readonly description = input('');
  readonly headless = input(false);

readonly position = input<SuvyomConfirmDialogPosition>('center');

  readonly severity = input<SuvyomConfirmDialogSeverity>('primary');

  readonly icon = input<SuvyomIconName | null>(null);

  readonly confirmLabel = input('Confirm');
  readonly cancelLabel = input('Cancel');

  readonly showCancel = input(true);
  readonly showCloseButton = input(false);

  readonly closeOnBackdrop = input(true);
  readonly closeOnEscape = input(true);

  readonly loading = input(false);
  readonly disabled = input(false);

  readonly ariaLabel = input('Confirmation dialog');

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
  readonly closed = output<void>();

  confirm(): void {
    if (this.disabled() || this.loading()) {
      return;
    }

    this.confirmed.emit();
  }

  cancel(): void {
    if (this.disabled() || this.loading()) {
      return;
    }

    this.open.set(false);
    this.cancelled.emit();
    this.closed.emit();
  }

  close(): void {
    if (this.disabled() || this.loading()) {
      return;
    }

    this.open.set(false);
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (
      event.target === event.currentTarget &&
      this.closeOnBackdrop()
    ) {
      this.cancel();
    }
  }

  @HostListener('document:keydown', ['$event'])
  onEscape(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;

    if (
      keyboardEvent.key === 'Escape' &&
      this.open() &&
      this.closeOnEscape()
    ) {
      keyboardEvent.preventDefault();
      this.cancel();
    }
  }
}
