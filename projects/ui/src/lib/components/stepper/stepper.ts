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

export type SuvyomStepperOrientation = 'horizontal' | 'vertical';

@Component({
  selector: 'suv-stepper',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './stepper.html',
  styleUrl: './stepper.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomStepper {
  readonly steps = contentChildren(SuvyomStep);

  readonly activeIndex = model(0);

  readonly orientation = input<SuvyomStepperOrientation>('horizontal');
  readonly linear = input(true);
  readonly clickable = input(true);
  readonly showNavigation = input(false);
  readonly nextLabel = input('Next');
  readonly previousLabel = input('Previous');
  readonly ariaLabel = input('Progress steps');

  readonly isVertical = computed(
    () => this.orientation() === 'vertical'
  );

  readonly isFirstStep = computed(
    () => this.activeIndex() <= 0
  );

  readonly isLastStep = computed(
    () => this.activeIndex() >= this.steps().length - 1
  );

  isCompleted(index: number): boolean {
    return index < this.activeIndex();
  }

  isActive(index: number): boolean {
    return index === this.activeIndex();
  }

  isStepDisabled(index: number): boolean {
    const step = this.steps()[index];

    if (!step || step.disabled()) {
      return true;
    }

    if (!this.clickable()) {
      return true;
    }

    return this.linear() && index > this.activeIndex() + 1;
  }

  goToStep(index: number): void {
    const step = this.steps()[index];

    if (!step || step.disabled()) {
      return;
    }

    if (this.linear() && index > this.activeIndex() + 1) {
      return;
    }

    if (!this.clickable() && index !== this.activeIndex()) {
      return;
    }

    this.activeIndex.set(index);
  }

  next(): void {
    const steps = this.steps();

    for (
      let index = this.activeIndex() + 1;
      index < steps.length;
      index++
    ) {
      if (!steps[index].disabled()) {
        this.activeIndex.set(index);
        return;
      }
    }
  }

  previous(): void {
    const steps = this.steps();

    for (
      let index = this.activeIndex() - 1;
      index >= 0;
      index--
    ) {
      if (!steps[index].disabled()) {
        this.activeIndex.set(index);
        return;
      }
    }
  }

  onStepKeydown(event: KeyboardEvent, currentIndex: number): void {
    let nextIndex = currentIndex;

    if (this.isVertical()) {
      if (event.key === 'ArrowDown') {
        nextIndex++;
      } else if (event.key === 'ArrowUp') {
        nextIndex--;
      } else {
        return;
      }
    } else {
      if (event.key === 'ArrowRight') {
        nextIndex++;
      } else if (event.key === 'ArrowLeft') {
        nextIndex--;
      } else {
        return;
      }
    }

    event.preventDefault();

    const steps = this.steps();

    while (
      nextIndex >= 0 &&
      nextIndex < steps.length &&
      this.isStepDisabled(nextIndex)
    ) {
      nextIndex += nextIndex > currentIndex ? 1 : -1;
    }

    if (nextIndex < 0 || nextIndex >= steps.length) {
      return;
    }

    this.goToStep(nextIndex);

    const buttons = (
      event.currentTarget as HTMLElement
    ).parentElement?.querySelectorAll<HTMLButtonElement>(
      '[data-suv-step]'
    );

    buttons?.[nextIndex]?.focus();
  }
}

@Component({
  selector: 'suv-step',
  standalone: true,
  template: '<ng-content />',
  styles: [
  `
    :host {
      display: block;
      min-width: 0;
    }

    :host([hidden]) {
      display: none;
    }
  `
],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[hidden]': '!isActive()',
    '[attr.id]': 'panelId()',
    '[attr.role]': '"tabpanel"',
    '[attr.aria-labelledby]': 'tabId()'
  }
})
export class SuvyomStep {
  readonly label = input('Step');
  readonly description = input('');
  readonly icon = input<SuvyomIconName | null>(null);
  readonly disabled = input(false);
  readonly optional = input(false);
  readonly id = input('');

  private readonly parent = inject(SuvyomStepper, {
    optional: true
  });

  readonly isActive = computed(() => {
    return !!this.parent &&
      this.parent.activeIndex() === this.parent.steps().indexOf(this);
  });

  readonly panelId = computed(() =>
    this.id() ? `${this.id()}-panel` : null
  );

  readonly tabId = computed(() =>
    this.id() ? `${this.id()}-step` : null
  );
}
