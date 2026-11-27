import {
  EnvironmentProviders,
  InjectionToken,
  makeEnvironmentProviders,
} from '@angular/core';

import {
  DEFAULT_LIBRARY_CONFIG,
  LibraryConfig,
} from './library.config';

export const LIBRARY_CONFIG = new InjectionToken<LibraryConfig>(
  'LIBRARY_CONFIG',
  {
    providedIn: 'root',
    factory: () => DEFAULT_LIBRARY_CONFIG,
  },
);

export function provideUiLibrary(
  config: Partial<LibraryConfig> = {},
): EnvironmentProviders {
  const mergedConfig: LibraryConfig = {
    ...DEFAULT_LIBRARY_CONFIG,
    ...config,
    theme: {
      ...DEFAULT_LIBRARY_CONFIG.theme,
      ...config.theme,
    },
  };

  return makeEnvironmentProviders([
    {
      provide: LIBRARY_CONFIG,
      useValue: mergedConfig,
    },
  ]);
}
