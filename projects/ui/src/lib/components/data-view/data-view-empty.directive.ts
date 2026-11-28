
import { Directive, TemplateRef } from '@angular/core';

@Directive({
  selector: 'ng-template[suvDataViewEmpty]',
  standalone: true,
})
export class SuvyomDataViewEmpty {
  constructor(
    readonly template: TemplateRef<unknown>,
  ) {}
}
