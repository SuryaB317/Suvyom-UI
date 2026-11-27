export type ThemeMode = 'light' | 'dark' | 'system';

export type ThemeName = 'light' | 'dark';

export interface ThemeConfig {
  mode: ThemeMode;
  defaultTheme: ThemeName;
}
