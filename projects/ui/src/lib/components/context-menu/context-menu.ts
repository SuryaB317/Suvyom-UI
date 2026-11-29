
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  input,
  output,
  signal,
} from '@angular/core';

import { SuvyomIcon } from '../icons/icons';
import { SuvyomMenuItem } from '../menu/menu';

@Component({
  selector: 'suv-context-menu',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './context-menu.html',
  styleUrl: './context-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomContextMenu {
  readonly items = input<SuvyomMenuItem[]>([]);
  readonly ariaLabel = input('Context menu');

  readonly itemSelect = output<SuvyomMenuItem>();

  readonly visible = signal(false);
  readonly position = signal({ x: 0, y: 0 });

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  open(event: MouseEvent): void {
    event.preventDefault();

    const x = Math.min(event.clientX, window.innerWidth - 220);
    const y = Math.min(event.clientY, window.innerHeight - 280);

    this.position.set({
      x: Math.max(0, x),
      y: Math.max(0, y),
    });

    this.visible.set(true);
  }

  hide(): void {
    this.visible.set(false);
  }

  selectItem(item: SuvyomMenuItem, event: Event): void {
    if (item.disabled || item.separator || item.items?.length) {
      return;
    }

    item.command?.(event);
    this.itemSelect.emit(item);
    this.hide();
  }

  @HostListener('document:pointerdown', ['$event'])
  onOutsideClick(event: PointerEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.hide();
    }
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.visible()) {
      this.hide();
    }
  }
}
