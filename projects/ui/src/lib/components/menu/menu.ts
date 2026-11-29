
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
import { CommonModule } from '@angular/common';
import { SuvyomIconName } from '../icons/icons';

export interface SuvyomMenuItem {
  label: string;
  url?: string;
  disabled?: boolean;
  separator?: boolean;
  command?: (event: Event) => void;
  items?: SuvyomMenuItem[];
  icon?: SuvyomIconName;
}

@Component({
  selector: 'suv-menu',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu.html',
  styleUrl: './menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomMenu {
  readonly items = input<SuvyomMenuItem[]>([]);
  readonly popup = input(false);
  readonly ariaLabel = input('Menu');
  readonly visible = model(false);

  readonly itemSelect = output<SuvyomMenuItem>();

  readonly panel = viewChild<ElementRef<HTMLElement>>('menuPanel');

  readonly top = signal(0);
  readonly left = signal(0);

  private anchorElement: HTMLElement | null = null;

  show(event?: Event): void {
    if (!this.popup()) return;

    this.setAnchor(event);

    this.visible.set(true);
    requestAnimationFrame(() => this.updatePosition());
  }

  hide(): void {
    this.visible.set(false);
  }

  toggle(event?: Event): void {
    if (this.visible()) {
      this.hide();
    } else {
      this.show(event);
    }
  }

  selectItem(item: SuvyomMenuItem, event: Event): void {
    if (item.disabled || item.separator || item.items?.length) {
      return;
    }

    item.command?.(event);
    this.itemSelect.emit(item);

    if (this.popup()) {
      this.hide();
    }
  }

  private setAnchor(event?: Event): void {
    const target = event?.currentTarget;

    if (target instanceof HTMLElement) {
      this.anchorElement = target;
    }
  }

  private updatePosition(): void {
    const panel = this.panel()?.nativeElement;

    if (!panel || !this.anchorElement) return;

    const anchor = this.anchorElement.getBoundingClientRect();
    const menu = panel.getBoundingClientRect();
    const gap = 4;
    const padding = 8;

    let top = anchor.bottom + gap;
    let left = anchor.left;

    if (top + menu.height > window.innerHeight - padding) {
      top = anchor.top - menu.height - gap;
    }

    if (left + menu.width > window.innerWidth - padding) {
      left = window.innerWidth - menu.width - padding;
    }

    this.top.set(Math.max(padding, top));
    this.left.set(Math.max(padding, left));
  }

  @HostListener('document:pointerdown', ['$event'])
  onOutsideClick(event: PointerEvent): void {
    if (!this.popup() || !this.visible()) return;

    const target = event.target as Node;
    const panel = this.panel()?.nativeElement;

    if (
      panel?.contains(target) ||
      this.anchorElement?.contains(target)
    ) {
      return;
    }

    this.hide();
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;

    if (keyboardEvent.key === 'Escape' && this.visible()) {
      this.hide();
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.visible()) {
      this.updatePosition();
    }
  }

  @HostListener('window:scroll')
  onScroll(): void {
    if (this.visible()) {
      this.updatePosition();
    }
  }
}
