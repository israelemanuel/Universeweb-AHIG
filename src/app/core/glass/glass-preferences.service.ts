/**
 * AHIG — preferências de tema e acessibilidade (SSR-safe).
 *
 * Centraliza o estado reativo da aplicação:
 *   - `reduceTransparency` — Liquid Glass → superfícies sólidas
 *   - `reduceMotion`       — física/GSAP → estado final imediato
 *   - `colorScheme`        — Light / Dark (com modo `system`)
 *
 * Regras de SSR:
 *   - Nenhum `window.matchMedia` ou `localStorage` é tocado fora do browser.
 *   - Toda leitura de mídia ocorre em `afterNextRender()`.
 *   - No servidor os signals mantêm os defaults (light, sem redução), então o
 *     HTML SSR é determinístico e a hidratação não encontra divergências.
 *   - A sincronização de `data-*` no `<html>` só começa depois do primeiro
 *     render no cliente, evitando mismatch de atributos na hidratação.
 *
 * Persistência é opcional (`GLASS_PREFERENCES_CONFIG.persist`) e usa apenas
 * overrides manuais — preferências do sistema nunca são gravadas.
 */

import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  InjectionToken,
  Injectable,
  NgZone,
  PLATFORM_ID,
  type Signal,
  type WritableSignal,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';

/** Preferência de esquema de cores (inclui seguir o sistema). */
export type AhigColorScheme = 'light' | 'dark' | 'system';

/** Esquema efetivamente aplicado (nunca `system`). */
export type AhigResolvedColorScheme = 'light' | 'dark';

export interface GlassPreferencesConfig {
  /** Persistir overrides manuais em `localStorage` (padrão: `true`). */
  readonly persist?: boolean;
  /** Chave usada no `localStorage`. */
  readonly storageKey?: string;
  /** Esquema inicial antes de qualquer leitura (padrão: `system`). */
  readonly defaultColorScheme?: AhigColorScheme;
  /** Override manual inicial de transparência (padrão: `null` = sistema). */
  readonly defaultReduceTransparency?: boolean | null;
  /** Override manual inicial de movimento (padrão: `null` = sistema). */
  readonly defaultReduceMotion?: boolean | null;
  /** Spotlight na borda habilitado por padrão (padrão: `true`). */
  readonly defaultSpotlight?: boolean;
}

/** Token opcional para configurar o serviço via `providers`. */
export const GLASS_PREFERENCES_CONFIG = new InjectionToken<GlassPreferencesConfig>(
  'AHIG_GLASS_PREFERENCES_CONFIG',
);

export const GLASS_PREFERENCES_STORAGE_KEY = 'ahig.preferences.v1';

interface ResolvedConfig {
  readonly persist: boolean;
  readonly storageKey: string;
  readonly defaultColorScheme: AhigColorScheme;
  readonly defaultReduceTransparency: boolean | null;
  readonly defaultReduceMotion: boolean | null;
  readonly defaultSpotlight: boolean;
}

interface PersistedPreferences {
  readonly colorScheme?: AhigColorScheme;
  readonly reduceTransparency?: boolean | null;
  readonly reduceMotion?: boolean | null;
  readonly spotlight?: boolean;
}

const MEDIA_REDUCED_TRANSPARENCY = '(prefers-reduced-transparency: reduce)';
const MEDIA_REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const MEDIA_DARK = '(prefers-color-scheme: dark)';

function isColorScheme(value: unknown): value is AhigColorScheme {
  return value === 'light' || value === 'dark' || value === 'system';
}

