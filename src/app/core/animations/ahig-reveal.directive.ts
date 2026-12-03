import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import { GlassPreferencesService } from '../glass/glass-preferences.service';
import { GsapPresetsService } from './gsap-presets';
import { setupAhigReveal, type AhigRevealType } from './ahig-reveal.util';

/**
 * `[ahigReveal]` — entrada por `IntersectionObserver` sem ocultar o HTML SSR.
 *
 * ```html
 * <section ahigReveal="fade-up" [ahigRevealDelay]="0.1">…</section>
 * ```
 */
@Directive({ selector: '[ahigReveal]' })
export class AhigRevealDirective {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly gsap = inject(GsapPresetsService);
  private readonly prefs = inject(GlassPreferencesService);
  private readonly destroyRef = inject(DestroyRef);

  readonly type = input<AhigRevealType>('fade-up', { alias: 'ahigReveal' });
  readonly delay = input(0, { alias: 'ahigRevealDelay' });
  readonly duration = input(0.6, { alias: 'ahigRevealDuration' });
  readonly once = input(true, { alias: 'ahigRevealOnce', transform: booleanAttribute });
  readonly threshold = input(0.15, { alias: 'ahigRevealThreshold' });

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      setupAhigReveal(
        this.elementRef.nativeElement,
        {
          type: this.type(),
          delay: this.delay(),
          duration: this.duration(),
          once: this.once(),
          threshold: this.threshold(),
        },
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
