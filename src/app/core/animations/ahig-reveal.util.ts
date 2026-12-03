import type { DestroyRef } from '@angular/core';
import type { GsapPresetsService } from './gsap-presets';
import type { GlassPreferencesService } from '../glass/glass-preferences.service';

export type AhigRevealType = 'fade-up' | 'fade-left' | 'fade-right' | 'scale-in' | 'fade' | 'none';

export interface AhigRevealConfig {
  readonly type: AhigRevealType;
  readonly delay: number;
  readonly duration: number;
  readonly once: boolean;
  readonly threshold: number;
}

interface RevealDeps {
  readonly gsap: GsapPresetsService;
  readonly prefs: GlassPreferencesService;
  readonly document: Document;
  readonly destroyRef: DestroyRef;
}

const OFFSET = 32;

function offsetFor(type: AhigRevealType): Record<string, number> {
  switch (type) {
    case 'fade-left':
      return { x: -OFFSET };
    case 'fade-right':
      return { x: OFFSET };
    case 'scale-in':
      return { scale: 0.94 };
    case 'fade':
      return {};
    default:
      return { y: OFFSET };
  }
}

/**
 * Configura uma entrada SSR-safe: o HTML inicial permanece visível; o estado
 * oculto só é aplicado no browser, depois do primeiro render, e para elementos
 * fora da viewport. Sob `reduceMotion`, o conteúdo fica visível e sem animação.
 */
export function setupAhigReveal(
  element: HTMLElement,
  config: AhigRevealConfig,
  deps: RevealDeps,
): void {
  if (config.type === 'none' || !deps.prefs.motionAllowed('text')) {
    return;
  }

  const view = deps.document.defaultView;
  if (!view) {
    return;
  }

  const finalVars = { opacity: 1, x: 0, y: 0, scale: 1 };
  const hiddenVars = { ...offsetFor(config.type), opacity: 0 };
  const motion = {
    duration: config.duration,
    delay: config.delay,
    ease: 'power3.out',
    scope: element,
  };

  const animateIn = (): void => {
    deps.gsap.to(element, finalVars, motion);
  };

  const rect = element.getBoundingClientRect();
  const visible = rect.top < view.innerHeight * 0.9 && rect.bottom > 0;

  if (visible) {
    deps.gsap.from(element, hiddenVars, motion);
    return;
  }

  deps.gsap.to(element, hiddenVars, { duration: 0, scope: element });

  if (typeof view.IntersectionObserver !== 'function') {
    animateIn();
    return;
  }

  const observer = new view.IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) {
        return;
      }

      if (entry.isIntersecting) {
        animateIn();
        if (config.once) {
          observer.disconnect();
        }
      } else if (!config.once) {
        deps.gsap.to(element, hiddenVars, { duration: 0.2, scope: element });
      }
    },
    { threshold: Math.min(1, Math.max(0, config.threshold)) },
  );

  observer.observe(element);
  deps.destroyRef.onDestroy(() => observer.disconnect());
}
