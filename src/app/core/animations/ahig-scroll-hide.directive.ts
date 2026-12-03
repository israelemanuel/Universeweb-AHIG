import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  Directive,
  DestroyRef,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { GlassPreferencesService } from '../glass/glass-preferences.service';

export type AhigScrollHideSide = 'top' | 'bottom';

/**
 * `[ahigScrollHide]` — esconde o host ao rolar para baixo e o revela ao subir.
 *
 * - Listener `scroll` passivo, fora da `NgZone`, somente no browser.
 * - Move apenas com `translate3d`; nunca altera `top`/`height`.
 * - `inert` é aplicado quando oculto para remover o host da ordem de foco.
 *
 * ```html
 * <header [ahigScrollHide]="true" ahigScrollHideSide="top">…</header>
 * ```
 */
@Directive({
  selector: '[ahigScrollHide]',
  host: {
    '[class.ahig-scroll-hide--hidden]': 'hidden()',
    '[style.transform]': 'transform()',
    '[style.transition]': 'prefs.reduceMotion() ? "none" : null',
    '[attr.inert]': 'hidden() ? "" : null',
    '[attr.aria-hidden]': 'hidden() ? "true" : null',
  },
})
export class AhigScrollHideDirective {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  readonly prefs = inject(GlassPreferencesService);

  readonly enabled = input(true, { alias: 'ahigScrollHide', transform: booleanAttribute });
  readonly side = input<AhigScrollHideSide>('top', { alias: 'ahigScrollHideSide' });
  readonly threshold = input(50, { alias: 'ahigScrollHideThreshold' });
  readonly container = input<HTMLElement | string | null>(null, {
    alias: 'ahigScrollHideContainer',
  });

  readonly hidden = signal(false);
  readonly transform = computed(() => {
    if (!this.hidden()) {
      return 'translate3d(0, 0, 0)';
    }
    return this.side() === 'top' ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 100%, 0)';
  });

  private lastScroll = 0;
  private scrollTarget: Window | HTMLElement | null = null;
  private readonly onScroll = (): void => {
    const target = this.scrollTarget;
    if (!target || !this.enabled()) {
      this.hidden.set(false);
      return;
    }

    const current = target instanceof Window ? target.scrollY : target.scrollTop;
    if (current <= 0) {
      this.hidden.set(false);
      this.lastScroll = 0;
      return;
    }

    const delta = current - this.lastScroll;
    if (Math.abs(delta) < Math.max(1, this.threshold())) {
      return;
    }

    this.hidden.set(delta > 0);
    this.lastScroll = current;
  };

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      const view = this.document.defaultView;
      const container = this.container();
      const resolved =
        container instanceof HTMLElement
          ? container
          : typeof container === 'string'
            ? this.document.querySelector<HTMLElement>(container)
            : view;

      if (!resolved) {
        return;
      }

      this.scrollTarget = resolved;
      this.lastScroll = resolved instanceof Window ? resolved.scrollY : resolved.scrollTop;

      this.zone.runOutsideAngular(() => {
        resolved.addEventListener('scroll', this.onScroll, { passive: true });
      });

      this.destroyRef.onDestroy(() => {
        resolved.removeEventListener('scroll', this.onScroll);
      });
    });
  }
}
