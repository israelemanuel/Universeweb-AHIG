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

/**
 * Grau de movimento do sistema:
 * - `0` — nenhum movimento;
 * - `1` — mínimo: controles, overlays, player, textos, abas e drawers; cards estáticos;
 * - `2` — máximo: movimento em tudo.
 */
export type AhigMotionLevel = 0 | 1 | 2;

/** Escopo de movimento usado por diretivas/componentes. */
export type AhigMotionScope =
  | 'control'
  | 'overlay'
  | 'player'
  | 'text'
  | 'tab'
  | 'drawer'
  | 'card'
  | 'other';

export interface AhigMotionLevelOption {
  readonly value: AhigMotionLevel;
  readonly label: string;
  readonly description: string;
}

export const AHIG_MOTION_LEVELS: readonly AhigMotionLevelOption[] = Object.freeze([
  {
    value: 0,
    label: 'Nenhum',
    description: 'Remove todo o movimento e a física; estados mudam instantaneamente.',
  },
  {
    value: 1,
    label: 'Mínimo',
    description: 'Botões, overlays, player, textos, abas e drawers. Cards ficam estáticos.',
  },
  {
    value: 2,
    label: 'Máximo',
    description: 'Movimento em tudo, inclusive nos cards.',
  },
]);

/**
 * Grau do efeito de vidro:
 * - `0` — flat: sem blur/refração;
 * - `1` — seletivo: vidro em botões, overlays, tabs e thumbs; cards só com blur;
 * - `2` — completo: vidro em tudo.
 */
export type AhigGlassLevel = 0 | 1 | 2;

export interface AhigGlassLevelOption {
  readonly value: AhigGlassLevel;
  readonly label: string;
  readonly description: string;
}

export const AHIG_GLASS_LEVELS: readonly AhigGlassLevelOption[] = Object.freeze([
  {
    value: 0,
    label: 'Flat',
    description: 'Remove blur, refração e spotlight dos vidros.',
  },
  {
    value: 1,
    label: 'Seletivo',
    description: 'Vidro completo em botões, overlays, tabs e thumbs; cards apenas com blur.',
  },
  {
    value: 2,
    label: 'Completo',
    description: 'Vidro com refração em todas as superfícies, inclusive cards.',
  },
]);

const MINIMAL_MOTION_SCOPES: ReadonlySet<AhigMotionScope> = new Set([
  'control',
  'overlay',
  'player',
  'text',
  'tab',
  'drawer',
]);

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
  /** Nível inicial de movimento (padrão: segue o sistema, 0 ou 2). */
  readonly defaultMotionLevel?: AhigMotionLevel | null;
  /** Nível inicial do efeito de vidro (padrão: 2). */
  readonly defaultGlassLevel?: AhigGlassLevel;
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
  readonly defaultMotionLevel: AhigMotionLevel | null;
  readonly defaultGlassLevel: AhigGlassLevel;
  readonly defaultSpotlight: boolean;
}

interface PersistedPreferences {
  readonly colorScheme?: AhigColorScheme;
  readonly reduceTransparency?: boolean | null;
  readonly reduceMotion?: boolean | null;
  readonly motionLevel?: AhigMotionLevel | null;
  readonly glassLevel?: AhigGlassLevel;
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
    defaultMotionLevel: null,
    defaultGlassLevel: 1,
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
  private readonly manualMotionLevel = signal<AhigMotionLevel | null>(
    this.config.defaultMotionLevel ?? (this.config.defaultReduceMotion === true ? 0 : null),
  );
  private readonly colorSchemePreferenceSignal = signal<AhigColorScheme>(
    this.config.defaultColorScheme,
  );
  private readonly spotlightSignal = signal<boolean>(this.config.defaultSpotlight);
  private readonly manualGlassLevel = signal<AhigGlassLevel | null>(null);

  private readonly readySignal = signal(false);

  // --- Estado público (readonly) --------------------------------------------
  /** Transparência reduzida efetiva (manual OU sistema). */
  readonly reduceTransparency: Signal<boolean> = computed(() => {
    const manual = this.manualReduceTransparency();
    if (manual !== null) return manual;
    const manualLevel = this.manualGlassLevel();
    if (manualLevel !== null) return manualLevel === 0;
    return this.systemReduceTransparency();
  });

