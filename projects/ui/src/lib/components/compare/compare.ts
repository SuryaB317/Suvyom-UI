
import {
  ChangeDetectionStrategy,
  Component,
  HostBinding,
  input,
  output,
  signal,
} from '@angular/core';

export type SuvyomComparePosition = 'before' | 'after';
export type SuvyomCompareOrientation = 'horizontal' | 'vertical';

@Component({
  selector: 'suv-compare-item',
  standalone: true,
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.suvyom-compare-item--after]': 'position() === "after"',
  },
})
export class SuvyomCompareItem {
  readonly position = input.required<SuvyomComparePosition>();
}

@Component({
  selector: 'suv-compare-handle',
  standalone: true,
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomCompareHandle {}

@Component({
  selector: 'suv-compare-indicator',
  standalone: true,
  template: '<span></span><span></span>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomCompareIndicator {}

@Component({
  selector: 'suv-compare',
  standalone: true,
  imports: [
    SuvyomCompareItem,
    SuvyomCompareHandle,
    SuvyomCompareIndicator,
  ],
  templateUrl: './compare.html',
  styleUrl: './compare.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomCompare {
  readonly orientation = input<SuvyomCompareOrientation>('horizontal');
  readonly initialPosition = input(50);

  readonly position = signal(50);
  readonly positionChange = output<number>();

  constructor() {
    this.position.set(this.clamp(this.initialPosition()));
  }

  get clipPath(): string {
    return this.orientation() === 'horizontal'
      ? `inset(0 0 0 ${this.position()}%)`
      : `inset(${this.position()}% 0 0 0)`;
  }

  startDrag(event: PointerEvent, container: HTMLElement): void {
    event.preventDefault();
    container.setPointerCapture(event.pointerId);
    this.updatePosition(event, container);
  }

  moveDrag(event: PointerEvent, container: HTMLElement): void {
    if (!(event.buttons & 1)) return;
    this.updatePosition(event, container);
  }

  onKeydown(event: KeyboardEvent): void {
    const vertical = this.orientation() === 'vertical';
    let value = this.position();

    if (
      (!vertical && event.key === 'ArrowLeft') ||
      (vertical && event.key === 'ArrowUp')
    ) {
      value -= 1;
    } else if (
      (!vertical && event.key === 'ArrowRight') ||
      (vertical && event.key === 'ArrowDown')
    ) {
      value += 1;
    } else if (event.key === 'Home') {
      value = 0;
    } else if (event.key === 'End') {
      value = 100;
    } else {
      return;
    }

    event.preventDefault();
    this.setPosition(value);
  }

  private updatePosition(event: PointerEvent, container: HTMLElement): void {
    const rect = container.getBoundingClientRect();

    const value =
      this.orientation() === 'horizontal'
        ? ((event.clientX - rect.left) / rect.width) * 100
        : ((event.clientY - rect.top) / rect.height) * 100;

    this.setPosition(value);
  }

  private setPosition(value: number): void {
    const next = this.clamp(value);
    this.position.set(next);
    this.positionChange.emit(next);
  }

  private clamp(value: number): number {
    return Math.max(0, Math.min(100, value));
  }
}
