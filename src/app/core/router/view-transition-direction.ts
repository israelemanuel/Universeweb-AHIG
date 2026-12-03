import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import {
  type ActivatedRouteSnapshot,
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  Router,
  type ViewTransitionInfo,
} from '@angular/router';
import { filter, take } from 'rxjs';
import { GlassPreferencesService } from '../glass/glass-preferences.service';

/**
 * Direção/estilo da transição de tela (inspirada em iOS/macOS e Liquid Glass).
 * - `push` — avanço na hierarquia (nova rota entra pela direita);
 * - `pop`  — retorno na hierarquia (rota anterior entra pela esquerda);
 * - `lens` — telas irmãs / não aninhadas: revelação orgânica por lente Liquid Glass;
 * - `fade` — mesma rota ou fallback discreto.
 */
export type AhigViewTransitionDirection = 'push' | 'pop' | 'lens' | 'fade';

const DEFAULT_ORIGIN = '50%';
const VT_DIRECTION_ATTR = 'data-ahig-vt-direction';
const VT_LENS_ATTR = 'data-ahig-vt-lens';
const VT_ORIGIN_X_VAR = '--ahig-vt-origin-x';
const VT_ORIGIN_Y_VAR = '--ahig-vt-origin-y';

/**
 * Coordena direção, origem espacial (`50% 50%` padrão ou coordenada de um
 * futuro `aside`/card), ativação da lente Liquid Glass entre snapshots e
 * roteamento acessível de foco após a transição.
 */
