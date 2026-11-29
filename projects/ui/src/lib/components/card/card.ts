
import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

export type SuvyomCardVariant = 'outlined' | 'elevated' | 'filled';

export type SuvyomCardPadding =
  | 'none'
  | 'sm'
  | 'md'
  | 'lg';

export type SuvyomCardRadius =
  | 'none'
  | 'sm'
  | 'md'
  | 'lg';

export type SuvyomCardColor =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'info'
  | 'warning'
  | 'danger'
  | 'neutral';

@Component({
  selector: 'suv-card',
  standalone: true,
  templateUrl: './card.html',
  styleUrl: './card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomCard {
  readonly variant = input<SuvyomCardVariant>('outlined');

  readonly color = input<SuvyomCardColor>('primary');

  readonly padding = input<SuvyomCardPadding>('md');

  readonly radius = input<SuvyomCardRadius>('md');

  readonly title = input('');

  readonly subtitle = input('');

  readonly ariaLabel = input('');

  // Custom color overrides
  readonly backgroundColor = input<string | null>(null);

  readonly borderColor = input<string | null>(null);

  readonly textColor = input<string | null>(null);
}
