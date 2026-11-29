
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  input,
  model
} from '@angular/core';

export type SuvyomSplitterOrientation = 'horizontal' | 'vertical';

@Component({
  selector: 'suv-splitter',
  standalone: true,
  templateUrl: './splitter.html',
  styleUrl: './splitter.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomSplitter {
  readonly orientation = input<SuvyomSplitterOrientation>('horizontal');
  readonly value = model(50);

  readonly minSize = input(10);
  readonly minSizeAfter = input(10);
  readonly step = input(5);
  readonly gutterSize = input(8);
  readonly disabled = input(false);
  readonly ariaLabel = input('Resize panels');

  readonly isHorizontal = computed(
    () => this.orientation() === 'horizontal'
  );

  private dragging = false;

  constructor(
    private readonly element: ElementRef<HTMLElement>
  ) {}

  getBeforeSize(): number {
    return this.clampValue(this.value());
  }

  getMinimum(): number {
    return this.clamp(this.minSize(), 0, 100);
  }

  getMaximum(): number {
    return 100 - this.clamp(this.minSizeAfter(), 0, 100);
  }

  onPointerDown(event: PointerEvent): void {
    if (this.disabled()) {
      return;
    }

    event.preventDefault();
    this.dragging = true;
  }

  @HostListener('document:pointermove', ['$event'])
  onPointerMove(event: PointerEvent): void {
    if (!this.dragging || this.disabled()) {
      return;
    }

    const bounds = this.element.nativeElement.getBoundingClientRect();

    const size = this.isHorizontal()
      ? bounds.width
      : bounds.height;

    if (size <= 0) {
      return;
    }

    const position = this.isHorizontal()
      ? event.clientX - bounds.left
      : event.clientY - bounds.top;

    this.updateValue((position / size) * 100);
  }

  @HostListener('document:pointerup')
  @HostListener('document:pointercancel')
  onPointerUp(): void {
    this.dragging = false;
  }

  onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }

    let direction = 0;

    if (this.isHorizontal()) {
      if (event.key === 'ArrowRight') direction = 1;
      if (event.key === 'ArrowLeft') direction = -1;
    } else {
      if (event.key === 'ArrowDown') direction = 1;
      if (event.key === 'ArrowUp') direction = -1;
    }

    if (direction === 0) {
      return;
    }

    event.preventDefault();
    this.updateValue(this.value() + direction * this.step());
  }

  private updateValue(value: number): void {
    this.value.set(this.clampValue(value));
  }

  private clampValue(value: number): number {
    const min = this.getMinimum();
    const max = Math.max(min, this.getMaximum());

    return this.clamp(value, min, max);
  }

  private clamp(
    value: number,
    min: number,
    max: number
  ): number {
    return Math.min(Math.max(value, min), max);
  }
}