@Injectable({ providedIn: 'root' })
export class AhigViewTransitionService {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router, { optional: true });
  private readonly prefs = inject(GlassPreferencesService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  /** Origem pendente para a próxima transição; volta para `50% 50%` ao concluir. */
  private pendingOrigin: { readonly x: string; readonly y: string } | null = null;
  private transitionSeq = 0;

  /** Direção da transição ativa (ou `'fade'` em repouso). */
  readonly activeDirection = signal<AhigViewTransitionDirection>('fade');

  /**
   * Define manualmente a origem da próxima transição `'lens'` (ex.: clique em
   * um item de `aside` ou card). Aceita valores CSS (`px`, `%`, `vw`, etc.).
   */
  setOrigin(x: number | string, y: number | string): void {
    this.pendingOrigin = {
      x: typeof x === 'number' ? `${Math.round(x)}px` : x,
      y: typeof y === 'number' ? `${Math.round(y)}px` : y,
    };
  }

  /**
   * Define a origem da próxima transição a partir do centro visual de um
   * elemento (pronto para uso em itens de `aside` ou cards).
   */
  setOriginFromElement(element: Element | null | undefined): void {
    if (!this.isBrowser || !element) return;
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;
    this.setOrigin(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  /** Restaura a origem padrão centralizada (`50% 50%`). */
  clearOrigin(): void {
    this.pendingOrigin = null;
    if (!this.isBrowser) return;
    const root = this.document.documentElement;
    root.style.removeProperty(VT_ORIGIN_X_VAR);
    root.style.removeProperty(VT_ORIGIN_Y_VAR);
  }

  /**
   * Hook invocado por `withViewTransitions({ onViewTransitionCreated })`.
   *
   * Ciclo garantido com o `Router` do Angular:
   *  1. Executado logo após `document.startViewTransition()` — o snapshot `old`
   *     ainda está ativo e a lente segue oculta (`data-ahig-vt-lens` ausente).
   *  2. Quando `NavigationEnd` dispara (novo componente ativado, antes do
   *     `createRenderPromise` concluir), habilita `data-ahig-vt-lens="active"`
   *     para capturar a lente Liquid Glass no snapshot `new`.
   *  3. Ao finalizar `transition.finished`, limpa atributos, origem e move foco
   *     para o título principal da nova rota se o foco ficou órfão no `<body>`.
   */
  handleTransitionCreated(info: ViewTransitionInfo): void {
    const root = this.document.documentElement;
    const seq = ++this.transitionSeq;

    const direction = this.resolveDirection(info.from, info.to);
    this.activeDirection.set(direction);

    const origin = this.pendingOrigin ?? { x: DEFAULT_ORIGIN, y: DEFAULT_ORIGIN };
    this.pendingOrigin = null;

    root.style.setProperty(VT_ORIGIN_X_VAR, origin.x);
    root.style.setProperty(VT_ORIGIN_Y_VAR, origin.y);
    root.setAttribute(VT_DIRECTION_ATTR, direction);
    root.removeAttribute(VT_LENS_ATTR);

    const canAnimateLens = direction === 'lens' && !this.isReducedMotionActive();
    let navSub: { unsubscribe(): void } | undefined;

    if (canAnimateLens && this.router) {
      navSub = this.router.events
        .pipe(
          filter(
            (event) =>
              event instanceof NavigationEnd ||
              event instanceof NavigationCancel ||
              event instanceof NavigationError,
          ),
          take(1),
        )
        .subscribe((event) => {
          if (this.transitionSeq !== seq) return;
          if (event instanceof NavigationEnd) {
            root.setAttribute(VT_LENS_ATTR, 'active');
          }
        });
    }

    const cleanup = (): void => {
      navSub?.unsubscribe();
      if (this.transitionSeq !== seq) return;

      root.removeAttribute(VT_LENS_ATTR);
      if (root.getAttribute(VT_DIRECTION_ATTR) === direction) {
        root.removeAttribute(VT_DIRECTION_ATTR);
      }
      root.style.removeProperty(VT_ORIGIN_X_VAR);
      root.style.removeProperty(VT_ORIGIN_Y_VAR);
      this.activeDirection.set('fade');
      this.restoreFocusAfterNavigation();
    };

    // `finished` pode rejeitar quando a transição é pulada pelo browser.
    void info.transition.finished.catch(() => undefined).finally(cleanup);
  }

  private resolveDirection(
    from: ActivatedRouteSnapshot | null,
    to: ActivatedRouteSnapshot | null,
  ): AhigViewTransitionDirection {
    const fromLevel = routeHierarchyLevel(from);
    const toLevel = routeHierarchyLevel(to);

    if (toLevel > fromLevel) return 'push';
    if (toLevel < fromLevel) return 'pop';

    const fromKey = routeIdentity(from);
    const toKey = routeIdentity(to);
    if (fromKey && toKey && fromKey === toKey) {
      return 'fade';
    }

    // Telas irmãs / não aninhadas: usa revelação por lente Liquid Glass.
    return 'lens';
  }

  private isReducedMotionActive(): boolean {
    if (this.prefs.reduceMotion()) return true;
    if (!this.isBrowser) return false;
    const attr = this.document.documentElement.getAttribute('data-reduce-motion');
    if (attr === 'false') return false;
    if (attr === 'true') return true;
    const view = this.document.defaultView;
    return view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  private restoreFocusAfterNavigation(): void {
    if (!this.isBrowser) return;
    const active = this.document.activeElement;
    const body = this.document.body;
    const root = this.document.documentElement;
    const focusOrphaned =
      !active || active === body || active === root || !this.document.contains(active);
    if (!focusOrphaned) return;

    const target =
      this.document.querySelector<HTMLElement>('main h1') ??
      this.document.querySelector<HTMLElement>('h1') ??
      this.document.querySelector<HTMLElement>('main, [role="main"]');
    if (!target) return;

    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus({ preventScroll: true });
  }
}

/**
 * Callback funcional para `withViewTransitions({ onViewTransitionCreated })`.
 * Roda em contexto de injeção no Angular Router.
 */
export function trackViewTransitionDirection(info: ViewTransitionInfo): void {
  inject(AhigViewTransitionService).handleTransitionCreated(info);
}

function routeHierarchyLevel(route: ActivatedRouteSnapshot | null): number {
  let depth = 0;
  let explicitLevel: number | null = null;
  let current: ActivatedRouteSnapshot | null = route;

  while (current) {
    depth += 1;
    const dataLevel = current.data?.['vtLevel'];
    if (typeof dataLevel === 'number' && Number.isFinite(dataLevel)) {
      explicitLevel = dataLevel;
    }
    current = current.firstChild;
  }

  return explicitLevel ?? depth;
}

function routeIdentity(route: ActivatedRouteSnapshot | null): string {
  const segments: string[] = [];
  let current: ActivatedRouteSnapshot | null = route;

  while (current) {
    for (const seg of current.url) {
      if (seg.path) segments.push(seg.path);
    }
    current = current.firstChild;
  }

  return segments.join('/');
}
