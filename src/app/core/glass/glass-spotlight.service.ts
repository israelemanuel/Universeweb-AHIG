/**
 * AHIG — Spotlight de borda (Fresnel rim light interativo).
 *
 * Responsabilidades:
 *  - Rastrear o ponteiro UMA vez por documento (listeners passivos fora do
 *    Angular) e distribuir as coordenadas para os hosts registrados.
 *  - Escrever `--ahig-px` / `--ahig-py` apenas dentro de `requestAnimationFrame`,
 *    sem disparar change detection (README §2).
 *  - Ativar-se somente em `@media (pointer: fine)` (mouse/trackpad).
 *  - Em `pointer: coarse` (toque), aplicar um pulso especular curto no
 *    `pointerdown` via `data-ahig-spotlight-pulse`.
 *
 * Toda a API é SSR-safe: no servidor `register()` devolve um handle no-op e
 * nenhum listener é criado.
 */

import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Injectable,
  NgZone,
  PLATFORM_ID,
  RendererFactory2,
  effect,
  inject,
} from '@angular/core';
import { GlassPreferencesService } from './glass-preferences.service';

export interface GlassSpotlightOptions {
  /** Raio do halo em px (padrão: 180). */
  readonly radius?: number;
  /** Intensidade/opacidade final do halo (0–1, padrão: 1). */
  readonly intensity?: number;
  /** Cor do brilho; `null` mantém `--ahig-glass-highlight`. */
  readonly color?: string | null;
}

export interface GlassSpotlightHandle {
  readonly element: HTMLElement;
  update(options: GlassSpotlightOptions): void;
  destroy(): void;
}

interface SpotlightTarget {
  readonly element: HTMLElement;
  radius: number;
  intensity: number;
  color: string | null;
  active: boolean;
  pulseTimer: number | null;
  lastPx: string;
  lastPy: string;
}

const DEFAULT_RADIUS = 180;
const DEFAULT_INTENSITY = 1;
const PULSE_DURATION_MS = 700;
const FINE_POINTER_QUERY = '(pointer: fine)';
const COARSE_POINTER_QUERY = '(pointer: coarse)';

