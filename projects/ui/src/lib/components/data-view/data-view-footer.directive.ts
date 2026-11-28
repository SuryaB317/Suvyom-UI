
import { Directive, TemplateRef } from '@angular/core';

@Directive({
  selector: 'ng-template[suvDataViewFooter]',
  standalone: true,
})
export class SuvyomDataViewFooter {
  constructor(
    readonly template: TemplateRef<unknown>,
  ) {}
}
