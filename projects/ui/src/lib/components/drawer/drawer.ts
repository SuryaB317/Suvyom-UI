
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  effect,
  input,
  model,
  output
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { SuvyomIcon } from '../icons/icons';

export type SuvyomDrawerPosition = 'left' | 'right' | 'top' | 'bottom';

@Component({
  selector: 'suv-drawer',
  standalone: true,
  imports: [CommonModule, SuvyomIcon],
  templateUrl: './drawer.html',
  styleUrl: './drawer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomDrawer {
  readonly open = model(false);

  readonly position = input<SuvyomDrawerPosition>('right');
  readonly size = input('400px');

  readonly title = input('');
  readonly subtitle = input('');
  readonly ariaLabel = input('Drawer');

  readonly modal = input(true);
  readonly dismissible = input(true);
  readonly closeOnEscape = input(true);
  readonly closeOnBackdrop = input(true);
  readonly showCloseButton = input(true);

  readonly close = output<void>();

  private previousFocusedElement: HTMLElement | null = null;

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {
    effect(() => {
      if (this.open()) {
        this.previousFocusedElement =
          this.elementRef.nativeElement.ownerDocument
            .activeElement as HTMLElement | null;

        queueMicrotask(() => this.focusInitialElement());
      } else {
        this.previousFocusedElement?.focus();
        this.previousFocusedElement = null;
      }
    });
  }

  closeDrawer(): void {
    if (!this.dismissible()) {
      return;
    }

    this.open.set(false);
    this.close.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (
      event.target === event.currentTarget &&
      this.closeOnBackdrop() &&
      this.dismissible()
    ) {
      this.closeDrawer();
    }
  }

  onPanelKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab') {
      return;
    }

    const panel = event.currentTarget as HTMLElement;
    const focusableElements = this.getFocusableElements(panel);

    if (!focusableElements.length) {
      event.preventDefault();
      panel.focus();
      return;
    }

    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];

    const activeElement =
      this.elementRef.nativeElement.ownerDocument.activeElement;

    if (event.shiftKey && activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  @HostListener('document:keydown', ['$event'])
  onEscapeKey(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;

    if (
      keyboardEvent.key !== 'Escape' ||
      !this.open() ||
      !this.closeOnEscape() ||
      !this.dismissible()
    ) {
      return;
    }

    keyboardEvent.preventDefault();
    this.closeDrawer();
  }

  private focusInitialElement(): void {
    if (!this.open()) {
      return;
    }

    const panel = this.elementRef.nativeElement.querySelector<HTMLElement>(
      '.suvyom-drawer__panel'
    );

    if (!panel) {
      return;
    }

    const focusableElements = this.getFocusableElements(panel);

    if (focusableElements.length) {
      focusableElements[0].focus();
    } else {
      panel.focus();
    }
  }

  private getFocusableElements(panel: HTMLElement): HTMLElement[] {
    return Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), ' +
        'select:not([disabled]), textarea:not([disabled]), ' +
        '[tabindex]:not([tabindex="-1"])'
      )
    ).filter(element => element.offsetParent !== null);
  }
}
