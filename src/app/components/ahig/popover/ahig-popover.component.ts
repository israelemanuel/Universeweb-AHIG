import { Overlay, type OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { DOCUMENT, NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  PLATFORM_ID,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  booleanAttribute,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

let nextPopoverId = 0;

/**
 * AHIG Popover — painel flutuante em Liquid Glass (`surface-popover`) ancorado
 * a um gatilho via `@angular/cdk/overlay`.
 *
 * ```html
 * <button [ahigPopoverTriggerFor]="popover">Filtros</button>
 * <ahig-popover #popover ariaLabel="Filtros da lista">
 *   <label>…</label>
 *   <button type="button">Aplicar</button>
 * </ahig-popover>
 * ```
 *
 * Contrato público:
 *  - `ariaLabel`: nome acessível quando o conteúdo não tem título próprio;
 *  - `closeOnOutsideClick`: light dismiss pelo backdrop (padrão `true`);
 *  - `isOpen`: signal somente leitura;
 *  - `open(trigger)`, `toggle(trigger)` e `close(restoreFocus?)`.
 *
 * Acessibilidade: `role="dialog"` (não é menu), foco inicial no primeiro
 * elemento focável, setas/Home/End navegam, `Tab` circula dentro do painel,
 * `Esc` fecha e o foco retorna ao gatilho. Toda a camada de overlay é
 * client-only — no SSR apenas o template é emitido.
 */
@Component({
  selector: 'ahig-popover',
  imports: [NgTemplateOutlet, LiquidGlassDirective, SpotlightBorderDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.ahig-popover-host--inline]': 'inline()',
  },
  template: `
    <ng-template #panelTemplate>
      <div
        #panel
        class="ahig-popover"
        [attr.id]="popoverId"
        [attr.role]="inline() ? 'region' : 'dialog'"
        [attr.tabindex]="inline() ? null : -1"
        [attr.aria-label]="ariaLabel()"
        ahigGlass="surface-popover"
        ahigSpotlight
        [ahigSpotlightRadius]="240"
        (keydown)="onPanelKeydown($event)"
      >
        <div class="ahig-popover__content"><ng-content /></div>
      </div>
    </ng-template>

    @if (inline()) {
      <ng-container *ngTemplateOutlet="panelTemplate" />
    }
  `,
  styles: `
    :host {
      display: none;
    }

    :host(.ahig-popover-host--inline) {
      display: block;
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

    .ahig-popover {
      display: flex;
      flex-direction: column;
      min-width: min(220px, calc(100vw - var(--ahig-space-4)));
      max-width: min(360px, calc(100vw - var(--ahig-space-4)));
      max-height: min(70dvh, 460px);
      padding: var(--ahig-pad-card);
      overflow: auto;
      border-radius: var(--ahig-radius-popover);
      color: var(--ahig-label-primary);
      font-family: var(--ahig-font-sans);
    }

    .ahig-popover:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    .ahig-popover__content {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-2);
      min-width: 0;
    }
  `,
})
export class AhigPopoverComponent {
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly panelTemplate = viewChild.required<TemplateRef<unknown>>('panelTemplate');

  /** Nome acessível do painel. */
  readonly ariaLabel = input<string>('Popover');

  /** `false` mantém o painel aberto ao clicar no backdrop. */
  readonly closeOnOutsideClick = input(true, { transform: booleanAttribute });

  /** Renderiza o painel inline sem abrir via CDK Overlay (útil em previews). */
  readonly inline = input(false, { transform: booleanAttribute });

  /** Emitido depois que o painel é fechado e removido do DOM. */
  readonly closed = output<void>();

  /** ID estável usado pelo gatilho em `aria-controls`. */
  readonly popoverId = `ahig-popover-${++nextPopoverId}`;

  private readonly openSignal = signal(false);
  /** Estado reativo do painel. */
  readonly isOpen = this.openSignal.asReadonly();

  private overlayRef: OverlayRef | null = null;
  private panelElement: HTMLElement | null = null;
  private triggerElement: HTMLElement | null = null;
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

  /** Abre o painel ancorado no gatilho informado. */
  open(trigger: HTMLElement): void {
    if (!this.isBrowser) {
      return;
    }

    if (this.overlayRef) {
      this.teardown();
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
      panelClass: 'ahig-popover-pane',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });

    const portal = new TemplatePortal(this.panelTemplate(), this.viewContainerRef, {
      $implicit: this,
    });
    this.overlayRef.attach(portal);
    this.panelElement = this.overlayRef.overlayElement.querySelector<HTMLElement>('.ahig-popover');

    this.backdropSub = this.overlayRef.backdropClick().subscribe(() => {
      if (this.closeOnOutsideClick()) {
        this.close(true);
      }
    });

    this.openSignal.set(true);

    if (this.panelElement) {
      this.animation = this.gsapPresets.from(
        this.panelElement,
        { opacity: 0, y: -6, scale: 0.98 },
        { duration: 0.18, ease: 'power2.out' },
      );
    }

    // Tenta imediatamente e reforça após o próximo render: o conteúdo
    // projetado pode ser inserido no portal depois do attach.
    this.focusFirst();
    afterNextRender(() => this.focusFirst(), { injector: this.injector });
  }

  /** Alterna o painel a partir do gatilho. */
  toggle(trigger: HTMLElement): void {
    if (this.overlayRef) {
      this.close(true);
      return;
    }

    this.open(trigger);
  }

  /**
   * Fecha o painel. Por padrão devolve o foco ao gatilho.
   * A saída anima apenas `opacity`/`transform`.
   */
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

  /** Chamado pelo painel quando o usuário pressiona `Esc`. */
  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close(true);
      return;
    }

    if (event.key === 'Tab') {
      this.handleTab(event);
      return;
    }

    if (this.isTextEntry(event.target)) {
      return;
    }

    const focusables = this.focusables();
    if (focusables.length === 0) {
      return;
    }

    const current = focusables.indexOf(this.document.activeElement as HTMLElement);
    let next = -1;

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      next = current < 0 ? 0 : (current + 1) % focusables.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      next = current < 0 ? focusables.length - 1 : (current - 1 + focusables.length) % focusables.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = focusables.length - 1;
    }

    if (next < 0) {
      return;
    }

    event.preventDefault();
    focusables[next]?.focus({ preventScroll: true });
  }

  private handleTab(event: KeyboardEvent): void {
    const focusables = this.focusables();
    if (focusables.length === 0) {
      event.preventDefault();
      this.panelElement?.focus({ preventScroll: true });
      return;
    }

    const current = focusables.indexOf(this.document.activeElement as HTMLElement);

    if (event.shiftKey) {
      if (current <= 0) {
        event.preventDefault();
        focusables[focusables.length - 1]?.focus({ preventScroll: true });
      }
      return;
    }

    if (current === -1 || current === focusables.length - 1) {
      event.preventDefault();
      focusables[0]?.focus({ preventScroll: true });
    }
  }

  private finishClose(restoreFocus: boolean): void {
    const trigger = this.triggerElement;
    this.animation?.kill();
    this.animation = null;
    this.teardown();
    this.closed.emit();

    if (restoreFocus) {
      this.focusTrigger(trigger);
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
    this.triggerElement = null;
    this.closing = false;
    this.openSignal.set(false);
  }

  private focusFirst(): void {
    const focusables = this.focusables();
    const target = focusables[0] ?? this.panelElement;
    target?.focus({ preventScroll: true });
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

  private focusables(): HTMLElement[] {
    if (!this.panelElement) {
      return [];
    }

    const selector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    return [...this.panelElement.querySelectorAll<HTMLElement>(selector)].filter(
      (element) => element.getAttribute('aria-hidden') !== 'true',
    );
  }

  private isTextEntry(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) {
      return false;
    }

    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }
}
