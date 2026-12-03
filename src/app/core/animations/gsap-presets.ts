/**
 * AHIG — presets de animação GSAP (Spring, Stagger, Flip) com contrato SSR.
 *
 * Regras (README §5):
 *  - GSAP só é inicializado no cliente (`isPlatformBrowser` + `afterNextRender`).
 *  - `Flip` é registrado uma única vez.
 *  - Todo tween/timeline vive dentro de um `gsap.context()` — `revert()` restaura
 *    os estilos inline originais e evita lixo entre navegações.
 *  - `will-change` é aplicado SOMENTE durante a animação e removido ao final
 *    (`clearProps: 'willChange'`), preservando VRAM.
 *  - `reduceMotion` → nenhuma física: o estado final é aplicado imediatamente.
 *  - Animar apenas `transform`/`opacity` (compositor). Nunca `width/height/top`.
 */

import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Injectable,
  PLATFORM_ID,
  type Signal,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { GlassPreferencesService } from '../glass/glass-preferences.service';

// -----------------------------------------------------------------------------
// Constantes de movimento (espelham `_tokens.scss`)
// -----------------------------------------------------------------------------

/** Curva ease-out firme usada em entradas e micro-interações. */
export const AHIG_EASE_OUT = 'power3.out';

/** Curva elástica de mola usada pelo motor principal. */
export const AHIG_EASE_SPRING = 'elastic.out(1, 0.62)';

/** Durações canônicas em segundos (GSAP trabalha em segundos). */
export const AHIG_DURATION = Object.freeze({
  instant: 0.09,
  fast: 0.16,
  base: 0.24,
  slow: 0.34,
  slower: 0.5,
});

export type AhigSpringName = 'micro' | 'snappy' | 'gentle' | 'bouncy';

export interface AhigSpringDefinition {
  readonly ease: string;
  readonly duration: number;
  readonly description: string;
}

/** Molas AHIG — resposta imediata (curta) até elástica (expressiva). */
export const AHIG_SPRINGS: Readonly<Record<AhigSpringName, AhigSpringDefinition>> = Object.freeze({
  micro: {
    ease: 'power3.out',
    duration: 0.18,
    description: 'Feedback de toque/clique: sem overshoot.',
  },
  snappy: {
    ease: 'elastic.out(1, 0.62)',
    duration: 0.55,
    description: 'Padrão AHIG: overshoot curto e firme.',
  },
  gentle: {
    ease: 'elastic.out(1, 0.78)',
    duration: 0.75,
    description: 'Transições de layout e morphing suave.',
  },
  bouncy: {
    ease: 'elastic.out(1, 0.42)',
    duration: 0.8,
    description: 'Dock/tab bar: elasticidade evidente.',
  },
});

export interface AhigStaggerDefinition {
  /** Intervalo entre itens (s) — ritmo Apple: 0.02–0.04. */
  readonly each: number;
  /** Origem do stagger. */
  readonly from: 'start' | 'end' | 'center' | 'edges' | 'random';
  /** Deslocamento vertical inicial (px) — sutil: 8–12. */
  readonly y: number;
  /** Opacidade inicial. */
  readonly opacity: number;
  readonly duration: number;
  readonly ease: string;
}

/** Ritmo de stagger padrão (README §5: 0.02s–0.04s por item). */
export const AHIG_STAGGER: AhigStaggerDefinition = Object.freeze({
  each: 0.03,
  from: 'start',
  y: 10,
  opacity: 0,
  duration: 0.42,
  ease: AHIG_EASE_OUT,
});

// -----------------------------------------------------------------------------
// Tipos públicos
// -----------------------------------------------------------------------------

export interface AhigMotionOptions {
  /** Mola nomeada (ignorada se `ease`/`duration` forem explícitos). */
  readonly spring?: AhigSpringName;
  /** Sobrescreve a duração da mola (segundos). */
  readonly duration?: number;
  /** Sobrescreve a curva. */
  readonly ease?: string;
  /** Atraso inicial (segundos). */
  readonly delay?: number;
  /** Escopo do `gsap.context()` (elemento raiz da animação). */
  readonly scope?: Element | string | null;
  /** `true` aplica `will-change` temporário (padrão: detectado pelo tween). */
  readonly willChange?: boolean;
  /** `true` anima mesmo com `reduceMotion` (use com cautela). */
  readonly allowReducedMotion?: boolean;
}

