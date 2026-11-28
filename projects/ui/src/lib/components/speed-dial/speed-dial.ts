import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  TemplateRef,
  contentChild,
  input,
  model,
  output
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { SuvyomIcon, type SuvyomIconName } from '../icons/icons';

export type SuvyomSpeedDialType =
  | 'linear'
  | 'circle'
  | 'semi-circle'
  | 'quarter-circle';

export type SuvyomSpeedDialDirection =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'up-left'
  | 'up-right'
  | 'down-left'
  | 'down-right';

export type SuvyomSpeedDialTrigger = 'click' | 'hover';

export interface SuvyomSpeedDialItem {
  id?: string | number;
  label: string;
  icon: SuvyomIconName;
  disabled?: boolean;
  visible?: boolean;
  tooltip?: string;
  styleClass?: string;
  style?: Record<string, string>;
  command?: (item: SuvyomSpeedDialItem) => void;
}

export interface SuvyomSpeedDialActionEvent {
  item: SuvyomSpeedDialItem;
  index: number;
}

export interface SuvyomSpeedDialTemplateContext {
  $implicit: SuvyomSpeedDialItem;
  index: number;
}

@Component({
  selector: 'suv-speed-dial',
  standalone: true,
  imports: [CommonModule, SuvyomIcon],
  templateUrl: './speed-dial.html',
  styleUrl: './speed-dial.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomSpeedDial {
  readonly items = input<SuvyomSpeedDialItem[]>([]);

  readonly type = input<SuvyomSpeedDialType>('linear');
  readonly direction = input<SuvyomSpeedDialDirection>('up');
  readonly trigger = input<SuvyomSpeedDialTrigger>('click');

  readonly radius = input(80);

  readonly mask = input(false);
  readonly disabled = input(false);
  readonly hideOnClickOutside = input(true);
  readonly closeOnAction = input(true);
  readonly rotateAnimation = input(true);

  readonly showIcon = input<SuvyomIconName>('plus');
  readonly hideIcon = input<SuvyomIconName>('x');

  readonly ariaLabel = input('Open quick actions');
  readonly buttonClassName = input('');
  readonly buttonStyle = input<Record<string, string>>({});

  readonly visible = model(false);

  readonly onVisibleChange = output<boolean>();
  readonly onAction = output<SuvyomSpeedDialActionEvent>();
  readonly onShow = output<void>();
  readonly onHide = output<void>();

  readonly transitionDuration = input(250); // milliseconds
readonly transitionDelay = input(30);     // milliseconds
readonly transitionTimingFunction = input(
  'cubic-bezier(0.2, 0.8, 0.2, 1)'
);

  readonly itemTemplate =
    contentChild<TemplateRef<SuvyomSpeedDialTemplateContext>>('itemTemplate');

  readonly buttonTemplate =
    contentChild<TemplateRef<void>>('buttonTemplate');

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  get visibleItems(): SuvyomSpeedDialItem[] {
    return this.items().filter(item => item.visible !== false);
  }

  toggle(): void {
    if (this.disabled()) return;
    this.setVisible(!this.visible());
  }

  open(): void {
    if (this.disabled()) return;
    this.setVisible(true);
  }

  close(): void {
    this.setVisible(false);
  }

  private setVisible(value: boolean): void {
    if (this.visible() === value) return;

    this.visible.set(value);
    this.onVisibleChange.emit(value);

    if (value) {
      this.onShow.emit();
    } else {
      this.onHide.emit();
    }
  }

  onActionClick(item: SuvyomSpeedDialItem, index: number): void {
    if (this.disabled() || item.disabled) return;

    item.command?.(item);
    this.onAction.emit({ item, index });

    if (this.closeOnAction()) {
      this.close();
    }
  }

  onMouseEnter(): void {
    if (this.trigger() === 'hover') {
      this.open();
    }
  }

  onMouseLeave(): void {
    if (this.trigger() === 'hover') {
      this.close();
    }
  }

  getActionStyle(index: number): Record<string, string> {
    const count = this.visibleItems.length;
    const radius = Math.max(0, this.radius());
    const distance = 52;

    let x = 0;
    let y = 0;

    if (this.type() === 'linear') {
      const vectors: Record<SuvyomSpeedDialDirection, [number, number]> = {
        up: [0, -1],
        down: [0, 1],
        left: [-1, 0],
        right: [1, 0],
        'up-left': [-Math.SQRT1_2, -Math.SQRT1_2],
        'up-right': [Math.SQRT1_2, -Math.SQRT1_2],
        'down-left': [-Math.SQRT1_2, Math.SQRT1_2],
        'down-right': [Math.SQRT1_2, Math.SQRT1_2]
      };

      const [dx, dy] = vectors[this.direction()];
      x = dx * distance * (index + 1);
      y = dy * distance * (index + 1);
    } else {
      let startAngle = -90;
      let angleRange = 360;

      if (this.type() === 'semi-circle') {
        angleRange = 180;

        const starts: Record<SuvyomSpeedDialDirection, number> = {
          up: 180,
          down: 0,
          left: 90,
          right: -90,
          'up-left': 180,
          'up-right': 270,
          'down-left': 90,
          'down-right': 0
        };

        startAngle = starts[this.direction()];
      }

      if (this.type() === 'quarter-circle') {
        angleRange = 90;

        const starts: Record<SuvyomSpeedDialDirection, number> = {
          up: 180,
          down: 0,
          left: 90,
          right: -90,
          'up-left': 180,
          'up-right': 270,
          'down-left': 90,
          'down-right': 0
        };

        startAngle = starts[this.direction()];
      }

      const angle = count <= 1
        ? startAngle + angleRange / 2
        : startAngle + (angleRange / (count - 1)) * index;

      const radians = angle * (Math.PI / 180);
      x = Math.cos(radians) * radius;
      y = Math.sin(radians) * radius;
    }

   return {
  '--suvyom-speed-dial-x': `${x}px`,
  '--suvyom-speed-dial-y': `${y}px`,
  '--suvyom-speed-dial-delay':
    `${index * Math.max(0, this.transitionDelay())}ms`,
  '--suvyom-speed-dial-duration':
    `${Math.max(0, this.transitionDuration())}ms`,
  '--suvyom-speed-dial-timing':
    this.transitionTimingFunction()
};
  }

  getItemKey(item: SuvyomSpeedDialItem, index: number): string | number {
    return item.id ?? index;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.visible() || !this.hideOnClickOutside()) return;

    const target = event.target as Node | null;

    if (target && !this.elementRef.nativeElement.contains(target)) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.visible()) {
      this.close();
    }
  }
}
