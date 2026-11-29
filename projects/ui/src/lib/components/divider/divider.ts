
import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

export type SuvyomDividerOrientation = 'horizontal' | 'vertical';

export type SuvyomDividerType = 'solid' | 'dashed' | 'dotted';

export type SuvyomDividerAlign = 'start' | 'center' | 'end';

@Component({
  selector: 'suv-divider',
  standalone: true,
  templateUrl: './divider.html',
  styleUrl: './divider.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomDivider {
  readonly orientation = input<SuvyomDividerOrientation>('horizontal');

  readonly type = input<SuvyomDividerType>('solid');

  readonly align = input<SuvyomDividerAlign>('center');

  readonly label = input('');

  readonly color = input<string | null>(null);

  readonly thickness = input(1);

  readonly gap = input('0.75rem');

  readonly spacing = input('1rem');

  readonly ariaLabel = input('Separator');
}
