import { Overlay, type OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  TemplateRef,
  ViewContainerRef,
  inject,
  input,
  signal,
  viewChild,
  type EmbeddedViewRef,
} from '@angular/core';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

let nextMenuId = 0;

/**
 * AHIG Menu — painel de ações em Liquid Glass com CDK Overlay.
 *
 * Uso declarativo:
 * ```html
 * <button [ahigMenuTriggerFor]="menu">Ações</button>
 * <ahig-menu #menu ariaLabel="Ações do item">
 *   <ahig-menu-item>Editar</ahig-menu-item>
 *   <ahig-menu-item [disabled]="true">Excluir</ahig-menu-item>
 * </ahig-menu>
 * ```
 *
 * O painel usa `role="menu"`, os itens `role="menuitem"`, navegação por
 * setas/Home/End, `Esc`/Tab fecham e o foco retorna ao gatilho.
 * Toda a camada de overlay é client-only; no SSR apenas o template é emitido.
 */
@Component({
  selector: 'ahig-menu',
  imports: [LiquidGlassDirective, SpotlightBorderDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #panelTemplate>
      <div
        #panel
        class="ahig-menu"
        [attr.id]="menuId"
        [attr.aria-label]="ariaLabel()"
        role="menu"
        aria-orientation="vertical"
        tabindex="-1"
        ahigGlass="surface-popover"
        ahigSpotlight
        [ahigSpotlightRadius]="260"
        (click)="onPanelClick($event)"
        (keydown)="onPanelKeydown($event)"
      >
        <div class="ahig-menu__content"><ng-content /></div>
      </div>
    </ng-template>
  `,
  styles: `
    :host {
      display: none;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    .ahig-menu {
      display: flex;
      flex-direction: column;
      min-width: 200px;
      max-width: min(320px, 92vw);
      max-height: min(70dvh, 420px);
      padding: var(--ahig-space-1);
      overflow: auto;
      border-radius: var(--ahig-radius-popover);
      color: var(--ahig-label-primary);
      font-family: var(--ahig-font-sans);
    }

    .ahig-menu:focus-visible {
      outline: none;
    }

    .ahig-menu__content {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
  `,
})
export class AhigMenuComponent {
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly panelTemplate = viewChild.required<TemplateRef<unknown>>('panelTemplate');

  readonly ariaLabel = input<string>('Menu');
  readonly closeOnSelect = input(true);

  /** ID estável usado pelo gatilho em `aria-controls`. */
  readonly menuId = `ahig-menu-${++nextMenuId}`;

  private readonly openSignal = signal(false);
  readonly isOpen = this.openSignal.asReadonly();

  private overlayRef: OverlayRef | null = null;
  private panelElement: HTMLElement | null = null;
  private triggerElement: HTMLElement | null = null;
  private backdropSub: { unsubscribe(): void } | null = null;
  private animation: AhigAnimation | null = null;

  /** Abre o painel ancorado no gatilho. */
  open(trigger: HTMLElement, focusLast = false): void {
    if (!this.isBrowser || this.overlayRef) {
      return;
    }

    this.triggerElement = trigger;
    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(trigger)
      .withPositions([
        { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 6 },
        { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 6 },
        { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -6 },
        { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -6 },
      ])
      .withPush(true)
      .withViewportMargin(8);

    this.overlayRef = this.overlay.create({
      positionStrategy,
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      panelClass: 'ahig-menu-pane',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });

    const portal = new TemplatePortal(this.panelTemplate(), this.viewContainerRef, {
      $implicit: this,
    });
    const view = this.overlayRef.attach(portal) as EmbeddedViewRef<unknown>;
    this.panelElement = (view.rootNodes[0] as HTMLElement | undefined) ?? null;

    this.openSignal.set(true);
    this.backdropSub = this.overlayRef.backdropClick().subscribe(() => this.close(true));

    if (this.panelElement) {
      this.animation = this.gsapPresets.from(
        this.panelElement,
        { opacity: 0, y: -6, scale: 0.98 },
        { duration: 0.18, ease: 'power2.out' },
      );
    }

    this.focusItems(focusLast ? 'last' : 'first');
  }

  /** Alterna o menu a partir do gatilho. */
  toggle(trigger: HTMLElement): void {
    if (this.overlayRef) {
      this.close(true);
      return;
    }

    this.open(trigger);
  }

  /**
   * Fecha o menu e, por padrão, devolve o foco ao gatilho.
   * A saída anima apenas `opacity`/`transform`.
   */
  close(restoreFocus = true): void {
    if (!this.overlayRef) {
      return;
    }

    this.openSignal.set(false);
    this.backdropSub?.unsubscribe();
    this.backdropSub = null;

    if (this.panelElement && this.gsapPresets.animated()) {
      const panel = this.panelElement;
      this.animation?.kill();
      this.animation = this.gsapPresets.to(
        panel,
        {
          opacity: 0,
          y: -4,
          scale: 0.98,
          onComplete: () => this.finishClose(restoreFocus),
        },
        { duration: 0.14, ease: 'power2.in' },
      );
      return;
    }

    this.finishClose(restoreFocus);
  }

  private finishClose(restoreFocus: boolean): void {
    const trigger = this.triggerElement;
    this.animation?.kill();
    this.animation = null;
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.panelElement = null;
    this.triggerElement = null;
    this.backdropSub?.unsubscribe();
    this.backdropSub = null;

    if (restoreFocus) {
      this.focusTrigger(trigger);
    }
  }

  private focusTrigger(trigger: HTMLElement | null): void {
    if (!trigger) {
      return;
    }

    const focusable = trigger.matches('button, a[href], input, [tabindex]')
      ? trigger
      : (trigger.querySelector<HTMLElement>('button, a[href], [tabindex]') ?? trigger);
    focusable.focus({ preventScroll: true });
  }

  private focusItems(position: 'first' | 'last'): void {
    const items = this.menuItems();
    if (items.length === 0) {
      this.panelElement?.focus({ preventScroll: true });
      return;
    }

    const target = position === 'last' ? items[items.length - 1] : items[0];
    target?.focus({ preventScroll: true });
  }

  private menuItems(): HTMLElement[] {
    if (!this.panelElement) {
      return [];
    }

    return [...this.panelElement.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])')];
  }

  protected onPanelClick(event: MouseEvent): void {
    if (!this.closeOnSelect()) {
      return;
    }

    const target = event.target as HTMLElement | null;
    const item = target?.closest('[role="menuitem"]') as HTMLElement | null;
    if (item && !item.hasAttribute('disabled') && item.getAttribute('aria-disabled') !== 'true') {
      this.close(true);
    }
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    const items = this.menuItems();
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close(true);
      return;
    }

    if (event.key === 'Tab') {
      // Devolve o foco ao gatilho antes de o browser avançar.
      this.close(true);
      return;
    }

    if (items.length === 0) {
      return;
    }

    const currentIndex = items.indexOf(this.document.activeElement as HTMLElement);
    let nextIndex = currentIndex;

    if (event.key === 'ArrowDown') nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
    else if (event.key === 'ArrowUp') {
      nextIndex = currentIndex < 0 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length;
    } else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = items.length - 1;
    else return;

    event.preventDefault();
    items[nextIndex]?.focus({ preventScroll: true });
  }
}
