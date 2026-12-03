import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { GsapPresetsService } from '../animations/gsap-presets';
import { GlassPreferencesService, type AhigMotionScope } from './glass-preferences.service';

const DEFAULT_ELASTICITY = 0.16;
const FINE_POINTER_QUERY = '(pointer: fine)';

/**
 * AHIG — `[ahigElastic]`: elasticidade líquida (inspirado em `rdev/liquid-glass-react`).
 *
 * Aplica atração magnética sutil (`x`/`y`) e estiramento direcional preservando
 * área (`scaleX`/`scaleY`) na GPU enquanto o ponteiro interage sobre a superfície,
 * retornando com mola `snappy` no `pointerleave`.
 *
 * Desativa automaticamente quando:
 *  - `GlassPreferencesService.reduceMotion()` está ativo (`prefers-reduced-motion`
 *    ou toggle manual `Reduzir Movimento`);
 *  - o dispositivo usa ponteiro grosso (`pointer: coarse`);
 *  - o valor de entrada é `false` ou `<= 0`.
 */
@Directive({
  selector: '[ahigElastic]',
})
export class ElasticGlassDirective {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly ngZone = inject(NgZone);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly prefs = inject(GlassPreferencesService);
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  /** Fator de elasticidade (0 = desligado, 0.10–0.45 = fluido). */
  readonly ahigElastic = input<number | boolean | string>(DEFAULT_ELASTICITY);

  /** Deslocamento máximo em px em direção ao ponteiro. */
  readonly ahigElasticMaxOffset = input<number>(9);

  /** Intensidade máxima do squash/stretch direcional. */
  readonly ahigElasticMaxStretch = input<number>(0.045);

  /** Escopo usado pelo grau de movimento (`card` é desligado no nível mínimo). */
  readonly scope = input<AhigMotionScope>('control', { alias: 'ahigElasticScope' });

  readonly elasticity = computed(() => {
    const raw = this.ahigElastic();
    if (raw === false || raw === 'false') return 0;
    if (raw === true || raw === '') return DEFAULT_ELASTICITY;
    const numeric = typeof raw === 'number' ? raw : Number(raw);
    return Number.isFinite(numeric) ? Math.max(0, Math.min(0.6, numeric)) : DEFAULT_ELASTICITY;
  });

  readonly active = computed(
    () => this.elasticity() > 0 && this.prefs.motionAllowed(this.scope()),
  );

  private quickX: ((value: number) => void) | null = null;
  private quickY: ((value: number) => void) | null = null;
  private quickScaleX: ((value: number) => void) | null = null;
  private quickScaleY: ((value: number) => void) | null = null;
  private listening = false;
  private finePointer: MediaQueryList | null = null;
  private cachedRect: DOMRect | null = null;
  private frame: number | null = null;
  private pendingClientX = 0;
  private pendingClientY = 0;

  constructor() {
    afterNextRender(() => {
      this.setupQuickSetters();
      this.syncListeners();
    });

    effect(() => {
      const enabled = this.active();
      if (!this.isBrowser) return;

      if (!enabled) {
        this.resetImmediately();
      }
      this.syncListeners();
    });

    this.destroyRef.onDestroy(() => {
      this.teardownListeners();
      this.resetImmediately();
    });
  }

  private setupQuickSetters(): void {
    if (!this.isBrowser || !this.gsapPresets.init()) return;
    const engine = this.gsapPresets.getEngine();
    if (!engine) return;

    const el = this.elementRef.nativeElement;
    this.quickX = engine.quickTo(el, 'x', { duration: 0.22, ease: 'power3.out' });
    this.quickY = engine.quickTo(el, 'y', { duration: 0.22, ease: 'power3.out' });
    this.quickScaleX = engine.quickTo(el, 'scaleX', { duration: 0.22, ease: 'power3.out' });
    this.quickScaleY = engine.quickTo(el, 'scaleY', { duration: 0.22, ease: 'power3.out' });
  }

  private syncListeners(): void {
    if (!this.isBrowser) return;
    if (this.active()) {
      this.attachListeners();
    } else {
      this.teardownListeners();
    }
  }

