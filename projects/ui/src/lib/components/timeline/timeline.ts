import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  contentChild,
  input
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { SuvyomIcon, type SuvyomIconName } from '../icons/icons';

export type SuvyomTimelineAlign = 'left' | 'right' | 'alternate';
export type SuvyomTimelineOrientation = 'vertical' | 'horizontal';
export type SuvyomTimelineConnector = 'solid' | 'dashed' | 'dotted' | 'none';

export interface SuvyomTimelineItem {
  id?: string | number;
  title?: string;
  date?: string;
  content?: string;
  icon?: SuvyomIconName;
  color?: string;
  markerColor?: string;
  styleClass?: string;
  data?: unknown;
}

export interface SuvyomTimelineTemplateContext {
  $implicit: SuvyomTimelineItem;
  index: number;
}

@Component({
  selector: 'suv-timeline',
  standalone: true,
  imports: [CommonModule, SuvyomIcon],
  templateUrl: './timeline.html',
  styleUrl: './timeline.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuvyomTimeline {
  readonly value = input<SuvyomTimelineItem[]>([]);

  readonly align = input<SuvyomTimelineAlign>('left');
  readonly orientation = input<SuvyomTimelineOrientation>('vertical');

  readonly connector = input<SuvyomTimelineConnector>('solid');
  readonly markerSize = input<'sm' | 'md' | 'lg'>('md');

  readonly opposite = input(false);
  readonly showMarkers = input(true);
  readonly showConnector = input(true);
  readonly disabled = input(false);

  readonly ariaLabel = input('Timeline');

  readonly contentTemplate =
    contentChild<TemplateRef<SuvyomTimelineTemplateContext>>('contentTemplate');

  readonly oppositeTemplate =
    contentChild<TemplateRef<SuvyomTimelineTemplateContext>>('oppositeTemplate');

  readonly markerTemplate =
    contentChild<TemplateRef<SuvyomTimelineTemplateContext>>('markerTemplate');

  getItemKey(item: SuvyomTimelineItem, index: number): string | number {
    return item.id ?? index;
  }

  getMarkerStyle(item: SuvyomTimelineItem): Record<string, string> {
    const color = item.markerColor ?? item.color;

    return color ? { '--suvyom-timeline-marker-color': color } : {};
  }

  getItemClass(item: SuvyomTimelineItem): string {
    return item.styleClass ?? '';
  }
}
