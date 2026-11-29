
import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  input,
  model,
  output,
  signal,
} from '@angular/core';

import { SuvyomDialog } from '../dialog/dialog';
import { SuvyomIcon, SuvyomIconName } from '../icons/icons';

export interface SuvyomCommand {
  id: string;
  label: string;
  icon?: SuvyomIconName;
  group?: string;
  keywords?: string[];
  shortcut?: string;
  disabled?: boolean;
  command?: () => void;
}

@Component({
  selector: 'suv-command-menu',
  standalone: true,
  imports: [SuvyomDialog, SuvyomIcon],
  templateUrl: './command-menu.html',
  styleUrl: './command-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuvyomCommandMenu {
  readonly commands = input<SuvyomCommand[]>([]);
  readonly shortcut = input('l');
  readonly placeholder = input('Search commands...');
  readonly visible = model(false);

  readonly itemSelect = output<SuvyomCommand>();

  readonly query = signal('');
  readonly activeIndex = signal(0);

  readonly filteredCommands = computed(() => {
    const query = this.query().trim().toLowerCase();

    return this.commands().filter((command) => {
      if (!query) return true;

      const searchable = [
        command.label,
        ...(command.keywords ?? []),
        command.group ?? '',
      ].join(' ').toLowerCase();

      return searchable.includes(query);
    });
  });

  readonly groupedCommands = computed(() => {
    const groups = new Map<string, SuvyomCommand[]>();

    for (const command of this.filteredCommands()) {
      const group = command.group || 'Commands';
      const items = groups.get(group) ?? [];

      items.push(command);
      groups.set(group, items);
    }

    return Array.from(groups, ([label, commands]) => ({
      label,
      commands,
    }));
  });

  open(): void {
    this.query.set('');
    this.activeIndex.set(0);
    this.visible.set(true);
  }

  close(): void {
    this.visible.set(false);
  }

  executeCommand(id: string): void {
    const command = this.commands().find((item) => item.id === id);

    if (!command || command.disabled) return;

    command.command?.();
    this.itemSelect.emit(command);
    this.close();
  }

  onQueryChange(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(0);
  }

  onSearchKeydown(event: KeyboardEvent): void {
    const count = this.filteredCommands().length;

    if (event.key === 'ArrowDown' && count) {
      event.preventDefault();
      this.activeIndex.update((index) => (index + 1) % count);
    }

    if (event.key === 'ArrowUp' && count) {
      event.preventDefault();
      this.activeIndex.update((index) => (index - 1 + count) % count);
    }

    if (event.key === 'Enter' && count) {
      event.preventDefault();
      const command = this.filteredCommands()[this.activeIndex()];

      if (command && !command.disabled) {
        this.executeCommand(command.id);
      }
    }
  }

  @HostListener('document:keydown', ['$event'])
  onGlobalKeydown(event: KeyboardEvent): void {
    if (
      event.key.toLowerCase() === this.shortcut().toLowerCase() &&
      (event.ctrlKey || event.metaKey) &&
      !event.altKey &&
      !event.shiftKey
    ) {
      event.preventDefault();
      this.open();
    }
  }
}
