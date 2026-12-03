/**
 * AHIG — `[ahigGlass]`: aplica um preset Liquid Glass ao host.
 *
 * Uso:
 * ```html
 * <div ahigGlass="surface-card">…</div>
 * <button [ahigGlass]="'button-pill'">…</button>
 * <div [ahigGlass]="customPreset" [ahigGlassRadius]="'24px'">…</div>
 * ```
 *
 * A diretiva NÃO desenha o material: ela apenas traduz o preset em CSS custom
 * properties e classes. O material (`backdrop-filter`, tint, rim) vive em
 * `core/styles/_glass-surfaces.scss`, o que garante:
 *  - SSR já estilizado (sem layout shift);
 *  - fallback `@supports` sem JavaScript (Safari/Firefox);
 *  - possibilidade de o componente sobrescrever apenas propriedades pontuais.
 *
 * Detecção de suporte: `CSS.supports('backdrop-filter', 'url(#…)')` no primeiro
 * render do cliente define `data-glass-mode="full|fallback"`. O CSS também
 * aplica o fallback via `@supports`, então a página nunca depende só do JS.
 */

import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  type OnInit,
  PLATFORM_ID,
  Renderer2,
  afterNextRender,
  booleanAttribute,
  effect,
  inject,
  input,
} from '@angular/core';
import { GlassPresetOverridesService } from './glass-preset-overrides.service';
import { AHIG_GLASS_PREVIEW_SCOPE } from './glass-preview-scope';
export type AhigGlassDepth = 'auto' | 'root' | 'nested';

import {
  DEFAULT_GLASS_PRESET,
  glassPresetCssVariables,
  isGlassPresetId,
  type GlassPreset,
  type GlassPresetId,
} from './glass-presets';

@Directive({
  selector: '[ahigGlass]',
})
export class LiquidGlassDirective implements OnInit {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly presetOverrides = inject(GlassPresetOverridesService);
  private readonly previewScope = inject(AHIG_GLASS_PREVIEW_SCOPE, { optional: true });

  /** Preset aplicado (`GlassPresetId`) ou objeto de preset customizado. */
  readonly ahigGlass = input<GlassPresetId | GlassPreset>(DEFAULT_GLASS_PRESET);

  /** Sobrescreve o raio do preset (ex.: `'16px'`, `'999px'`). */
  readonly ahigGlassRadius = input<string | null>(null);

  /** Sobrescreve a cor base do tint (qualquer cor CSS). */
  readonly ahigGlassTint = input<string | null>(null);

  /** Sobrescreve o filtro SVG aplicado (`url(#...)`), usado no Studio. */
  readonly ahigGlassFilter = input<string | null>(null);

  /** Desliga o material sem remover a diretiva do template. */
  readonly ahigGlassDisabled = input(false);

  /**
   * Desliga apenas a refração SVG (`feDisplacementMap`), mantendo blur, tint e
   * borda especular para superfícies de leitura densa (ex.: toolbars e listas).
   */
  readonly ahigGlassRefraction = input(true, { transform: booleanAttribute });

  /**
   * Profundidade do vidro. `auto` detecta um ancestral já vítreo e evita
   * empilhar um segundo `backdrop-filter`; `root` força uma nova pilha e
   * `nested` força superfície sem filtro.
   */
  readonly ahigGlassDepth = input<AhigGlassDepth>('auto');

  private readonly appliedClasses: string[] = [];
  private readonly appliedVariables: string[] = [];

  constructor() {
    // Reatividade para trocas de preset/overrides em runtime.
    effect(() => {
      // Dependências explícitas (signal inputs).
      this.ahigGlass();
      this.ahigGlassRadius();
      this.ahigGlassTint();
      this.ahigGlassFilter();
      this.ahigGlassDisabled();
      this.ahigGlassRefraction();
      this.ahigGlassDepth();

      this.applyCurrent();
    });

    afterNextRender(() => {
      this.detectSupport();
      this.renderer.setAttribute(this.elementRef.nativeElement, 'data-glass-depth', this.resolveDepth());
    });

    this.destroyRef.onDestroy(() => this.cleanup());
  }

  /** Aplica o preset já no primeiro render (inclusive no SSR). */
  ngOnInit(): void {
    this.applyCurrent();
  }

