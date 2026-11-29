
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  inject,
  input,
  model
} from '@angular/core';

import { SuvyomIcon, type SuvyomIconName } from '../icons/icons';

export type SuvyomTabsOrientation = 'horizontal' | 'vertical';

@Component({
  selector: 'suv-tabs',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './tabs.html',
  styleUrl: './tabs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomTabs {
  readonly tabs = contentChildren(SuvyomTab);

  readonly activeIndex = model(0);
  readonly orientation = input<SuvyomTabsOrientation>('horizontal');
  readonly ariaLabel = input('Tabs');

  readonly isVertical = computed(
    () => this.orientation() === 'vertical'
  );

  indexOf(tab: SuvyomTab): number {
    return this.tabs().indexOf(tab);
  }

  isSelected(index: number): boolean {
    return this.activeIndex() === index;
  }

  selectTab(index: number): void {
    const tab = this.tabs()[index];

    if (!tab || tab.disabled()) {
      return;
    }

    this.activeIndex.set(index);
  }

  onTabKeydown(event: KeyboardEvent, currentIndex: number): void {
    const tabs = this.tabs();

    if (!tabs.length) {
      return;
    }

    let nextIndex = currentIndex;

    switch (event.key) {
      case 'ArrowRight':
        if (!this.isVertical()) {
          nextIndex = this.findNextEnabled(currentIndex, 1);
        }
        break;

      case 'ArrowLeft':
        if (!this.isVertical()) {
          nextIndex = this.findNextEnabled(currentIndex, -1);
        }
        break;

      case 'ArrowDown':
        if (this.isVertical()) {
          nextIndex = this.findNextEnabled(currentIndex, 1);
        }
        break;

      case 'ArrowUp':
        if (this.isVertical()) {
          nextIndex = this.findNextEnabled(currentIndex, -1);
        }
        break;

      case 'Home':
        nextIndex = tabs.findIndex(tab => !tab.disabled());
        break;

        case 'End':
  nextIndex = -1;

  for (let i = tabs.length - 1; i >= 0; i--) {
    if (!tabs[i].disabled()) {
      nextIndex = i;
      break;
    }
  }

  break;

      default:
        return;
    }

    event.preventDefault();

    if (nextIndex < 0 || nextIndex === currentIndex) {
      return;
    }

    this.selectTab(nextIndex);

    const buttons = (
      event.currentTarget as HTMLElement
    ).parentElement?.querySelectorAll<HTMLButtonElement>(
      '[role="tab"]'
    );

    buttons?.[nextIndex]?.focus();
  }

  private findNextEnabled(
    currentIndex: number,
    direction: number
  ): number {
    const tabs = this.tabs();
    const count = tabs.length;

    for (let step = 1; step <= count; step++) {
      const index = (currentIndex + direction * step + count) % count;

      if (!tabs[index].disabled()) {
        return index;
      }
    }

    return currentIndex;
  }
}

@Component({
  selector: 'suv-tab',
  standalone: true,
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[hidden]': '!isActive()',
    '[attr.id]': 'panelId()',
    '[attr.role]': '"tabpanel"',
    '[attr.aria-labelledby]': 'tabId()'
  }
})
export class SuvyomTab {
  readonly label = input('Tab');
  readonly icon = input<SuvyomIconName | null>(null);
  readonly disabled = input(false);
  readonly id = input('');

  private readonly parent = inject(SuvyomTabs, {
    optional: true
  });

  readonly isActive = computed(() => {
    return !!this.parent &&
      this.parent.activeIndex() === this.parent.indexOf(this);
  });

  readonly panelId = computed(() =>
    this.id() ? `${this.id()}-panel` : null
  );

  readonly tabId = computed(() =>
    this.id() ? `${this.id()}-tab` : null
  );
}
