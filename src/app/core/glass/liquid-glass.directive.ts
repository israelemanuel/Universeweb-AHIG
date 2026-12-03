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
  effect,
  inject,
  input,
} from '@angular/core';
import {
  DEFAULT_GLASS_PRESET,
  getGlassPreset,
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

      this.applyCurrent();
    });

    afterNextRender(() => this.detectSupport());

    this.destroyRef.onDestroy(() => this.cleanup());
  }

  /** Aplica o preset já no primeiro render (inclusive no SSR). */
  ngOnInit(): void {
    this.applyCurrent();
  }

  private applyCurrent(): void {
    const element = this.elementRef.nativeElement;
    const preset = this.resolvePreset(this.ahigGlass());

    this.resetApplied();

    if (this.ahigGlassDisabled()) {
      this.renderer.setAttribute(element, 'data-glass-disabled', 'true');
      return;
    }

    this.renderer.removeAttribute(element, 'data-glass-disabled');
    this.renderer.setAttribute(element, 'data-glass-preset', preset.id);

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

    const filterOverride = this.ahigGlassFilter();
    if (filterOverride) {
      variables['--ahig-glass-filter'] = filterOverride;
    }

    for (const [name, value] of Object.entries(variables)) {
      this.renderer.setStyle(element, name, value);
      this.appliedVariables.push(name);
    }
  }

  private resolvePreset(value: GlassPresetId | GlassPreset): GlassPreset {
    if (typeof value === 'string') {
      return getGlassPreset(value);
    }

    if (value && typeof value === 'object' && isGlassPresetId(value.id)) {
      return value;
    }

    return getGlassPreset(DEFAULT_GLASS_PRESET);
  }

  /**
   * Define `data-glass-mode` conforme o suporte real a `backdrop-filter: url()`.
   * Roda somente no browser, após o primeiro render (sem custo no SSR).
   */
  private detectSupport(): void {
    if (!this.isBrowser) {
      return;
    }

    const view = this.document.defaultView;
    const css = view?.CSS;

    const supportsUrlFilters =
      typeof css?.supports === 'function' &&
      css.supports('backdrop-filter', 'url("#ahig-glass-probe")');

    this.renderer.setAttribute(
      this.elementRef.nativeElement,
      'data-glass-mode',
      supportsUrlFilters ? 'full' : 'fallback',
    );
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
    // `data-glass-mode` é preservado: outra instância/troca de preset o reutiliza.
  }
}
