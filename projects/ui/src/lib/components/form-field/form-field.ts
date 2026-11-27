import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'suvyom-form-field',
  standalone: true,
  templateUrl: './form-field.html',
  styleUrl: './form-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomFormField {
  readonly label = input('');
  readonly inputId = input('');
  readonly hint = input('');
  readonly error = input('');
  readonly required = input(false);
  readonly optional = input(false);
  readonly disabled = input(false);
  readonly invalid = input(false);
}
