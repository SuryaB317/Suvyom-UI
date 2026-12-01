
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';

import { SuvyomIcon } from '../icons/icons';

export interface SuvyomCarouselItem {
  id: string;
  title?: string;
  description?: string;
  image?: string;
  alt?: string;
}

@Component({
  selector: 'suv-carousel',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './carousel.html',
  styleUrl: './carousel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomCarousel {
  readonly items = input<SuvyomCarouselItem[]>([]);
  readonly numVisible = input(1);
  readonly numScroll = input(1);
  readonly circular = input(false);
  readonly autoplayInterval = input(0);
  readonly showIndicators = input(true);
  readonly showNavigators = input(true);

  readonly pageChange = output<number>();

  readonly currentIndex = signal(0);

  readonly visibleCount = computed(() =>
    Math.max(1, this.numVisible())
  );

  readonly pages = computed(() =>
  Array.from({ length: this.pageCount() }, (_, index) => index)
);

  readonly maxIndex = computed(() =>
    Math.max(0, this.items().length - this.visibleCount())
  );

  readonly pageCount = computed(() => this.maxIndex() + 1);

  readonly trackTransform = computed(() =>
    `translateX(-${this.currentIndex() * 100 / this.visibleCount()}%)`
  );

  constructor() {
    effect((onCleanup) => {
      const interval = this.autoplayInterval();

      if (interval <= 0 || this.items().length <= this.visibleCount()) {
        return;
      }

      const timer = setInterval(() => this.next(), interval);
      onCleanup(() => clearInterval(timer));
    });

    effect(() => {
      const max = this.maxIndex();

      if (this.currentIndex() > max) {
        this.currentIndex.set(max);
      }
    });
  }

  previous(): void {
    const current = this.currentIndex();
    const max = this.maxIndex();

    if (current === 0) {
      if (this.circular() && max > 0) {
        this.setPage(max);
      }
      return;
    }

    this.setPage(Math.max(0, current - this.scrollCount()));
  }

  next(): void {
    const current = this.currentIndex();
    const max = this.maxIndex();
    const nextIndex = current + this.scrollCount();

    if (nextIndex > max) {
      if (this.circular() && max > 0) {
        this.setPage(0);
      } else {
        this.setPage(max);
      }
      return;
    }

    this.setPage(nextIndex);
  }

  goToPage(index: number): void {
    this.setPage(index);
  }

  private scrollCount(): number {
    return Math.max(1, this.numScroll());
  }

  private setPage(index: number): void {
    this.currentIndex.set(index);
    this.pageChange.emit(index);
  }
}
