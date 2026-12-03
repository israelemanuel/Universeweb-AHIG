import { Overlay, type OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  PLATFORM_ID,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  computed,
  contentChildren,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigContextMenuItemComponent } from './ahig-context-menu-item.component';

let nextContextMenuId = 0;

/**
 * AHIG Context Menu — menu de contexto em Liquid Glass (`surface-popover`)
 * aberto por coordenadas de tela.
 *
 * ```html
 * <div (contextmenu)="menu.open($event.clientX, $event.clientY)">Área</div>
 * <ahig-context-menu #menu ariaLabel="Ações do item">
 *   <ahig-context-menu-item (activated)="edit()">Editar</ahig-context-menu-item>
 *   <ahig-context-menu-item [disabled]="true">Duplicar</ahig-context-menu-item>
 * </ahig-context-menu>
 * ```
 *
 * Contrato público:
 *  - `ariaLabel`: nome acessível do menu;
 *  - `isOpen`: signal somente leitura;
 *  - `open(x, y)`, `close(restoreFocus?)`;
 *  - itens projetados com `contentChildren` (`ahig-context-menu-item`).
 *
 * Acessibilidade: `role="menu"`/`role="menuitem"`, foco no primeiro item,
 * setas/Home/End navegam, `Esc` e `Tab` fecham, clique fora fecha e o foco
 * retorna ao elemento que estava ativo. O overlay é client-only.
 */
