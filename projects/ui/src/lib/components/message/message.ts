
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';

import { SuvyomIcon, SuvyomIconName } from '../icons/icons';

export type SuvyomMessageSeverity =
  | 'success'
  | 'info'
  | 'warn'
  | 'error'
  | 'secondary'
  | 'contrast';

@Component({
  selector: 'suv-message',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './message.html',
  styleUrl: './message.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomMessage {
  readonly text = input('');
  readonly severity = input<SuvyomMessageSeverity>('info');
  readonly closable = input(false);
  readonly icon = input<SuvyomIconName | null>(null);

  readonly closed = output<void>();

  readonly visible = signal(true);

  readonly severityIcon = computed<SuvyomIconName>(() => {
    if (this.icon()) return this.icon()!;

    switch (this.severity()) {
      case 'success':
        return 'circle-check';
      case 'warn':
        return 'alert-triangle';
      case 'error':
        return 'circle-alert';
      default:
        return 'info';
    }
  });

  close(): void {
    this.visible.set(false);
    this.closed.emit();
  }
}