export interface AhigStaggerOptions extends AhigMotionOptions {
  /** `from` (entrada) ou `to` (saída) — padrão `from`. */
  readonly direction?: 'from' | 'to';
  /** Intervalo entre itens (s). */
  readonly each?: number;
  /** Duração total distribuída (substitui `each`). */
  readonly amount?: number;
  /** Origem do stagger. */
  readonly from?: AhigStaggerDefinition['from'];
  /** Deslocamento vertical inicial (px). */
  readonly y?: number;
  /** Deslocamento horizontal inicial (px). */
  readonly x?: number;
  /** Escala inicial. */
  readonly scale?: number;
  /** Opacidade inicial (`from`) ou final (`to`). */
  readonly opacity?: number;
}

/**
 * Handle de uma animação AHIG. `revert()` restaura os estilos inline originais
 * (inclusive `will-change`) e é o método recomendado no `DestroyRef`.
 */
export interface AhigAnimation {
  readonly animation: gsap.core.Tween | gsap.core.Timeline | null;
  readonly context: gsap.Context | null;
  kill(): void;
  revert(): void;
}

const NO_ANIMATION: AhigAnimation = Object.freeze({
  animation: null,
  context: null,
  kill: (): void => undefined,
  revert: (): void => undefined,
});

/** Propriedades de controle que não devem ser aplicadas como estado final. */
const CONTROL_TWEEN_KEYS: ReadonlySet<string> = new Set([
  'duration',
  'delay',
  'ease',
  'stagger',
  'repeat',
  'repeatDelay',
  'yoyo',
  'yoyoEase',
  'paused',
  'immediateRender',
  'overwrite',
  'onStart',
  'onUpdate',
  'onComplete',
  'onInterrupt',
  'onRepeat',
  'onReverseComplete',
  'clearProps',
  'willChange',
  'force3D',
  'flipScope',
]);

const TRANSFORM_KEYS = [
  'x',
  'y',
  'xPercent',
  'yPercent',
  'scale',
  'scaleX',
  'scaleY',
  'rotation',
  'rotate',
  'skewX',
  'skewY',
  'transform',
] as const;

