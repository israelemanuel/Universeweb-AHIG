import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { GlassPreferencesService } from '../glass/glass-preferences.service';
import { GsapPresetsService } from './gsap-presets';
import { setupAhigReveal, type AhigRevealType } from './ahig-reveal.util';

export type AhigTextAnimation = 'fade-up' | 'fade' | 'none';

/**
 * `[ahigTextAnimate]` — entrada de blocos de texto (sem split destrutivo de
 * nós do Angular). O conteúdo permanece visível no SSR; a animação só ocorre
 * no browser e é ignorada sob `reduceMotion`.
 */
@Directive({ selector: '[ahigTextAnimate]' })
export class AhigTextAnimateDirective {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly gsap = inject(GsapPresetsService);
  private readonly prefs = inject(GlassPreferencesService);
  private readonly destroyRef = inject(DestroyRef);

  readonly effect = input<AhigTextAnimation>('fade-up', { alias: 'ahigTextAnimate' });
  readonly delay = input(0, { alias: 'ahigTextAnimateDelay' });

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      const effect = this.effect();
      const type: AhigRevealType = effect === 'none' ? 'none' : effect;
      setupAhigReveal(
        this.elementRef.nativeElement,
        { type, delay: this.delay(), duration: 0.55, once: true, threshold: 0.2 },
        {
          gsap: this.gsap,
          prefs: this.prefs,
          document: this.document,
          destroyRef: this.destroyRef,
        },
      );
    });
  }
}
