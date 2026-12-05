
import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

export type SuvyomSkeletonShape = 'rectangle' | 'circle';

export type SuvyomSkeletonAnimation = 'pulse' | 'wave' | 'none';

@Component({
  selector: 'suv-skeleton',
  standalone: true,
  templateUrl: './skeleton.html',
  styleUrl: './skeleton.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomSkeleton {
  readonly width = input('100%');

  readonly height = input('1rem');

  readonly shape = input<SuvyomSkeletonShape>('rectangle');

  readonly animation = input<SuvyomSkeletonAnimation>('pulse');

  readonly borderRadius = input<string | null>(null);
}
