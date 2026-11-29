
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

export type SuvyomPopoverPlacement =
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'auto';

export type SuvyomPopoverAlign = 'start' | 'center' | 'end';
export type SuvyomPopoverTrigger = 'click' | 'hover' | 'manual';

@Component({
  selector: 'suv-popover',
  standalone: true,
  templateUrl: './popover.html',
  styleUrl: './popover.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'suvyom-popover-host',
  },
})
export class SuvyomPopover {
  readonly open = model(false);

  readonly placement = input<SuvyomPopoverPlacement>('bottom');
  readonly align = input<SuvyomPopoverAlign>('start');
  readonly trigger = input<SuvyomPopoverTrigger>('click');

  readonly width = input<string>('280px');
  readonly maxWidth = input<string>('calc(100vw - 2rem)');
  readonly maxHeight = input<string>('calc(100vh - 2rem)');

  readonly showArrow = input(true);
  readonly dismissOnOutsideClick = input(true);
  readonly dismissOnEscape = input(true);
  readonly closeOnTriggerClick = input(true);

  readonly opened = output<void>();
  readonly closed = output<void>();
  readonly visibleChange = output<boolean>();

  readonly actualPlacement = signal<'top' | 'bottom' | 'left' | 'right'>('bottom');
  readonly popupTop = signal(0);
  readonly popupLeft = signal(0);
  readonly arrowOffset = signal(20);
readonly triggerElement =  viewChild<ElementRef<HTMLElement>>('triggerElementRef');
  readonly panelElement = viewChild<ElementRef<HTMLElement>>('panel');

  private hoverTimer?: ReturnType<typeof setTimeout>;

  private readonly gap = 8;
  private readonly viewportPadding = 8;

  toggle(): void {
    if (this.open()) {
      if (this.closeOnTriggerClick()) {
        this.close();
      }
      return;
    }

    this.show();
  }

  show(): void {
    if (this.open()) return;

    this.open.set(true);
    this.opened.emit();
    this.visibleChange.emit(true);

    requestAnimationFrame(() => this.updatePosition());
  }

  close(): void {
    if (!this.open()) return;

    this.open.set(false);
    this.closed.emit();
    this.visibleChange.emit(false);
  }

  onTriggerClick(): void {
    if (this.trigger() === 'click') {
      this.toggle();
    }
  }

  onTriggerEnter(): void {
    if (this.trigger() !== 'hover') return;

    this.clearHoverTimer();
    this.show();
  }

  onTriggerLeave(): void {
    if (this.trigger() !== 'hover') return;

    this.scheduleHoverClose();
  }

  onPanelEnter(): void {
    this.clearHoverTimer();
  }

  onPanelLeave(): void {
    if (this.trigger() === 'hover') {
      this.scheduleHoverClose();
    }
  }

  private scheduleHoverClose(): void {
    this.clearHoverTimer();

    this.hoverTimer = setTimeout(() => {
      this.close();
    }, 150);
  }

  private clearHoverTimer(): void {
    if (this.hoverTimer) {
      clearTimeout(this.hoverTimer);
      this.hoverTimer = undefined;
    }
  }

  private updatePosition(): void {
    const trigger = this.triggerElement()?.nativeElement;
    const panel = this.panelElement()?.nativeElement;

    if (!trigger || !panel || !this.open()) return;

    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();

    const panelWidth = panelRect.width;
    const panelHeight = panelRect.height;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const space = {
      top: triggerRect.top,
      bottom: viewportHeight - triggerRect.bottom,
      left: triggerRect.left,
      right: viewportWidth - triggerRect.right,
    };

    const requestedPlacement = this.placement();

let placement: 'top' | 'bottom' | 'left' | 'right' =
  requestedPlacement === 'auto' ? 'bottom' : requestedPlacement;
    if (this.placement() === 'auto') {
      const candidates: Array<{
        side: 'top' | 'bottom' | 'left' | 'right';
        available: number;
        required: number;
      }> = [
        { side: 'bottom', available: space.bottom, required: panelHeight },
        { side: 'top', available: space.top, required: panelHeight },
        { side: 'right', available: space.right, required: panelWidth },
        { side: 'left', available: space.left, required: panelWidth },
      ];

      placement =
        candidates.find(
          candidate =>
            candidate.available >= candidate.required + this.gap + this.viewportPadding,
        )?.side ??
        candidates.sort((a, b) => b.available - a.available)[0].side;
    } else {
      const required =
        placement === 'top' || placement === 'bottom'
          ? panelHeight
          : panelWidth;

      const available =
        placement === 'top' || placement === 'bottom'
          ? space[placement]
          : space[placement];

      if (
        available < required + this.gap + this.viewportPadding
      ) {
        const opposite = {
          top: 'bottom',
          bottom: 'top',
          left: 'right',
          right: 'left',
        } as const;

        const alternative = opposite[placement];
        const alternativeSpace = space[alternative];

        if (alternativeSpace > available) {
          placement = alternative;
        }
      }
    }

    let top = 0;
    let left = 0;

    if (placement === 'bottom' || placement === 'top') {
      top =
        placement === 'bottom'
          ? triggerRect.bottom + this.gap
          : triggerRect.top - panelHeight - this.gap;

      switch (this.align()) {
        case 'start':
          left = triggerRect.left;
          break;
        case 'end':
          left = triggerRect.right - panelWidth;
          break;
        default:
          left = triggerRect.left + (triggerRect.width - panelWidth) / 2;
      }

      left = Math.max(
        this.viewportPadding,
        Math.min(left, viewportWidth - panelWidth - this.viewportPadding),
      );

      this.arrowOffset.set(
        Math.max(
          12,
          Math.min(
            triggerRect.left + triggerRect.width / 2 - left,
            panelWidth - 12,
          ),
        ),
      );
    } else {
      top = triggerRect.top + (triggerRect.height - panelHeight) / 2;

      left =
        placement === 'right'
          ? triggerRect.right + this.gap
          : triggerRect.left - panelWidth - this.gap;

      top = Math.max(
        this.viewportPadding,
        Math.min(top, viewportHeight - panelHeight - this.viewportPadding),
      );

      this.arrowOffset.set(
        Math.max(
          12,
          Math.min(
            triggerRect.top + triggerRect.height / 2 - top,
            panelHeight - 12,
          ),
        ),
      );
    }

    this.actualPlacement.set(placement);
    this.popupTop.set(top);
    this.popupLeft.set(left);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (
      this.open() &&
      this.dismissOnOutsideClick() &&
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
      this.dismissOnEscape()
    ) {
      keyboardEvent.preventDefault();
      this.close();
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
