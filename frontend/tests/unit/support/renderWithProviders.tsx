import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import type { LocaleCode } from '@domain/entities/Preferences';
import { WorkspaceProvider } from '@presentation/providers/WorkspaceProvider';

export interface ProviderOptions extends Omit<RenderOptions, 'wrapper'> {
  readonly locale?: LocaleCode;
}

/** Wraps the UI in the same theme, toast and i18n providers that `main.tsx` uses. */
export function createProviderWrapper(locale: LocaleCode = 'tr') {
  return function Providers({ children }: { readonly children: ReactNode }) {
    return <WorkspaceProvider defaultLocale={locale}>{children}</WorkspaceProvider>;
  };
}

export function renderWithProviders(
  ui: ReactElement,
  { locale, ...options }: ProviderOptions = {},
) {
  return render(ui, { wrapper: createProviderWrapper(locale), ...options });
}
