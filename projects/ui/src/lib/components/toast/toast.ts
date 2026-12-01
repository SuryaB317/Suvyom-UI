
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injectable,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';

import { SuvyomIcon, SuvyomIconName } from '../icons/icons';
import { SuvyomMessageSeverity } from '../message/message';

export type SuvyomToastPosition =
  | 'top-right'
  | 'top-left'
  | 'top-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'center';

export interface SuvyomToastOptions {
  severity?: SuvyomMessageSeverity;
  summary?: string;
  detail?: string;
  icon?: SuvyomIconName;
  life?: number;
  sticky?: boolean;
  closable?: boolean;
  key?: string;
}

export interface SuvyomToastMessage extends SuvyomToastOptions {
  id: number;
}

@Injectable({
  providedIn: 'root',
})
export class SuvyomToastService {
  private readonly nextId = signal(0);
  readonly messages = signal<SuvyomToastMessage[]>([]);

  add(message: SuvyomToastOptions): void {
    const id = this.nextId() + 1;
    this.nextId.set(id);

    this.messages.update(current => [
      ...current,
      {
        id,
        severity: 'info',
        closable: true,
        ...message,
      },
    ]);
  }

  addAll(messages: SuvyomToastOptions[]): void {
    messages.forEach(message => this.add(message));
  }

  remove(id: number): void {
    this.messages.update(current =>
      current.filter(message => message.id !== id)
    );
  }

  clear(key?: string): void {
    if (key) {
      this.messages.update(current =>
        current.filter(message => message.key !== key)
      );
      return;
    }

    this.messages.set([]);
  }
}

@Component({
  selector: 'suv-toast',
  standalone: true,
  imports: [SuvyomIcon],
  templateUrl: './toast.html',
  styleUrl: './toast.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomToast {
  private readonly toastService = inject(SuvyomToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  readonly position = input<SuvyomToastPosition>('top-right');
  readonly life = input(3000);
  readonly key = input<string | null>(null);

  readonly messages = computed(() =>
    this.toastService.messages().filter(message =>
      this.key() ? message.key === this.key() : !message.key
    )
  );

  constructor() {
    effect(() => {
      const currentMessages = this.messages();
      const currentIds = new Set(currentMessages.map(message => message.id));

      for (const [id, timer] of this.timers) {
        if (!currentIds.has(id)) {
          clearTimeout(timer);
          this.timers.delete(id);
        }
      }

      for (const message of currentMessages) {
        if (message.sticky || this.timers.has(message.id)) continue;

        const duration = message.life ?? this.life();

        if (duration <= 0) continue;

        const timer = setTimeout(() => {
          this.toastService.remove(message.id);
          this.timers.delete(message.id);
        }, duration);

        this.timers.set(message.id, timer);
      }
    });

    this.destroyRef.onDestroy(() => {
      for (const timer of this.timers.values()) {
        clearTimeout(timer);
      }

      this.timers.clear();
    });
  }

  getSeverityIcon(message: SuvyomToastMessage): SuvyomIconName {
    if (message.icon) return message.icon;

    switch (message.severity) {
      case 'success':
        return 'circle-check';
      case 'warn':
        return 'alert-triangle';
      case 'error':
        return 'circle-alert';
      default:
        return 'info';
    }
  }

  close(id: number): void {
    const timer = this.timers.get(id);

    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }

    this.toastService.remove(id);
  }
}
