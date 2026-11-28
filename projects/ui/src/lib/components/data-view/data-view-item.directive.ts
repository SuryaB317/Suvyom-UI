
import { Directive, TemplateRef } from '@angular/core';
import type { DataViewItemContext } from './data-view.types';

@Directive({
  selector: 'ng-template[suvDataViewItem]',
  standalone: true,
})
export class SuvyomDataViewItem {
  constructor(
    readonly template: TemplateRef<DataViewItemContext>,
  ) {}

  static ngTemplateContextGuard(
    _directive: SuvyomDataViewItem,
    context: unknown,
  ): context is DataViewItemContext {
    return true;
  }
}
