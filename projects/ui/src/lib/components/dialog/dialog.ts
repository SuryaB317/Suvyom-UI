
import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  ElementRef,
  input,
  model,
  output,
  signal,
} from '@angular/core';

export type SuvyomDialogPosition =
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
  selector: 'suv-dialog',
  standalone: true,
  templateUrl: './dialog.html',
  styleUrl: './dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomDialog {
  readonly open = model(false);

  readonly title = input('');
  readonly subtitle = input('');
  readonly ariaLabel = input<string | null>(null);

  readonly position = input<SuvyomDialogPosition>('center');

  readonly width = input('600px');
  readonly height = input<string | null>(null);
  readonly minWidth = input('320px');
  readonly maxWidth = input('calc(100vw - 2rem)');
  readonly minHeight = input<string | null>(null);
  readonly maxHeight = input('calc(100vh - 2rem)');

  readonly modal = input(true);
  readonly headless = input(false);

  readonly draggable = input(false);
  readonly resizable = input(false);
  readonly scrollable = input(true);

  readonly dismissible = input(true);
  readonly closeOnEscape = input(true);
  readonly closeOnBackdrop = input(true);
  readonly showCloseButton = input(true);

  readonly opened = output<void>();
  readonly closed = output<void>();
  readonly visibleChange = output<boolean>();

  readonly dragX = signal(0);
  readonly dragY = signal(0);

  private pointerStartX = 0;
  private pointerStartY = 0;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragging = false;

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  show(): void {
    if (this.open()) return;

    this.open.set(true);
    this.dragX.set(0);
    this.dragY.set(0);
    this.opened.emit();
    this.visibleChange.emit(true);
  }

  close(): void {
    if (!this.open() || !this.dismissible()) return;

    this.open.set(false);
    this.dragging = false;
    this.closed.emit();
    this.visibleChange.emit(false);
  }

  onBackdropClick(event: MouseEvent): void {
    if (
      event.target === event.currentTarget &&
      this.closeOnBackdrop() &&
      this.dismissible()
    ) {
      this.close();
    }
  }

  onHeaderPointerDown(event: PointerEvent): void {
    if (!this.draggable() || event.button !== 0) return;

    const target = event.target as HTMLElement;

    if (target.closest('button, input, select, textarea, a')) return;

    this.dragging = true;
    this.pointerStartX = event.clientX;
    this.pointerStartY = event.clientY;
    this.dragStartX = this.dragX();
    this.dragStartY = this.dragY();

    event.preventDefault();
  }

  @HostListener('document:pointermove', ['$event'])
  onPointerMove(event: PointerEvent): void {
    if (!this.dragging) return;

    this.dragX.set(this.dragStartX + event.clientX - this.pointerStartX);
    this.dragY.set(this.dragStartY + event.clientY - this.pointerStartY);
  }

  @HostListener('document:pointerup')
  onPointerUp(): void {
    this.dragging = false;
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;

    if (
      keyboardEvent.key === 'Escape' &&
      this.open() &&
      this.closeOnEscape() &&
      this.dismissible()
    ) {
      keyboardEvent.preventDefault();
      this.close();
    }
  }

  get dialogElement(): HTMLElement | null {
    return this.elementRef.nativeElement.querySelector(
      '.suvyom-dialog__panel',
    );
  }
}
