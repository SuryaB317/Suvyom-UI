
import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

export interface SuvyomBreadcrumbItem {
  label: string;
  url?: string;
  disabled?: boolean;
}

@Component({
  selector: 'suv-breadcrumb',
  standalone: true,
  templateUrl: './breadcrumb.html',
  styleUrl: './breadcrumb.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomBreadcrumb {
  readonly items = input<SuvyomBreadcrumbItem[]>([]);
  readonly separator = input('/');
  readonly ariaLabel = input('Breadcrumb');
}
