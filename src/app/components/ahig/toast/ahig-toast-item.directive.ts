import { isPlatformBrowser } from '@angular/common';
import {
  Directive,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  effect,
  inject,
  input,
} from '@angular/core';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { AhigToastService, type AhigToast } from './ahig-toast.service';

/**
 * Comportamento de entrada/saída de um toast, aplicado pelo `ahig-toast`.
 * Interno ao componente de container; anima apenas `opacity`/`transform`.
 */
@Directive({
  selector: '[ahigToastItem]',
})
export class AhigToastItemDirective {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly toastService = inject(AhigToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly toast = input.required<AhigToast>({ alias: 'ahigToastItem' });

  private animation: AhigAnimation | null = null;
  private leaving = false;

  constructor() {
    afterNextRender(() => {
      if (!this.isBrowser || !this.gsapPresets.animated()) {
        return;
      }

      this.animation = this.gsapPresets.from(
        this.elementRef.nativeElement,
        { opacity: 0, y: 14, scale: 0.97 },
        { duration: 0.26, ease: 'power3.out' },
      );
    });

    effect(() => {
      const dismissing = this.toastService.dismissing();
      const toastId = this.toast().id;

      if (this.leaving || !dismissing.has(toastId) || !this.isBrowser) {
        return;
      }

      this.leaving = true;
      this.animateOut(toastId);
    });

    this.destroyRef.onDestroy(() => this.animation?.revert());
  }

  private animateOut(id: string): void {
    if (!this.gsapPresets.animated()) {
      this.toastService.remove(id);
      return;
    }

    this.animation?.kill();
    this.animation = this.gsapPresets.to(
      this.elementRef.nativeElement,
      {
        opacity: 0,
        y: 8,
        scale: 0.97,
        onComplete: () => this.toastService.remove(id),
      },
      { duration: 0.18, ease: 'power2.in' },
    );
  }
}
