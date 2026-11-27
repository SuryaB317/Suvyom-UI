import { ComponentSize } from './component-size';
import { ComponentVariant } from './component-variant';
import { ComponentState } from './component-state';

export interface ComponentBase extends ComponentState {
  size?: ComponentSize;
  variant?: ComponentVariant;
  className?: string;
}
