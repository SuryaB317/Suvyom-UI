
import {
  ChangeDetectionStrategy,
  Component,
  input,
  signal,
} from '@angular/core';

export type SuvyomAccordionMode = 'single' | 'multiple';

@Component({
  selector: 'suvyom-accordion',
  standalone: true,
  templateUrl: './accordion.html',
  styleUrl: './accordion.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.suvyom-accordion--disabled]': 'disabled()',
  },
})
export class SuvyomAccordion {
  readonly mode = input<SuvyomAccordionMode>('single');
  readonly disabled = input(false);
  readonly bordered = input(true);

  private readonly expandedItems = signal<Set<string>>(new Set());

 isExpanded(itemId: string): boolean {
  return this.expandedItems().has(itemId);
}


private readonly toggledItems = signal<Set<string>>(new Set());

hasBeenToggled(itemId: string): boolean {
  return this.toggledItems().has(itemId);
}


  toggle(itemId: string): void {
    this.toggledItems.update((current) => new Set(current).add(itemId));
    if (this.disabled()) {
      return;
    }

    this.expandedItems.update((current) => {
      const next = new Set(current);

      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        if (this.mode() === 'single') {
          next.clear();
        }

        next.add(itemId);
      }

      return next;
    });
  }

  close(itemId: string): void {
    this.expandedItems.update((current) => {
      const next = new Set(current);
      next.delete(itemId);
      return next;
    });
  }
}
