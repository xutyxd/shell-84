import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  computed,
  DestroyRef,
  effect,
  EnvironmentProviders,
  inject,
  Injectable,
  InjectionToken,
  makeEnvironmentProviders,
  PLATFORM_ID,
  provideAppInitializer,
  signal,
} from '@angular/core';

/** `system` follows `prefers-color-scheme`; `light` and `dark` force a scheme. */
export type S84ThemeMode = 'system' | 'light' | 'dark';

export interface S84ThemeOptions {
  /** Mode used when nothing was persisted. Defaults to `system`. */
  defaultMode?: S84ThemeMode;
  /** localStorage key used to persist the chosen mode. `null` disables persistence. */
  storageKey?: string | null;
}

export const S84_THEME_OPTIONS = new InjectionToken<S84ThemeOptions>('S84_THEME_OPTIONS');

/**
 * Configures the theme service and applies the stored mode as soon as the app boots.
 *
 *   bootstrapApplication(App, { providers: [provideS84Theme({ defaultMode: 'dark' })] });
 */
export function provideS84Theme(options: S84ThemeOptions = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: S84_THEME_OPTIONS, useValue: options },
    provideAppInitializer(() => void inject(S84Theme)),
  ]);
}

/**
 * Light/dark mode controller. Toggles `.s84-light` / `.s84-dark` on `<html>`;
 * with neither class the page follows the operating system.
 */
@Injectable({ providedIn: 'root' })
export class S84Theme {
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly options = inject(S84_THEME_OPTIONS, { optional: true }) ?? {};
  private readonly storageKey =
    this.options.storageKey === undefined ? 's84-theme' : this.options.storageKey;
  private readonly systemDark = signal(false);

  /** Selected mode. */
  readonly mode = signal<S84ThemeMode>(this.read() ?? this.options.defaultMode ?? 'system');

  /** Scheme actually in use after resolving `system`. */
  readonly scheme = computed(() => {
    const mode = this.mode();
    return mode === 'system' ? (this.systemDark() ? 'dark' : 'light') : mode;
  });

  constructor() {
    const media = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
    if (media) {
      this.systemDark.set(media.matches);
      const listener = (event: MediaQueryListEvent) => this.systemDark.set(event.matches);
      media.addEventListener('change', listener);
      inject(DestroyRef).onDestroy(() => media.removeEventListener('change', listener));
    }

    effect(() => {
      const mode = this.mode();
      const root = this.document.documentElement;
      root.classList.toggle('s84-dark', mode === 'dark');
      root.classList.toggle('s84-light', mode === 'light');
      this.write(mode);
    });
  }

  setMode(mode: S84ThemeMode): void {
    this.mode.set(mode);
  }

  /** Switches to the opposite of the scheme currently on screen. */
  toggle(): void {
    this.mode.set(this.scheme() === 'dark' ? 'light' : 'dark');
  }

  private read(): S84ThemeMode | null {
    if (!this.browser || !this.storageKey) return null;
    try {
      const value = localStorage.getItem(this.storageKey);
      return value === 'light' || value === 'dark' || value === 'system' ? value : null;
    } catch {
      return null;
    }
  }

  private write(mode: S84ThemeMode): void {
    if (!this.browser || !this.storageKey) return;
    try {
      localStorage.setItem(this.storageKey, mode);
    } catch {
      // Storage can be unavailable (private mode, quotas). The mode still applies.
    }
  }
}