  private applyCurrent(): void {
    const element = this.elementRef.nativeElement;
    const rawInput = this.ahigGlass();
    const preset = this.resolvePreset(rawInput);

    this.resetApplied();

    if (this.ahigGlassDisabled()) {
      this.renderer.setAttribute(element, 'data-glass-disabled', 'true');
      this.renderer.removeAttribute(element, 'data-glass-refraction');
      return;
    }

    this.renderer.removeAttribute(element, 'data-glass-disabled');
    if (this.ahigGlassRefraction()) {
      this.renderer.removeAttribute(element, 'data-glass-refraction');
    } else {
      this.renderer.setAttribute(element, 'data-glass-refraction', 'off');
    }
    this.renderer.setAttribute(element, 'data-glass-preset', preset.id);
    this.renderer.setAttribute(element, 'data-glass-depth', this.resolveDepth());

    // O modo é decidido pela detecção do browser; no SSR/primeiro paint o
    // caminho completo é assumido (o CSS ainda protege via @supports).
    if (!element.hasAttribute('data-glass-mode')) {
      this.renderer.setAttribute(element, 'data-glass-mode', 'full');
    }

    this.addClass('ahig-glass');
    this.addClass(`ahig-glass--${preset.id}`);

    const variables: Record<string, string> = {
      ...glassPresetCssVariables(preset, {
        radius: this.ahigGlassRadius(),
        tintColor: this.ahigGlassTint(),
      }),
    };

    if (!this.ahigGlassRefraction()) {
      delete variables['--ahig-glass-filter'];
    } else {
      const previewFilter =
        typeof rawInput === 'string' && this.previewScope?.preset().id === rawInput
          ? this.previewScope.filterUrl
          : null;
      const filterOverride = this.ahigGlassFilter() ?? previewFilter;
      if (filterOverride) {
        variables['--ahig-glass-filter'] = filterOverride;
      }
    }

    for (const [name, value] of Object.entries(variables)) {
      this.renderer.setStyle(element, name, value);
      this.appliedVariables.push(name);
    }
  }

  private resolvePreset(value: GlassPresetId | GlassPreset): GlassPreset {
    if (typeof value === 'string') {
      if (this.previewScope) {
        const live = this.previewScope.preset();
        if (live.id === value) {
          return live;
        }
      }
      return this.presetOverrides.effectivePreset(value);
    }

    if (value && typeof value === 'object' && isGlassPresetId(value.id)) {
      return value;
    }

    return this.presetOverrides.effectivePreset(DEFAULT_GLASS_PRESET);
  }

  /**
   * Resolve a profundidade do vidro:
   * - input explícito `root`/`nested`;
   * - `auto`: procura um ancestral `[ahigGlass]`/`.ahig-glass` e, se houver,
   *   vira `nested` para não empilhar um segundo backdrop-filter.
   */
  private resolveDepth(): 'root' | 'nested' {
    const explicit = this.ahigGlassDepth();
    if (explicit === 'root' || explicit === 'nested') {
      return explicit;
    }

    let ancestor = this.elementRef.nativeElement.parentElement;

    while (ancestor) {
      if (ancestor.hasAttribute('ahigGlass') || ancestor.classList.contains('ahig-glass')) {
        return 'nested';
      }

      ancestor = ancestor.parentElement;
    }

    return 'root';
  }

  /**
   * Define `data-glass-mode` conforme o suporte real a `backdrop-filter: url()`.
   * Roda somente no browser, após o primeiro render (sem custo no SSR).
   */
  private detectSupport(): void {
    if (!this.isBrowser) {
      return;
    }

    const supportsUrlFilters = this.supportsBackdropUrlFilters(this.document.defaultView);

    this.renderer.setAttribute(
      this.elementRef.nativeElement,
      'data-glass-mode',
      supportsUrlFilters ? 'full' : 'fallback',
    );
  }

  private supportsBackdropUrlFilters(view: (Window & typeof globalThis) | null | undefined): boolean {
    const css = view?.CSS;
    if (typeof css?.supports !== 'function') {
      return false;
    }

    const parsesUrlFilter =
      css.supports('backdrop-filter', 'url("#ahig-glass-probe")') &&
      css.supports('backdrop-filter', 'blur(6px) saturate(190%) url("#ahig-glass-probe")');
    if (!parsesUrlFilter) {
      return false;
    }

    // CSS.supports valida apenas gramática: Safari/WebKit (macOS e qualquer
    // navegador no iOS) e Firefox/Gecko não renderizam url(#svg) em backdrop-filter.
    const ua = view?.navigator?.userAgent ?? '';
    const isGecko = /Firefox\//i.test(ua) || css.supports('-moz-appearance', 'none');
    const isIosWebKit = /(CriOS|FxiOS|EdgiOS|iPhone|iPad|iPod)/i.test(ua);
    const isSafariWebKit =
      /AppleWebKit/i.test(ua) && !/(Chrome|Chromium|Edg|OPR|Android|jsdom)/i.test(ua);

    return !isGecko && !isIosWebKit && !isSafariWebKit;
  }

  private addClass(className: string): void {
    this.renderer.addClass(this.elementRef.nativeElement, className);
    this.appliedClasses.push(className);
  }

  private resetApplied(): void {
    const element = this.elementRef.nativeElement;

    while (this.appliedClasses.length > 0) {
      const className = this.appliedClasses.pop();

      if (className) {
        this.renderer.removeClass(element, className);
      }
    }

    while (this.appliedVariables.length > 0) {
      const variable = this.appliedVariables.pop();

      if (variable) {
        this.renderer.removeStyle(element, variable);
      }
    }
  }

  private cleanup(): void {
    const element = this.elementRef.nativeElement;

    this.resetApplied();
    this.renderer.removeAttribute(element, 'data-glass-preset');
    this.renderer.removeAttribute(element, 'data-glass-disabled');
    this.renderer.removeAttribute(element, 'data-glass-refraction');
    this.renderer.removeAttribute(element, 'data-glass-depth');
    // `data-glass-mode` é preservado: outra instância/troca de preset o reutiliza.
  }
}
