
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

export type SuvyomTooltipPlacement =
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'auto';

export type SuvyomTooltipTrigger =
  | 'hover'
  | 'focus'
  | 'click'
  | 'manual';

@Component({
  selector: 'suv-tooltip',
  standalone: true,
  templateUrl: './tooltip.html',
  styleUrl: './tooltip.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomTooltip {
  private static nextId = 0;

  readonly tooltipId = `suvyom-tooltip-${++SuvyomTooltip.nextId}`;

  readonly content = input('');
  readonly placement = input<SuvyomTooltipPlacement>('top');
  readonly triggerMode = input<SuvyomTooltipTrigger>('hover');

  readonly showDelay = input(300);
  readonly hideDelay = input(100);

  readonly showArrow = input(true);
  readonly maxWidth = input('240px');
  readonly disabled = input(false);

  readonly visible = model(false);

  readonly opened = output<void>();
  readonly closed = output<void>();

  readonly actualPlacement = signal<
    Exclude<SuvyomTooltipPlacement, 'auto'>
  >('top');

  readonly positionTop = signal(0);
  readonly positionLeft = signal(0);
  readonly arrowOffset = signal(0);

  readonly backgroundColor = input<string | null>(null);
readonly textColor = input<string | null>(null);
readonly borderColor = input<string | null>(null);

  readonly triggerElement =
    viewChild<ElementRef<HTMLElement>>('triggerElementRef');

  readonly tooltipElement =
    viewChild<ElementRef<HTMLElement>>('tooltipElementRef');

  private showTimer?: ReturnType<typeof setTimeout>;
  private hideTimer?: ReturnType<typeof setTimeout>;
  private pointerInside = false;
  private focused = false;

  show(): void {
    if (this.disabled() || this.triggerMode() === 'manual') {
      if (this.triggerMode() !== 'manual' || this.disabled()) {
        return;
      }
    }

    this.clearTimers();

    this.showTimer = setTimeout(() => {
      if (this.disabled()) {
        return;
      }

      if (!this.visible()) {
        this.visible.set(true);
        this.opened.emit();
      }

      requestAnimationFrame(() => this.updatePosition());
    }, Math.max(0, this.showDelay()));
  }

  hide(): void {
    this.clearTimers();

    this.hideTimer = setTimeout(() => {
      if (this.pointerInside || this.focused) {
        return;
      }

      this.close();
    }, Math.max(0, this.hideDelay()));
  }

  toggle(): void {
    if (this.disabled()) {
      return;
    }

    if (this.visible()) {
      this.close();
    } else {
      this.clearTimers();
      this.visible.set(true);
      this.opened.emit();

      requestAnimationFrame(() => this.updatePosition());
    }
  }

  close(): void {
    this.clearTimers();

    if (this.visible()) {
      this.visible.set(false);
      this.closed.emit();
    }
  }

  onPointerEnter(): void {
    this.pointerInside = true;

    if (
      this.triggerMode() === 'hover' &&
      !this.disabled()
    ) {
      this.show();
    }
  }

  onPointerLeave(): void {
    this.pointerInside = false;

    if (this.triggerMode() === 'hover') {
      this.hide();
    }
  }

  onFocusIn(): void {
    this.focused = true;

    if (
      this.triggerMode() === 'hover' ||
      this.triggerMode() === 'focus'
    ) {
      this.show();
    }
  }

  onFocusOut(): void {
    this.focused = false;

    if (
      this.triggerMode() === 'hover' ||
      this.triggerMode() === 'focus'
    ) {
      this.hide();
    }
  }

  onTriggerClick(): void {
    if (this.triggerMode() === 'click') {
      this.toggle();
    }
  }

  @HostListener('document:pointerdown', ['$event'])
  onDocumentPointerDown(event: PointerEvent): void {
    if (
      this.triggerMode() !== 'click' ||
      !this.visible()
    ) {
      return;
    }

    const host = this.triggerElement()?.nativeElement;

    if (host && !host.contains(event.target as Node)) {
      this.close();
    }
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;

    if (
      keyboardEvent.key === 'Escape' &&
      this.visible()
    ) {
      this.close();
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (this.visible()) {
      this.updatePosition();
    }
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (this.visible()) {
      this.updatePosition();
    }
  }

  private updatePosition(): void {
    const trigger = this.triggerElement()?.nativeElement;
    const tooltip = this.tooltipElement()?.nativeElement;

    if (!trigger || !tooltip) {
      return;
    }

    const triggerRect = trigger.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const gap = this.showArrow() ? 10 : 6;
    const edgePadding = 8;

    const requestedPlacement = this.placement();

    let placement: Exclude<SuvyomTooltipPlacement, 'auto'> =
      requestedPlacement === 'auto'
        ? 'top'
        : requestedPlacement;

    if (requestedPlacement === 'auto') {
      const space = {
        top: triggerRect.top,
        bottom: viewportHeight - triggerRect.bottom,
        left: triggerRect.left,
        right: viewportWidth - triggerRect.right,
      };

      const preferred: Array<
        Exclude<SuvyomTooltipPlacement, 'auto'>
      > = ['top', 'bottom', 'right', 'left'];

      const required = {
        top: tooltipRect.height + gap,
        bottom: tooltipRect.height + gap,
        left: tooltipRect.width + gap,
        right: tooltipRect.width + gap,
      };

      placement =
        preferred.find((side) => space[side] >= required[side]) ??
        preferred.reduce((best, side) =>
          space[side] > space[best] ? side : best
        );
    } else {
      const available = {
        top: triggerRect.top,
        bottom: viewportHeight - triggerRect.bottom,
        left: triggerRect.left,
        right: viewportWidth - triggerRect.right,
      };

      const required = {
        top: tooltipRect.height + gap,
        bottom: tooltipRect.height + gap,
        left: tooltipRect.width + gap,
        right: tooltipRect.width + gap,
      };

      if (available[placement] < required[placement]) {
        const opposite = {
          top: 'bottom',
          bottom: 'top',
          left: 'right',
          right: 'left',
        } as const;

        const alternate = opposite[placement];

        if (available[alternate] > available[placement]) {
          placement = alternate;
        }
      }
    }

    let top = 0;
    let left = 0;

    switch (placement) {
      case 'top':
        top = triggerRect.top - tooltipRect.height - gap;
        left =
          triggerRect.left +
          (triggerRect.width - tooltipRect.width) / 2;
        break;

      case 'bottom':
        top = triggerRect.bottom + gap;
        left =
          triggerRect.left +
          (triggerRect.width - tooltipRect.width) / 2;
        break;

      case 'left':
        top =
          triggerRect.top +
          (triggerRect.height - tooltipRect.height) / 2;
        left = triggerRect.left - tooltipRect.width - gap;
        break;

      case 'right':
        top =
          triggerRect.top +
          (triggerRect.height - tooltipRect.height) / 2;
        left = triggerRect.right + gap;
        break;
    }

    top = Math.max(
      edgePadding,
      Math.min(top, viewportHeight - tooltipRect.height - edgePadding)
    );

    left = Math.max(
      edgePadding,
      Math.min(left, viewportWidth - tooltipRect.width - edgePadding)
    );

    this.actualPlacement.set(placement);
    this.positionTop.set(top);
    this.positionLeft.set(left);

    // Keep the arrow pointing toward the trigger even when
    // the tooltip panel is shifted to stay inside the viewport.
    if (placement === 'top' || placement === 'bottom') {
      this.arrowOffset.set(
        Math.max(
          12,
          Math.min(
            triggerRect.left + triggerRect.width / 2 - left,
            tooltipRect.width - 12
          )
        )
      );
    } else {
      this.arrowOffset.set(
        Math.max(
          12,
          Math.min(
            triggerRect.top + triggerRect.height / 2 - top,
            tooltipRect.height - 12
          )
        )
      );
    }
  }

  private clearTimers(): void {
    if (this.showTimer) {
      clearTimeout(this.showTimer);
      this.showTimer = undefined;
    }

    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = undefined;
    }
  }
}