  /**
   * Nível efetivo de movimento (manual ou sistema). No sistema com
   * `prefers-reduced-motion`, o default é `0`; um override manual pode
   * escolher `1`/`2` explicitamente.
   */
  readonly motionLevel: Signal<AhigMotionLevel> = computed(() => {
    const manual = this.manualMotionLevel();
    if (manual !== null) return manual;
    return this.systemReduceMotion() ? 0 : 2;
  });

  /** Compatibilidade: `true` somente quando o nível efetivo é `0`. */
  readonly reduceMotion: Signal<boolean> = computed(() => this.motionLevel() === 0);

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

  /** Grau efetivo do efeito de vidro. */
  readonly glassLevel: Signal<AhigGlassLevel> = computed(() => {
    if (this.manualReduceTransparency() === true) return 0;
    const manual = this.manualGlassLevel();
    if (manual !== null) return manual;
    return this.systemReduceTransparency() ? 0 : this.config.defaultGlassLevel;
  });

  /** `true` depois que o cliente leu matchMedia/storage e sincronizou o DOM. */
  readonly ready: Signal<boolean> = this.readySignal.asReadonly();

  /** `true` quando existe algum override manual ativo (não segue o sistema). */
  readonly hasManualOverrides: Signal<boolean> = computed(
    () =>
      this.manualReduceTransparency() !== null ||
      this.manualMotionLevel() !== null ||
      this.colorSchemePreferenceSignal() !== 'system' ||
      this.spotlightSignal() !== this.config.defaultSpotlight ||
      this.manualGlassLevel() !== null,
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

  /** Define o grau de movimento (0–2). */
  setMotionLevel(value: AhigMotionLevel): void {
    const next = Math.min(2, Math.max(0, Math.trunc(value))) as AhigMotionLevel;
    this.manualMotionLevel.set(next);
    this.persist();
  }

  /** Compatibilidade: mapeia `true` → 0 e `false` → 2; `null` = sistema. */
  setReduceMotion(value: boolean | null): void {
    this.manualMotionLevel.set(value === null ? null : value ? 0 : 2);
    this.persist();
  }

  /** Permite movimento neste escopo no nível atual. */
  motionAllowed(scope: AhigMotionScope = 'control'): boolean {
    const level = this.motionLevel();
    if (level === 0) return false;
    if (level === 2) return true;
    return MINIMAL_MOTION_SCOPES.has(scope);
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

  /** Define o grau do efeito de vidro (0 flat, 1 seletivo, 2 completo). */
  setGlassLevel(level: AhigGlassLevel): void {
    const next = Math.min(2, Math.max(0, Math.trunc(level))) as AhigGlassLevel;
    this.manualGlassLevel.set(next);
    this.manualReduceTransparency.set(null);
    this.persist();
  }

  /** Remove todos os overrides manuais e volta a seguir o sistema. */
  reset(): void {
    this.manualReduceTransparency.set(null);
    this.manualMotionLevel.set(null);
    this.colorSchemePreferenceSignal.set('system');
    this.spotlightSignal.set(this.config.defaultSpotlight);
    this.manualGlassLevel.set(null);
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
    root.setAttribute('data-motion-level', String(this.motionLevel()));
    root.setAttribute('data-glass-level', String(this.glassLevel()));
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

      if (parsed.motionLevel === 0 || parsed.motionLevel === 1 || parsed.motionLevel === 2) {
        this.manualMotionLevel.set(parsed.motionLevel);
      } else if (typeof parsed.reduceMotion === 'boolean' || parsed.reduceMotion === null) {
        // Migração das versões anteriores (sem grau de movimento).
        this.manualMotionLevel.set(parsed.reduceMotion === null ? null : parsed.reduceMotion ? 0 : 2);
      }

      if (typeof parsed.spotlight === 'boolean') {
        this.spotlightSignal.set(parsed.spotlight);
      }

      if (parsed.glassLevel === 0 || parsed.glassLevel === 1 || parsed.glassLevel === 2) {
        this.manualGlassLevel.set(parsed.glassLevel);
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
      motionLevel: this.manualMotionLevel(),
      glassLevel: this.manualGlassLevel() ?? undefined,
      reduceMotion: this.reduceMotion(),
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
