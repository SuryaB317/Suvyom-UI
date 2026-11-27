import { ThemeConfig } from '../theming/theme.types';
import { DEFAULT_THEME_CONFIG } from '../theming/theme.config';

export interface LibraryConfig {
  theme: ThemeConfig;
}

export const DEFAULT_LIBRARY_CONFIG: LibraryConfig = {
  theme: DEFAULT_THEME_CONFIG,
};
