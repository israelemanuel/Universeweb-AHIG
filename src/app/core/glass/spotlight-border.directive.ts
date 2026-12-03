/**
 * AHIG — `[ahigSpotlight]`: borda Fresnel + spotlight de ponteiro.
 *
 * Uso:
 * ```html
 * <button ahigSpotlight>…</button>
 * <button [ahigSpotlight]="false">…</button>
 * <button ahigSpotlight [ahigSpotlightRadius]="220" ahigSpotlightColor="#bfe3ff">…</button>
 * ```
 *
 * O host recebe a classe `.ahig-spotlight`; o CSS (core/styles/_spotlight.scss)
 * desenha o anel mascarado em `::after` e lê as CSS vars escritas pelo serviço
 * fora do Angular. Nenhum trabalho de DOM ocorre no servidor.
 *
 * `::after` é RESERVADO para esta diretiva — componentes usam `::before`.
 */

import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  type Signal,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import {
  GlassSpotlightService,
  type GlassSpotlightHandle,
} from './glass-spotlight.service';

@Directive({
  selector: '[ahigSpotlight]',
  host: {
    class: 'ahig-spotlight',
  },
})
export class SpotlightBorderDirective {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly spotlight = inject(GlassSpotlightService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  /** `false` (ou `"false"`) desliga o spotlight sem remover a diretiva. */
  readonly ahigSpotlight = input<boolean | string>('', { alias: 'ahigSpotlight' });

  /** Raio do halo em px. */
  readonly spotlightRadius = input<number>(180, { alias: 'ahigSpotlightRadius' });

  /** Cor do brilho (qualquer cor CSS). `null` = `--ahig-glass-highlight`. */
  readonly spotlightColor = input<string | null>(null, { alias: 'ahigSpotlightColor' });

  /** Intensidade final do halo (0–1). */
  readonly spotlightIntensity = input<number>(1, { alias: 'ahigSpotlightIntensity' });

  /** `true` = spotlight ativo. */
  readonly enabled: Signal<boolean> = computed(() => {
    const value = this.ahigSpotlight();

    return value !== false && value !== 'false';
  });

  private handle: GlassSpotlightHandle | null = null;
  private attached = false;

  constructor() {
    afterNextRender(() =>
      this.attach(this.spotlightRadius(), this.spotlightIntensity(), this.spotlightColor()),
    );

    effect(() => {
      const enabled = this.enabled();
      const radius = this.spotlightRadius();
      const intensity = this.spotlightIntensity();
      const color = this.spotlightColor();

      if (!this.attached) {
        if (enabled) {
          this.attach(radius, intensity, color);
        }

        return;
      }

      if (!enabled) {
        this.detach();
        return;
      }

      this.handle?.update({ radius, intensity, color });
    });

    this.destroyRef.onDestroy(() => this.detach());
  }

  private attach(radius: number, intensity: number, color: string | null): void {
    if (!this.isBrowser || this.attached || !this.enabled()) {
      return;
    }

    this.handle = this.spotlight.register(this.elementRef.nativeElement, {
      radius,
      intensity,
      color,
    });
    this.attached = true;
  }

  private detach(): void {
    this.handle?.destroy();
    this.handle = null;
    this.attached = false;
  }
}