@Injectable({ providedIn: 'root' })
export class GsapPresetsService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly preferences = inject(GlassPreferencesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly contexts = new Set<gsap.Context>();
  private readonly readySignal = signal(false);
  private initialized = false;

  /** `true` após o registro de plugins no cliente. */
  readonly ready: Signal<boolean> = this.readySignal.asReadonly();

  /** Espelha a preferência de movimento reduzido. */
  readonly reduceMotion: Signal<boolean> = this.preferences.reduceMotion;

  /** `true` quando há um motor de animação ativo (cliente + sem reduce-motion). */
  readonly animated: Signal<boolean> = computed(() => this.readySignal() && !this.reduceMotion());

  constructor() {
    if (this.isBrowser) {
      afterNextRender(() => this.init());
    }

    this.destroyRef.onDestroy(() => this.dispose());
  }

  /**
   * Inicializa o GSAP no cliente. Idempotente e seguro para SSR.
   * @returns `true` se o motor está disponível após a chamada.
   */
  init(): boolean {
    if (!this.isBrowser) {
      return false;
    }

    if (this.initialized) {
      return true;
    }

    this.initialized = true;
    gsap.registerPlugin(Flip);
    gsap.ticker.lagSmoothing(500, 33);
    this.readySignal.set(true);

    return true;
  }

  /** Expõe a instância do GSAP somente no cliente (nunca no SSR). */
  getEngine(): typeof gsap | null {
    return this.isBrowser && this.initialized ? gsap : null;
  }

  /**
   * Cria um `gsap.context()` com escopo. Use para orquestrar timelines próprias:
   * o contexto é revertido no destroy do app e pode ser revertido manualmente.
   */
  context(scope: Element | string | null, fn: (context: gsap.Context) => void): gsap.Context | null {
    if (!this.isAnimatable()) {
      return null;
    }

    const context = gsap.context(fn, scope ?? undefined);
    this.contexts.add(context);

    return context;
  }

  /** Entrada com mola (equivalente a `gsap.to` com easing AHIG). */
  spring(
    targets: gsap.TweenTarget,
    vars: gsap.TweenVars,
    options: AhigMotionOptions = {},
  ): AhigAnimation {
    const spring = AHIG_SPRINGS[options.spring ?? 'snappy'];

    return this.animate('to', targets, vars, {
      ...options,
      duration: options.duration ?? spring.duration,
      ease: options.ease ?? spring.ease,
    });
  }

  /**
   * Stagger AHIG para listas/menus/toolbars.
   * - `direction: 'from'` (padrão): entrada, respeita `y`/`opacity`.
   * - `direction: 'to'`: saída.
   * Em `reduceMotion`, a entrada é ignorada e a saída aplica o estado final.
   */
  stagger(
    targets: gsap.TweenTarget,
    vars: gsap.TweenVars,
    options: AhigStaggerOptions = {},
  ): AhigAnimation {
    const direction = options.direction ?? 'from';
    const staggerVars: gsap.StaggerVars = {
      ...(typeof vars.stagger === 'object' && vars.stagger !== null ? vars.stagger : {}),
      each: options.each ?? AHIG_STAGGER.each,
      from: options.from ?? AHIG_STAGGER.from,
      ...(options.amount !== undefined ? { amount: options.amount } : {}),
    };

    const baseVars: gsap.TweenVars = {
      y: options.y ?? AHIG_STAGGER.y,
      opacity: options.opacity ?? AHIG_STAGGER.opacity,
      ...(options.x !== undefined ? { x: options.x } : {}),
      ...(options.scale !== undefined ? { scale: options.scale } : {}),
      ...vars,
      stagger: staggerVars,
    };

    return this.animate(direction, targets, baseVars, {
      ...options,
      duration: options.duration ?? AHIG_STAGGER.duration,
      ease: options.ease ?? AHIG_STAGGER.ease,
    });
  }

  /** Tween `to` sem física de mola (curva ease-out AHIG). */
  to(targets: gsap.TweenTarget, vars: gsap.TweenVars, options: AhigMotionOptions = {}): AhigAnimation {
    return this.animate('to', targets, vars, {
      ...options,
      duration: options.duration ?? AHIG_DURATION.base,
      ease: options.ease ?? AHIG_EASE_OUT,
    });
  }

  /** Tween `from` sem física de mola (entrada declarativa). */
  from(
    targets: gsap.TweenTarget,
    vars: gsap.TweenVars,
    options: AhigMotionOptions = {},
  ): AhigAnimation {
    return this.animate('from', targets, vars, {
      ...options,
      duration: options.duration ?? AHIG_DURATION.base,
      ease: options.ease ?? AHIG_EASE_OUT,
    });
  }

  // ---------------------------------------------------------------------------
  // GSAP Flip — transições compartilhadas de layout
  // ---------------------------------------------------------------------------

  /** Captura o estado atual (posição/tamanho) para um Flip posterior. */
  captureFlip(targets: gsap.DOMTarget, vars?: Flip.FlipStateVars | string): Flip.FlipState | null {
    if (!this.isAnimatable()) {
      return null;
    }

    return Flip.getState(targets, vars);
  }

  /**
   * Anima do estado capturado até o layout atual (Flip.from).
   * Em `reduceMotion`, o layout final já está no DOM e nada é animado.
   */
  flipFrom(
    state: Flip.FlipState | null,
    vars: Flip.FromToVars = {},
    options: AhigMotionOptions = {},
  ): AhigAnimation {
    if (!state || !this.isAnimatable()) {
      return NO_ANIMATION;
    }

    if (this.reduceMotion() && !options.allowReducedMotion) {
      return NO_ANIMATION;
    }

    const userOnComplete = vars.onComplete;
    // Holder evita o narrowing incorreto do TS (atribuição dentro do contexto).
    const holder: { timeline: gsap.core.Timeline | null } = { timeline: null };
    const context = gsap.context(
      () => {
        holder.timeline = Flip.from(state, {
          duration: options.duration ?? AHIG_DURATION.slower,
          ease: options.ease ?? AHIG_EASE_SPRING,
          ...(options.delay ? { delay: options.delay } : {}),
          ...vars,
        });
      },
      options.scope ?? undefined,
    );

    this.contexts.add(context);

    const timeline = holder.timeline;

    if (timeline) {
      timeline.eventCallback('onComplete', (): void => {
        if (typeof userOnComplete === 'function') {
          userOnComplete();
        }
        this.contexts.delete(context);
      });
    }

    return this.wrap(timeline, context);
  }

  /** Remove `will-change` de alvos que saíram de uma animação. */
  clearWillChange(targets: gsap.TweenTarget): void {
    if (!this.isAnimatable()) {
      return;
    }

    gsap.set(targets, { clearProps: 'willChange' });
  }

  /** Mata tweens/timelines ativos dos alvos (sem reverter estilos). */
  kill(targets: gsap.TweenTarget): void {
    if (!this.isBrowser) {
      return;
    }

    gsap.killTweensOf(targets);
  }

  /** Reverte todos os contextos criados e limpa o registro. */
  dispose(): void {
    for (const context of this.contexts) {
      context.revert();
    }

    this.contexts.clear();
  }

  // ---------------------------------------------------------------------------
  // Internals
  // ---------------------------------------------------------------------------

  private isAnimatable(): boolean {
    return this.isBrowser && this.initialized;
  }

  private animate(
    kind: 'from' | 'to',
    targets: gsap.TweenTarget,
    vars: gsap.TweenVars,
    options: AhigMotionOptions,
  ): AhigAnimation {
    if (!this.isAnimatable() || targets === null || targets === undefined) {
      return NO_ANIMATION;
    }

    if (this.reduceMotion() && !options.allowReducedMotion) {
      // Sem física: `to` salta para o estado final; `from` não toca no DOM.
      if (kind === 'to') {
        this.applyFinalState(targets, vars);
      }

      return NO_ANIMATION;
    }

    const willChange =
      options.willChange === false
        ? null
        : options.willChange === true
          ? (this.detectWillChange(vars) ?? 'transform, opacity')
          : this.detectWillChange(vars);
    const userOnComplete = vars.onComplete;
    const userOnInterrupt = vars.onInterrupt;

    // Libera a referência do contexto quando a animação termina. O contexto
    // continua no handle devolvido (para `revert()`), mas deixa de ser retido
    // pelo serviço — evita acúmulo de contextos em sessões longas.
    let context: gsap.Context | null = null;
    const release = (): void => {
      if (context) {
        this.contexts.delete(context);
      }
    };

    const tweenVars: gsap.TweenVars = {
      ...vars,
      force3D: true,
      ...(willChange ? { willChange } : {}),
      ...(willChange ? { clearProps: this.mergeClearProps(vars['clearProps']) } : {}),
      ...(options.delay !== undefined ? { delay: options.delay } : {}),
      onComplete: (...args: unknown[]): void => {
        if (typeof userOnComplete === 'function') {
          userOnComplete(...args);
        }
        release();
      },
      onInterrupt: (...args: unknown[]): void => {
        if (typeof userOnInterrupt === 'function') {
          userOnInterrupt(...args);
        }
        release();
      },
    };

    if (options.duration !== undefined) {
      tweenVars['duration'] = options.duration;
    }

    if (options.ease !== undefined) {
      tweenVars['ease'] = options.ease;
    }

    let tween: gsap.core.Tween | null = null;
    context = gsap.context(
      () => {
        tween = kind === 'to' ? gsap.to(targets, tweenVars) : gsap.from(targets, tweenVars);
      },
      options.scope ?? undefined,
    );

    const createdContext: gsap.Context = context;
    this.contexts.add(createdContext);

    return this.wrap(tween, createdContext);
  }

  private wrap(
    animation: gsap.core.Tween | gsap.core.Timeline | null,
    context: gsap.Context,
  ): AhigAnimation {
    return {
      animation,
      context,
      kill: (): void => {
        animation?.kill();
        this.contexts.delete(context);
      },
      revert: (): void => {
        animation?.kill();
        context.revert();
        this.contexts.delete(context);
      },
    };
  }

  /**
   * `will-change` só faz sentido para propriedades compostas. Define-se no
   * início e é limpo no fim (`clearProps`) — nunca fica residente na VRAM.
   */
  private detectWillChange(vars: gsap.TweenVars): string | null {
    const hasTransform = TRANSFORM_KEYS.some((key) => key in vars);
    const hasOpacity = 'opacity' in vars || 'autoAlpha' in vars;

    if (hasTransform && hasOpacity) {
      return 'transform, opacity';
    }

    if (hasTransform) {
      return 'transform';
    }

    if (hasOpacity) {
      return 'opacity';
    }

    return null;
  }

  private mergeClearProps(existing: gsap.TweenVars['clearProps']): string {
    if (typeof existing === 'string' && existing.length > 0) {
      return existing.includes('willChange') ? existing : `${existing},willChange`;
    }

    return 'willChange';
  }

  /** Aplica o estado final de um tween `to` sem animação (reduce-motion). */
  private applyFinalState(targets: gsap.TweenTarget, vars: gsap.TweenVars): void {
    const finalVars: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(vars)) {
      if (!CONTROL_TWEEN_KEYS.has(key) && typeof value !== 'function' && key !== 'stagger') {
        finalVars[key] = value;
      }
    }

    if (Object.keys(finalVars).length > 0) {
      gsap.set(targets, finalVars as gsap.TweenVars);
    }
  }
}
