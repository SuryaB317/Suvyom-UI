
import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  input,
  output,
  signal,
} from '@angular/core';

import { SuvyomIcon } from '../icons/icons';

export interface SuvyomGalleryItem {
  id: string;
  src: string;
  alt?: string;
  title?: string;
}

@Component({
  selector: 'suv-gallery',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomGallery {
  readonly items = input<SuvyomGalleryItem[]>([]);
  readonly columns = input(4);
  readonly showThumbnails = input(true);

  readonly imageSelect = output<SuvyomGalleryItem>();

  readonly visible = signal(false);
  readonly activeIndex = signal(0);
  readonly zoom = signal(1);

  readonly activeItem = computed(() =>
    this.items()[this.activeIndex()] ?? null
  );

  readonly imageCounter = computed(() =>
    `${this.activeIndex() + 1} / ${this.items().length}`
  );

  open(index: number): void {
    if (!this.items()[index]) return;

    this.activeIndex.set(index);
    this.zoom.set(1);
    this.visible.set(true);
    this.imageSelect.emit(this.items()[index]);
  }

  close(): void {
    this.visible.set(false);
    this.zoom.set(1);
  }

  previous(): void {
    const count = this.items().length;
    if (count < 2) return;

    const index = (this.activeIndex() - 1 + count) % count;
    this.setActiveIndex(index);
  }

  next(): void {
    const count = this.items().length;
    if (count < 2) return;

    const index = (this.activeIndex() + 1) % count;
    this.setActiveIndex(index);
  }

  select(index: number): void {
    if (!this.items()[index]) return;
    this.setActiveIndex(index);
  }

  zoomIn(): void {
    this.zoom.update(value => Math.min(value + 0.25, 3));
  }

  zoomOut(): void {
    this.zoom.update(value => Math.max(value - 0.25, 1));
  }

  resetZoom(): void {
    this.zoom.set(1);
  }

  private setActiveIndex(index: number): void {
    this.activeIndex.set(index);
    this.zoom.set(1);
    this.imageSelect.emit(this.items()[index]);
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.visible()) return;

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        this.previous();
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.next();
        break;
    }
  }
}
