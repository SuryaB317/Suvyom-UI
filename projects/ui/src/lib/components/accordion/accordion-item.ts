
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { SuvyomAccordion } from './accordion';

let nextAccordionItemId = 0;

@Component({
  selector: 'suvyom-accordion-item',
  standalone: true,
  templateUrl: './accordion-item.html',
  styleUrl: './accordion-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.suvyom-accordion-item--expanded]': 'expanded()',
    '[class.suvyom-accordion-item--disabled]': 'disabled()',
  },
})
export class SuvyomAccordionItem {
  private readonly accordion = inject(SuvyomAccordion);

  readonly title = input.required<string>();
  readonly disabled = input(false);
  readonly expandedByDefault = input(false);
  readonly id = input(`suvyom-accordion-item-${nextAccordionItemId++}`);

  readonly expanded = computed(
    () => this.accordion.isExpanded(this.id()) || this.initiallyExpanded(),
  );

  private readonly initiallyExpanded = computed(
    () => this.expandedByDefault() && !this.hasBeenToggled(),
  );

  private readonly hasBeenToggled = () =>
    this.accordion.hasBeenToggled(this.id());

  toggle(): void {
    if (this.disabled()) {
      return;
    }

    this.accordion.toggle(this.id());
  }

  readonly headingId = computed(() => `${this.id()}-heading`);
  readonly panelId = computed(() => `${this.id()}-panel`);
}
