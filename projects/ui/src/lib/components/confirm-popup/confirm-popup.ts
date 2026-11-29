
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';

export type SuvyomConfirmPopupSeverity =
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger';

export type SuvyomConfirmPopupPlacement =
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'auto';

export type SuvyomConfirmPopupAlign =
  | 'start'
  | 'center'
  | 'end';

@Component({
  selector: 'suv-confirm-popup',
  standalone: true,
  templateUrl: './confirm-popup.html',
  styleUrl: './confirm-popup.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'suvyom-confirm-popup-host',
  },
})
export class SuvyomConfirmPopup {
  readonly open = model(false);

  readonly message = input('Are you sure you want to proceed?');
  readonly description = input('');
  readonly severity = input<SuvyomConfirmPopupSeverity>('warning');

  readonly placement = input<SuvyomConfirmPopupPlacement>('bottom');
  readonly align = input<SuvyomConfirmPopupAlign>('start');

  readonly confirmLabel = input('Confirm');
  readonly cancelLabel = input('Cancel');

  readonly showIcon = input(true);
  readonly showCancel = input(true);

  readonly disabled = input(false);
  readonly loading = input(false);

  readonly closeOnEscape = input(true);
  readonly closeOnOutsideClick = input(true);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
  readonly opened = output<void>();
  readonly closed = output<void>();

  readonly actualPlacement = signal<'top' | 'bottom' | 'left' | 'right'>('bottom');
  readonly popupTop = signal(0);
  readonly popupLeft = signal(0);
  readonly arrowOffset = signal(24);
  readonly closeOnConfirm = input(true);

  readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  private readonly gap = 8;
  private readonly viewportPadding = 8;

  toggle(): void {
    if (this.open()) {
      this.close();
      return;
    }

    this.show();
  }

  show(): void {
    if (this.open() || this.disabled()) return;

    this.open.set(true);
    this.opened.emit();

    requestAnimationFrame(() => this.updatePosition());
  }

  close(): void {
    if (!this.open()) return;

    this.open.set(false);
    this.closed.emit();
  }

  confirm(): void {
  if (this.disabled() || this.loading()) return;

  this.confirmed.emit();

  if (this.closeOnConfirm()) {
    this.close();
  }
}

  cancel(): void {
    this.cancelled.emit();
    this.close();
  }

@HostListener('click', ['$event'])
onTriggerClick(event: MouseEvent): void {
  const target = event.target as HTMLElement;

  if (target.closest('.suvyom-confirm-popup__panel')) return;

  this.toggle();
}

  onPanelClick(event: MouseEvent): void {
    event.stopPropagation();
  }

  private updatePosition(): void {
    const panel = this.panel()?.nativeElement;

    if (!panel || !this.open()) return;

    const triggerRect = this.elementRef.nativeElement.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const width = panelRect.width || 280;
    const height = panelRect.height || 110;

    const requested = this.placement();

    let placement: 'top' | 'bottom' | 'left' | 'right' =
      requested === 'auto' ? 'bottom' : requested;

    if (requested === 'auto') {
      const spaceBelow = viewportHeight - triggerRect.bottom;
      const spaceAbove = triggerRect.top;

      if (spaceBelow < height + this.gap + this.viewportPadding &&
          spaceAbove > spaceBelow) {
        placement = 'top';
      }
    }

    if (
      placement === 'bottom' &&
      viewportHeight - triggerRect.bottom < height + this.gap + this.viewportPadding &&
      triggerRect.top > height + this.gap + this.viewportPadding
    ) {
      placement = 'top';
    }

    if (
      placement === 'top' &&
      triggerRect.top < height + this.gap + this.viewportPadding &&
      viewportHeight - triggerRect.bottom > height + this.gap + this.viewportPadding
    ) {
      placement = 'bottom';
    }

    this.actualPlacement.set(placement);

    let top = 0;
    let left = 0;

    if (placement === 'bottom' || placement === 'top') {
      if (placement === 'bottom') {
        top = triggerRect.bottom + this.gap;
      } else {
        top = triggerRect.top - height - this.gap;
      }

      switch (this.align()) {
        case 'start':
          left = triggerRect.left;
          break;
        case 'end':
          left = triggerRect.right - width;
          break;
        default:
          left = triggerRect.left + (triggerRect.width - width) / 2;
      }

      left = Math.max(
        this.viewportPadding,
        Math.min(left, viewportWidth - width - this.viewportPadding),
      );

      this.arrowOffset.set(
        Math.max(
          12,
          Math.min(
            triggerRect.left + triggerRect.width / 2 - left,
            width - 12,
          ),
        ),
      );
    } else {
      top = triggerRect.top + (triggerRect.height - height) / 2;

      left =
        placement === 'right'
          ? triggerRect.right + this.gap
          : triggerRect.left - width - this.gap;

      top = Math.max(
        this.viewportPadding,
        Math.min(top, viewportHeight - height - this.viewportPadding),
      );

      this.arrowOffset.set(
        Math.max(
          12,
          Math.min(
            triggerRect.top + triggerRect.height / 2 - top,
            height - 12,
          ),
        ),
      );

      if (
        placement === 'right' &&
        left + width > viewportWidth - this.viewportPadding
      ) {
        placement = 'left';
        left = triggerRect.left - width - this.gap;
      } else if (
        placement === 'left' &&
        left < this.viewportPadding
      ) {
        placement = 'right';
        left = triggerRect.right + this.gap;
      }

      this.actualPlacement.set(placement);
    }

    this.popupTop.set(top);
    this.popupLeft.set(left);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (
      this.open() &&
      this.closeOnOutsideClick() &&
      !this.elementRef.nativeElement.contains(event.target as Node)
    ) {
      this.close();
    }
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: Event): void {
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

  @HostListener('window:resize')
  @HostListener('window:scroll')
  onViewportChange(): void {
    if (this.open()) {
      this.updatePosition();
    }
  }

  constructor(
    private readonly elementRef: ElementRef<HTMLElement>,
  ) {}
}
