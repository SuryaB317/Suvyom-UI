
import { Directive, TemplateRef } from '@angular/core';

@Directive({
  selector: 'ng-template[suvDataViewHeader]',
  standalone: true,
})
export class SuvyomDataViewHeader {
  constructor(
    readonly template: TemplateRef<unknown>,
  ) {}
}