@Component({
  selector: 'ahig-context-menu',
  imports: [LiquidGlassDirective, SpotlightBorderDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #panelTemplate>
      <div
        #panel
        class="ahig-context-menu"
        [attr.id]="menuId"
        role="menu"
        aria-orientation="vertical"
        tabindex="-1"
        [attr.aria-label]="ariaLabel()"
        ahigGlass="surface-popover"
        ahigSpotlight
        [ahigSpotlightRadius]="220"
        (click)="onPanelClick($event)"
        (keydown)="onPanelKeydown($event)"
      >
        <div class="ahig-context-menu__content"><ng-content /></div>
      </div>
    </ng-template>
  `,
  styles: `
    :host {
      display: none;
    }

    :host([hidden]) {
      display: none;
    }

    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-context-menu {
      display: flex;
      flex-direction: column;
      min-width: min(180px, calc(100vw - var(--ahig-space-4)));
      max-width: min(320px, calc(100vw - var(--ahig-space-4)));
      max-height: min(70dvh, 420px);
      padding: var(--ahig-space-1);
      overflow: auto;
      border-radius: var(--ahig-radius-popover);
      color: var(--ahig-label-primary);
      font-family: var(--ahig-font-sans);
    }

    .ahig-context-menu:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    .ahig-context-menu__content {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
  `,
})
export class AhigContextMenuComponent {
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly panelTemplate = viewChild.required<TemplateRef<unknown>>('panelTemplate');
  private readonly itemComponents = contentChildren(AhigContextMenuItemComponent, {
    descendants: true,
  });

  /** Nome acessível do menu. */
  readonly ariaLabel = input<string>('Menu de contexto');

  /** Emitido depois que o menu é fechado e removido do DOM. */
  readonly closed = output<void>();

  /** ID estável do painel. */
  readonly menuId = `ahig-context-menu-${++nextContextMenuId}`;

  private readonly openSignal = signal(false);
  /** Estado reativo do menu. */
  readonly isOpen = this.openSignal.asReadonly();

  private readonly enabledItems = computed(() =>
    this.itemComponents().filter((item) => !item.disabled()),
  );

  private overlayRef: OverlayRef | null = null;
  private panelElement: HTMLElement | null = null;
  private previousFocus: HTMLElement | null = null;
  private backdropSub: { unsubscribe(): void } | null = null;
  private animation: AhigAnimation | null = null;
  private closing = false;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.animation?.revert();
      this.animation = null;
      this.backdropSub?.unsubscribe();
      this.backdropSub = null;
      this.overlayRef?.dispose();
      this.overlayRef = null;
    });
  }

  /** Abre o menu nas coordenadas de viewport informadas. */
  open(x: number, y: number): void {
    if (!this.isBrowser) {
      return;
    }

    if (this.overlayRef) {
      this.teardown();
    }

    this.previousFocus = this.document.activeElement as HTMLElement | null;

    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo({ x, y })
      .withPositions([
        { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'top', offsetX: 2, offsetY: 2 },
        { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'top', offsetX: -2, offsetY: 2 },
        { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'bottom', offsetX: 2, offsetY: -2 },
        { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'bottom', offsetX: -2, offsetY: -2 },
      ])
      .withFlexibleDimensions(false)
      .withPush(true)
      .withViewportMargin(8);

    this.overlayRef = this.overlay.create({
      positionStrategy,
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      panelClass: 'ahig-context-menu-pane',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });

    const portal = new TemplatePortal(this.panelTemplate(), this.viewContainerRef, {
      $implicit: this,
    });
    this.overlayRef.attach(portal);
    this.panelElement = this.overlayRef.overlayElement.querySelector<HTMLElement>(
      '.ahig-context-menu',
    );

    this.backdropSub = this.overlayRef.backdropClick().subscribe(() => this.close(true));

    this.openSignal.set(true);

    if (this.panelElement) {
      this.animation = this.gsapPresets.from(
        this.panelElement,
        { opacity: 0, scale: 0.96, y: -4 },
        { duration: 0.14, ease: 'power2.out' },
      );
    }

    // O conteúdo projetado só é inserido no DOM após o próximo render.
    afterNextRender(() => this.focusItem(0), { injector: this.injector });
  }

  /** Fecha o menu e, por padrão, devolve o foco ao elemento anterior. */
  close(restoreFocus = true): void {
    if (!this.overlayRef || this.closing) {
      return;
    }

    if (this.panelElement && this.gsapPresets.animated()) {
      this.closing = true;
      const panel = this.panelElement;
      this.animation?.kill();
      this.animation = this.gsapPresets.to(
        panel,
        {
          opacity: 0,
          scale: 0.98,
          onComplete: () => this.finishClose(restoreFocus),
        },
        { duration: 0.12, ease: 'power2.in' },
      );
      return;
    }

    this.finishClose(restoreFocus);
  }

  /** Chamado pelo painel em clique de item (fecha ao selecionar). */
  protected onPanelClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    const item = target?.closest('[role="menuitem"]') as HTMLElement | null;

    if (!item) {
      return;
    }

    const isDisabled = item.hasAttribute('disabled') || item.getAttribute('aria-disabled') === 'true';
    if (!isDisabled) {
      this.close(true);
    }
  }

  /** Teclado do menu: setas/Home/End, `Esc` e `Tab`. */
  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close(true);
      return;
    }

    if (event.key === 'Tab') {
      // Fecha sem animação para o foco voltar ao gatilho antes do próximo Tab.
      event.preventDefault();
      this.finishCloseNow(true);
      return;
    }

    const items = this.enabledItems();
    if (items.length === 0) {
      return;
    }

    const current = items.findIndex((item) =>
      item.contains(this.document.activeElement as HTMLElement | null),
    );
    let next = -1;

    if (event.key === 'ArrowDown') {
      next = current < 0 ? 0 : (current + 1) % items.length;
    } else if (event.key === 'ArrowUp') {
      next = current < 0 ? items.length - 1 : (current - 1 + items.length) % items.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = items.length - 1;
    }

    if (next < 0) {
      return;
    }

    event.preventDefault();
    items[next]?.focus();
  }

  private finishCloseNow(restoreFocus: boolean): void {
    if (!this.overlayRef) {
      return;
    }

    this.animation?.kill();
    this.animation = null;
    this.finishClose(restoreFocus);
  }

  private finishClose(restoreFocus: boolean): void {
    const previousFocus = this.previousFocus;
    this.animation?.kill();
    this.animation = null;
    this.teardown();
    this.closed.emit();

    if (restoreFocus) {
      previousFocus?.focus({ preventScroll: true });
    }
  }

  private teardown(): void {
    this.animation?.kill();
    this.animation = null;
    this.backdropSub?.unsubscribe();
    this.backdropSub = null;
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.panelElement = null;
    this.previousFocus = null;
    this.closing = false;
    this.openSignal.set(false);
  }

  private focusItem(index: number): void {
    const items = this.enabledItems();
    if (items.length === 0) {
      this.panelElement?.focus({ preventScroll: true });
      return;
    }

    const next = ((index % items.length) + items.length) % items.length;
    items[next]?.focus();
  }
}