@Injectable({ providedIn: 'root' })
export class GlassSpotlightService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly ngZone = inject(NgZone, { optional: true });
  private readonly renderer = inject(RendererFactory2).createRenderer(null, null);
  private readonly destroyRef = inject(DestroyRef);
  private readonly prefs = inject(GlassPreferencesService);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly targets = new Map<HTMLElement, SpotlightTarget>();

  private finePointer: MediaQueryList | null = null;
  private coarsePointer: MediaQueryList | null = null;

  private listening = false;
  private frame: number | null = null;
  private pointerX = 0;
  private pointerY = 0;

  constructor() {
    effect(() => {
      if (!this.isBrowser) {
        return;
      }

      if (!this.prefs.spotlightEnabled()) {
        this.deactivateAll();
        this.stopListening();
        return;
      }

      if (this.targets.size > 0) {
        this.ensureListening();
      }
    });

    this.destroyRef.onDestroy(() => this.dispose());
  }

  /** `true` apenas no browser (útil para guardas de template). */
  get available(): boolean {
    return this.isBrowser;
  }

  /**
   * Registra um host para receber o spotlight.
   * No servidor devolve um handle inerte — componentes não precisam de guarda.
   */
  register(element: HTMLElement, options: GlassSpotlightOptions = {}): GlassSpotlightHandle {
    if (!this.isBrowser) {
      return {
        element,
        update: (): void => undefined,
        destroy: (): void => undefined,
      };
    }

    const target: SpotlightTarget = {
      element,
      radius: this.normalizeRadius(options.radius),
      intensity: this.normalizeIntensity(options.intensity),
      color: options.color ?? null,
      active: false,
      pulseTimer: null,
      lastPx: '',
      lastPy: '',
    };

    this.targets.set(element, target);
    this.applyStaticVariables(target);
    this.ensureListening();

    return {
      element,
      update: (next: GlassSpotlightOptions): void => this.updateTarget(element, next),
      destroy: (): void => this.unregister(element),
    };
  }

  // ---------------------------------------------------------------------------
  // Ciclo de vida dos hosts
  // ---------------------------------------------------------------------------

  private updateTarget(element: HTMLElement, options: GlassSpotlightOptions): void {
    const target = this.targets.get(element);

    if (!target) {
      return;
    }

    if (options.radius !== undefined) {
      target.radius = this.normalizeRadius(options.radius);
    }

    if (options.intensity !== undefined) {
      target.intensity = this.normalizeIntensity(options.intensity);
    }

    if (options.color !== undefined) {
      target.color = options.color;
    }

    this.applyStaticVariables(target);
  }

  private unregister(element: HTMLElement): void {
    const target = this.targets.get(element);

    if (!target) {
      return;
    }

    if (target.pulseTimer !== null) {
      this.document.defaultView?.clearTimeout(target.pulseTimer);
    }

    this.renderer.removeAttribute(element, 'data-ahig-spotlight-active');
    this.renderer.removeAttribute(element, 'data-ahig-spotlight-pulse');
    this.renderer.removeStyle(element, '--ahig-px');
    this.renderer.removeStyle(element, '--ahig-py');
    this.renderer.removeStyle(element, '--ahig-spotlight-radius');
    this.renderer.removeStyle(element, '--ahig-spotlight-intensity');
    this.renderer.removeStyle(element, '--ahig-spotlight-color');

    this.targets.delete(element);

    if (this.targets.size === 0) {
      this.stopListening();
    }
  }

  private applyStaticVariables(target: SpotlightTarget): void {
    this.renderer.setStyle(target.element, '--ahig-spotlight-radius', `${target.radius}px`);
    this.renderer.setStyle(target.element, '--ahig-spotlight-intensity', String(target.intensity));

    if (target.color) {
      this.renderer.setStyle(target.element, '--ahig-spotlight-color', target.color);
    } else {
      this.renderer.removeStyle(target.element, '--ahig-spotlight-color');
    }
  }

  // ---------------------------------------------------------------------------
  // Listeners globais (fora do Angular)
  // ---------------------------------------------------------------------------

  private ensureListening(): void {
    if (this.listening || !this.prefs.spotlightEnabled()) {
      return;
    }

    const view = this.document.defaultView;

    if (!view) {
      return;
    }

    this.listening = true;

    if (typeof view.matchMedia === 'function') {
      this.finePointer = view.matchMedia(FINE_POINTER_QUERY);
      this.coarsePointer = view.matchMedia(COARSE_POINTER_QUERY);
    }

    this.zoneAware(() => {
      view.addEventListener('pointermove', this.onPointerMove, { passive: true });
      view.addEventListener('pointerdown', this.onPointerDown, { passive: true });
      view.addEventListener('pointerout', this.onPointerOut, { passive: true });
      view.addEventListener('blur', this.onWindowBlur);
    });
  }

  private stopListening(): void {
    if (!this.listening) {
      return;
    }

    const view = this.document.defaultView;
    this.listening = false;

    if (this.frame !== null && view) {
      view.cancelAnimationFrame(this.frame);
      this.frame = null;
    }

    if (!view) {
      return;
    }

    this.zoneAware(() => {
      view.removeEventListener('pointermove', this.onPointerMove);
      view.removeEventListener('pointerdown', this.onPointerDown);
      view.removeEventListener('pointerout', this.onPointerOut);
      view.removeEventListener('blur', this.onWindowBlur);
    });
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    // Desktop apenas; touch tem fallback de pulso.
    if (!this.prefs.spotlightEnabled() || event.pointerType === 'touch' || !this.isFinePointer()) {
      return;
    }

    this.pointerX = event.clientX;
    this.pointerY = event.clientY;
    this.scheduleFrame();
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (!this.prefs.spotlightEnabled()) {
      return;
    }

    const coarse = event.pointerType === 'touch' || this.isCoarsePointer();

    if (!coarse) {
      this.pointerX = event.clientX;
      this.pointerY = event.clientY;
      this.scheduleFrame();
      return;
    }

    for (const target of this.targets.values()) {
      const rect = target.element.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (inside) {
        this.triggerPulse(target, event.clientX - rect.left, event.clientY - rect.top);
      }
    }
  };

  private readonly onPointerOut = (event: PointerEvent): void => {
    // `relatedTarget === null` significa que o ponteiro saiu da janela.
    if (event.relatedTarget === null) {
      this.deactivateAll();
    }
  };

  private readonly onWindowBlur = (): void => {
    this.deactivateAll();
  };

  private scheduleFrame(): void {
    if (this.frame !== null) {
      return;
    }

    const view = this.document.defaultView;

    if (!view) {
      return;
    }

    this.frame = view.requestAnimationFrame(() => {
      this.frame = null;
      this.flush();
    });
  }

  /**
   * Escreve as CSS vars de todos os hosts em um único frame:
   * Pass 1 lê todos os `getBoundingClientRect()` (sem interleaving);
   * Pass 2 aplica somente os writes necessários (evita forced reflows).
   */
  private flush(): void {
    const writes: Array<{ target: SpotlightTarget; active: boolean; px: number; py: number }> = [];

    for (const target of this.targets.values()) {
      const rect = target.element.getBoundingClientRect();

      if (rect.width === 0 || rect.height === 0) {
        continue;
      }

      const margin = target.radius;
      const withinX = this.pointerX >= rect.left - margin && this.pointerX <= rect.right + margin;
      const withinY = this.pointerY >= rect.top - margin && this.pointerY <= rect.bottom + margin;

      writes.push({
        target,
        active: withinX && withinY,
        px: this.pointerX - rect.left,
        py: this.pointerY - rect.top,
      });
    }

    for (const item of writes) {
      const { target, active, px, py } = item;

      if (!active) {
        this.setActive(target, false);
        continue;
      }

      const pxVal = `${px.toFixed(2)}px`;
      const pyVal = `${py.toFixed(2)}px`;

      if (pxVal !== target.lastPx || pyVal !== target.lastPy) {
        target.lastPx = pxVal;
        target.lastPy = pyVal;
        target.element.style.setProperty('--ahig-px', pxVal);
        target.element.style.setProperty('--ahig-py', pyVal);
      }

      this.setActive(target, true);
    }
  }

  private triggerPulse(target: SpotlightTarget, x: number, y: number): void {
    const view = this.document.defaultView;

    this.renderer.setStyle(target.element, '--ahig-px', `${x.toFixed(2)}px`);
    this.renderer.setStyle(target.element, '--ahig-py', `${y.toFixed(2)}px`);
    this.renderer.setAttribute(target.element, 'data-ahig-spotlight-active', 'true');
    this.renderer.setAttribute(target.element, 'data-ahig-spotlight-pulse', 'true');

    if (target.pulseTimer !== null) {
      view?.clearTimeout(target.pulseTimer);
    }

    target.pulseTimer = view
      ? view.setTimeout(() => {
          target.pulseTimer = null;
          this.renderer.removeAttribute(target.element, 'data-ahig-spotlight-pulse');
          this.setActive(target, false);
        }, PULSE_DURATION_MS)
      : null;
  }

  private setActive(target: SpotlightTarget, active: boolean): void {
    if (target.active === active) {
      return;
    }

    target.active = active;

    if (active) {
      this.renderer.setAttribute(target.element, 'data-ahig-spotlight-active', 'true');
      return;
    }

    this.renderer.removeAttribute(target.element, 'data-ahig-spotlight-active');
  }

  private deactivateAll(): void {
    for (const target of this.targets.values()) {
      this.setActive(target, false);
    }
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  private isFinePointer(): boolean {
    return this.finePointer?.matches ?? true;
  }

  private isCoarsePointer(): boolean {
    return this.coarsePointer?.matches ?? false;
  }

  private normalizeRadius(radius: number | undefined): number {
    if (radius === undefined || !Number.isFinite(radius)) {
      return DEFAULT_RADIUS;
    }

    return Math.max(0, radius);
  }

  private normalizeIntensity(intensity: number | undefined): number {
    if (intensity === undefined || !Number.isFinite(intensity)) {
      return DEFAULT_INTENSITY;
    }

    return Math.max(0, Math.min(1, intensity));
  }

  private zoneAware(action: () => void): void {
    if (this.ngZone) {
      this.ngZone.runOutsideAngular(action);
      return;
    }

    action();
  }

  private dispose(): void {
    for (const target of [...this.targets.values()]) {
      this.unregister(target.element);
    }

    this.stopListening();
  }
}