@Injectable({ providedIn: 'root' })
export class GlassPreferencesService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly ngZone = inject(NgZone, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly config: ResolvedConfig = {
    persist: true,
    storageKey: GLASS_PREFERENCES_STORAGE_KEY,
    defaultColorScheme: 'system',
    defaultReduceTransparency: null,
    defaultReduceMotion: null,
    defaultSpotlight: true,
    ...inject(GLASS_PREFERENCES_CONFIG, { optional: true }),
  };

  private readonly isBrowser = isPlatformBrowser(this.platformId);

  // --- Estado do sistema (matchMedia) ---------------------------------------
  private readonly systemReduceTransparency = signal(false);
  private readonly systemReduceMotion = signal(false);
  private readonly systemPrefersDark = signal(false);

  // --- Overrides manuais (persistidos) --------------------------------------
  private readonly manualReduceTransparency = signal<boolean | null>(
    this.config.defaultReduceTransparency,
  );
  private readonly manualReduceMotion = signal<boolean | null>(this.config.defaultReduceMotion);
  private readonly colorSchemePreferenceSignal = signal<AhigColorScheme>(
    this.config.defaultColorScheme,
  );
  private readonly spotlightSignal = signal<boolean>(this.config.defaultSpotlight);

  private readonly readySignal = signal(false);

  // --- Estado público (readonly) --------------------------------------------
  /** Transparência reduzida efetiva (manual OU sistema). */
  readonly reduceTransparency: Signal<boolean> = computed(
    () => this.manualReduceTransparency() ?? this.systemReduceTransparency(),
  );

  /** Movimento reduzido efetivo (manual OU sistema). */
  readonly reduceMotion: Signal<boolean> = computed(
    () => this.manualReduceMotion() ?? this.systemReduceMotion(),
  );

  /** Esquema de cores efetivo (Light/Dark) já resolvido. */
  readonly colorScheme: Signal<AhigResolvedColorScheme> = computed<AhigResolvedColorScheme>(() => {
    const preference = this.colorSchemePreferenceSignal();

    if (preference === 'system') {
      return this.systemPrefersDark() ? 'dark' : 'light';
    }

    return preference;
  });

  /** Preferência declarada, incluindo `system`. */
  readonly colorSchemePreference: Signal<AhigColorScheme> =
    this.colorSchemePreferenceSignal.asReadonly();

  readonly isDark: Signal<boolean> = computed(() => this.colorScheme() === 'dark');

  /** `true` quando o halo spotlight na borda está habilitado. */
  readonly spotlightEnabled: Signal<boolean> = this.spotlightSignal.asReadonly();

  /** `true` depois que o cliente leu matchMedia/storage e sincronizou o DOM. */
  readonly ready: Signal<boolean> = this.readySignal.asReadonly();

  /** `true` quando existe algum override manual ativo (não segue o sistema). */
  readonly hasManualOverrides: Signal<boolean> = computed(
    () =>
      this.manualReduceTransparency() !== null ||
      this.manualReduceMotion() !== null ||
      this.colorSchemePreferenceSignal() !== 'system' ||
      this.spotlightSignal() !== this.config.defaultSpotlight,
  );

  private mediaCleanups: Array<() => void> = [];
  private storageCleanup: (() => void) | null = null;
  private started = false;

  constructor() {
    // Sincroniza os atributos do <html> assim que estivermos prontos no browser.
    effect(() => {
      if (!this.isBrowser || !this.ready()) {
        return;
      }

      this.syncDocument();
    });

    afterNextRender(() => this.start());

    this.destroyRef.onDestroy(() => this.dispose());
  }

  // ---------------------------------------------------------------------------
  // API pública
  // ---------------------------------------------------------------------------

  /** `true` força transparência reduzida; `false` força vidro; `null` = sistema. */
  setReduceTransparency(value: boolean | null): void {
    this.manualReduceTransparency.set(value);
    this.persist();
  }

  /** `true` força movimento reduzido; `false` reabilita; `null` = sistema. */
  setReduceMotion(value: boolean | null): void {
    this.manualReduceMotion.set(value);
    this.persist();
  }

  /** Define a preferência de esquema de cores (`light` | `dark` | `system`). */
  setColorScheme(preference: AhigColorScheme): void {
    this.colorSchemePreferenceSignal.set(preference);
    this.persist();
  }

  /** Alterna Light ↔ Dark (a partir de `system` alterna com base no atual). */
  toggleColorScheme(): void {
    this.setColorScheme(this.colorScheme() === 'dark' ? 'light' : 'dark');
  }

  /** Ativa ou desativa o efeito de spotlight na borda. */
  setSpotlightEnabled(enabled: boolean): void {
    this.spotlightSignal.set(enabled);
    this.persist();
  }

  /** Alterna o efeito de spotlight na borda. */
  toggleSpotlight(): void {
    this.setSpotlightEnabled(!this.spotlightEnabled());
  }

  /** Remove todos os overrides manuais e volta a seguir o sistema. */
  reset(): void {
    this.manualReduceTransparency.set(null);
    this.manualReduceMotion.set(null);
    this.colorSchemePreferenceSignal.set('system');
    this.spotlightSignal.set(this.config.defaultSpotlight);
    this.removePersisted();
  }

  /** Força a reaplicação dos atributos no `<html>`. */
  syncDocument(): void {
    if (!this.isBrowser) {
      return;
    }

    const root = this.document.documentElement;

    // `data-theme` governa a paleta; os demais governam acessibilidade.
    root.setAttribute('data-theme', this.colorScheme());
    root.setAttribute('data-reduce-transparency', String(this.reduceTransparency()));
    root.setAttribute('data-reduce-motion', String(this.reduceMotion()));
    root.setAttribute('data-spotlight', String(this.spotlightEnabled()));
    root.style.colorScheme = this.colorScheme();
  }

  // ---------------------------------------------------------------------------
  // Inicialização client-side
  // ---------------------------------------------------------------------------

  private start(): void {
    if (!this.isBrowser || this.started) {
      return;
    }

    this.started = true;
    this.restore();
    this.bindMediaQueries();
    this.bindStorageSync();
    this.readySignal.set(true);
  }

  private bindMediaQueries(): void {
    this.bindMediaQuery(MEDIA_REDUCED_TRANSPARENCY, this.systemReduceTransparency);
    this.bindMediaQuery(MEDIA_REDUCED_MOTION, this.systemReduceMotion);
    this.bindMediaQuery(MEDIA_DARK, this.systemPrefersDark);
  }

  private bindMediaQuery(query: string, target: WritableSignal<boolean>): void {
    const view = this.document.defaultView;

    if (!view?.matchMedia) {
      return;
    }

    const mediaQuery = view.matchMedia(query);

    // Valor inicial (fora do ciclo de render).
    target.set(mediaQuery.matches);

    const onChange = (event: MediaQueryListEvent): void => {
      target.set(event.matches);
    };

    const subscribe = (): void => {
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', onChange);
      } else {
        // Safari < 14 / navegadores antigos
        mediaQuery.addListener(onChange);
      }
    };

    this.zoneAware(subscribe);

    this.mediaCleanups.push(() => {
      if (typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', onChange);
      } else {
        mediaQuery.removeListener(onChange);
      }
    });
  }

  /**
   * Executa fora do Angular para que mudanças de mídia não disparem
   * change detection global (o estado é propagado por signals).
   * Em apps zoneless `NgZone` é um NoopNgZone e o wrapper é inofensivo.
   */
  private zoneAware(action: () => void): void {
    if (this.ngZone) {
      this.ngZone.runOutsideAngular(action);
      return;
    }

    action();
  }

  // ---------------------------------------------------------------------------
  // Persistência
  // ---------------------------------------------------------------------------

  private restore(): void {
    if (!this.config.persist) {
      return;
    }

    const storage = this.storage();

    if (!storage) {
      return;
    }

    try {
      const raw = storage.getItem(this.config.storageKey);

      if (!raw) {
        return;
      }

      const parsed = JSON.parse(raw) as PersistedPreferences;

      if (isColorScheme(parsed.colorScheme)) {
        this.colorSchemePreferenceSignal.set(parsed.colorScheme);
      }

      if (typeof parsed.reduceTransparency === 'boolean' || parsed.reduceTransparency === null) {
        this.manualReduceTransparency.set(parsed.reduceTransparency ?? null);
      }

      if (typeof parsed.reduceMotion === 'boolean' || parsed.reduceMotion === null) {
        this.manualReduceMotion.set(parsed.reduceMotion ?? null);
      }

      if (typeof parsed.spotlight === 'boolean') {
        this.spotlightSignal.set(parsed.spotlight);
      }
    } catch {
      // Storage bloqueado (modo privado / política) — segue com defaults.
    }
  }

  private persist(): void {
    if (!this.config.persist || !this.isBrowser || !this.started) {
      return;
    }

    const storage = this.storage();

    if (!storage) {
      return;
    }

    const payload: PersistedPreferences = {
      colorScheme: this.colorSchemePreferenceSignal(),
      reduceTransparency: this.manualReduceTransparency(),
      reduceMotion: this.manualReduceMotion(),
      spotlight: this.spotlightSignal(),
    };

    try {
      storage.setItem(this.config.storageKey, JSON.stringify(payload));
    } catch {
      // Quota/privacidade — ignorado de propósito (preferência é acessório).
    }
  }

  private removePersisted(): void {
    const storage = this.storage();

    if (!storage) {
      return;
    }

    try {
      storage.removeItem(this.config.storageKey);
    } catch {
      // Ignorado.
    }
  }

  private storage(): Storage | null {
    if (!this.isBrowser) {
      return null;
    }

    try {
      return this.document.defaultView?.localStorage ?? null;
    } catch {
      return null;
    }
  }

  private bindStorageSync(): void {
    const view = this.document.defaultView;

    if (!view) {
      return;
    }

    const onStorage = (event: StorageEvent): void => {
      if (event.key === this.config.storageKey) {
        this.restore();
      }
    };

    this.zoneAware(() => view.addEventListener('storage', onStorage));
    this.storageCleanup = () => view.removeEventListener('storage', onStorage);
  }

  private dispose(): void {
    for (const cleanup of this.mediaCleanups) {
      cleanup();
    }

    this.mediaCleanups = [];
    this.storageCleanup?.();
    this.storageCleanup = null;
  }
}