  private attachListeners(): void {
    if (this.listening) return;
    const el = this.elementRef.nativeElement;
    const view = this.document.defaultView;
    if (view && typeof view.matchMedia === 'function') {
      this.finePointer = view.matchMedia(FINE_POINTER_QUERY);
    }

    this.listening = true;
    this.ngZone.runOutsideAngular(() => {
      el.addEventListener('pointerenter', this.onPointerEnter, { passive: true });
      el.addEventListener('pointermove', this.onPointerMove, { passive: true });
      el.addEventListener('pointerleave', this.onPointerLeave, { passive: true });
      el.addEventListener('pointercancel', this.onPointerLeave, { passive: true });
    });
  }

  private teardownListeners(): void {
    if (!this.listening) return;
    this.listening = false;
    this.cancelPendingFrame();
    this.cachedRect = null;
    const el = this.elementRef.nativeElement;
    this.ngZone.runOutsideAngular(() => {
      el.removeEventListener('pointerenter', this.onPointerEnter);
      el.removeEventListener('pointermove', this.onPointerMove);
      el.removeEventListener('pointerleave', this.onPointerLeave);
      el.removeEventListener('pointercancel', this.onPointerLeave);
    });
  }

  private readonly onPointerEnter = (): void => {
    this.cachedRect = this.elementRef.nativeElement.getBoundingClientRect();
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (event.pointerType === 'touch' || this.finePointer?.matches === false || !this.active()) {
      return;
    }

    this.pendingClientX = event.clientX;
    this.pendingClientY = event.clientY;

    if (this.frame !== null) return;
    const view = this.document.defaultView;
    if (!view) return;

    this.frame = view.requestAnimationFrame(() => {
      this.frame = null;
      this.applyPointerFrame();
    });
  };

  private applyPointerFrame(): void {
    if (!this.active()) return;
    if (!this.quickX) {
      this.setupQuickSetters();
    }

    const rect = this.cachedRect ?? this.elementRef.nativeElement.getBoundingClientRect();
    this.cachedRect = rect;
    if (rect.width <= 0 || rect.height <= 0) return;

    // Coordenadas normalizadas (-1..1) a partir do centro
    const nx = Math.max(-1, Math.min(1, ((this.pendingClientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((this.pendingClientY - rect.top) / rect.height) * 2 - 1));

    const e = this.elasticity();
    const scaleFactor = e / DEFAULT_ELASTICITY;
    const maxOffset = this.ahigElasticMaxOffset() * scaleFactor;
    const maxStretch = this.ahigElasticMaxStretch() * scaleFactor;

    const tx = nx * maxOffset;
    const ty = ny * maxOffset;

    const mag = Math.min(1, Math.hypot(nx, ny));
    const stretch = mag * maxStretch;
    const sx = 1 + (Math.abs(nx) - Math.abs(ny) * 0.45) * stretch;
    const sy = 1 + (Math.abs(ny) - Math.abs(nx) * 0.45) * stretch;

    this.quickX?.(tx);
    this.quickY?.(ty);
    this.quickScaleX?.(sx);
    this.quickScaleY?.(sy);
  }

  private readonly onPointerLeave = (): void => {
    this.cancelPendingFrame();
    this.cachedRect = null;
    if (!this.active()) {
      this.resetImmediately();
      return;
    }

    const el = this.elementRef.nativeElement;
    this.gsapPresets.spring(
      el,
      { x: 0, y: 0, scaleX: 1, scaleY: 1 },
      { spring: 'snappy', duration: 0.52 },
    );
  };

  private cancelPendingFrame(): void {
    if (this.frame !== null) {
      this.document.defaultView?.cancelAnimationFrame(this.frame);
      this.frame = null;
    }
  }

  private resetImmediately(): void {
    if (!this.isBrowser) return;
    const el = this.elementRef.nativeElement;
    const engine = this.gsapPresets.getEngine();
    if (engine) {
      engine.killTweensOf(el);
      engine.set(el, { clearProps: 'x,y,scaleX,scaleY,transform' });
    } else {
      el.style.removeProperty('transform');
    }
  }
}
