import { A11yModule } from '@angular/cdk/a11y';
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
  booleanAttribute,
  effect,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigIconComponent } from '../icon/ahig-icon.component';

let nextActionSheetId = 0;

/**
 * AHIG Action Sheet — folha de ações inferior em Liquid Glass (`surface-sheet`)
 * com `@angular/cdk/overlay`.
 *
 * ```html
 * <ahig-action-sheet
 *   [(open)]="open"
 *   title="Compartilhar"
 *   description="Escolha um destino"
 *   ariaLabel="Ações de compartilhamento"
 * >
 *   <button ahigActionSheetActions type="button" (click)="copy()">Copiar link</button>
 *   <button ahigActionSheetActions type="button" (click)="save()">Salvar</button>
 * </ahig-action-sheet>
 * ```
 *
 * Contrato público:
 *  - `open` (model two-way) controla a folha;
 *  - `title`, `description` e `ariaLabel` (fallback quando não há título);
 *  - `dismissible` (`true`) permite `Esc`, backdrop e botão de fechar;
 *  - `closed` emite depois que a folha sai do DOM;
 *  - ações projetadas com o atributo `[ahigActionSheetActions]`.
 *
 * Acessibilidade: `role="dialog"`, `aria-modal="true"`, focus trap com foco
 * inicial, `Esc`/backdrop fecham (quando `dismissible`) e o foco retorna.
 * Entrada/saída usam apenas `transform`/`opacity` (GPU/`translate3d`), e no
 * SSR o overlay não é criado — nada de `opacity: 0` no HTML do servidor.
 */
@Component({
  selector: 'ahig-action-sheet',
  imports: [A11yModule, LiquidGlassDirective, SpotlightBorderDirective, AhigIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #sheetTemplate>
      <div
        #panel
        class="ahig-action-sheet"
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        [attr.aria-labelledby]="title() ? titleId : null"
        [attr.aria-label]="title() ? null : ariaLabel()"
        [attr.aria-describedby]="description() ? descriptionId : null"
        cdkTrapFocus
        cdkTrapFocusAutoCapture
        ahigGlass="surface-sheet"
        ahigSpotlight
        [ahigSpotlightRadius]="300"
        (keydown)="onPanelKeydown($event)"
      >
        <div class="ahig-action-sheet__grabber" aria-hidden="true"></div>

        @if (title() || description() || dismissible()) {
          <header class="ahig-action-sheet__head">
            <div class="ahig-action-sheet__heading">
              @if (title()) {
                <h2 class="ahig-action-sheet__title" [id]="titleId">{{ title() }}</h2>
              }
              @if (description()) {
                <p class="ahig-action-sheet__description" [id]="descriptionId">{{ description() }}</p>
              }
            </div>

            @if (dismissible()) {
              <button
                type="button"
                class="ahig-action-sheet__close"
                aria-label="Fechar"
                (click)="close()"
              >
                <ahig-icon name="close" [size]="16" />
              </button>
            }
          </header>
        }

        <div class="ahig-action-sheet__actions">
          <ng-content select="[ahigActionSheetActions]" />
        </div>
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

    h2,
    p {
      margin: 0;
    }

    .ahig-action-sheet {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-4);
      width: 100%;
      max-width: 640px;
      max-height: min(88dvh, 720px);
      margin-inline: auto;
      padding: var(--ahig-space-3) var(--ahig-space-5)
        calc(var(--ahig-pad-sheet) + var(--ahig-safe-bottom));
      overflow-y: auto;
      border-radius: var(--ahig-radius-sheet) var(--ahig-radius-sheet) 0 0;
      color: var(--ahig-label-primary);
      font-family: var(--ahig-font-sans);
    }

    .ahig-action-sheet:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: -2px;
    }

    .ahig-action-sheet__grabber {
      width: 36px;
      height: var(--ahig-space-1);
      margin-inline: auto;
      border-radius: var(--ahig-radius-pill);
      background-color: var(--ahig-fill-primary);
    }

    .ahig-action-sheet__head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--ahig-space-3);
      padding-inline: var(--ahig-space-1);
    }

    .ahig-action-sheet__heading {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-1);
      min-width: 0;
    }

    .ahig-action-sheet__title {
      font-size: var(--ahig-font-size-title3);
      font-weight: var(--ahig-font-weight-semibold);
      line-height: var(--ahig-line-height-title3);
      letter-spacing: var(--ahig-tracking-tight);
    }

    .ahig-action-sheet__description {
      font-size: var(--ahig-font-size-footnote);
      line-height: var(--ahig-line-height-footnote);
      color: var(--ahig-label-secondary);
    }

    .ahig-action-sheet__close {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      justify-content: center;
      width: var(--ahig-touch-target);
      height: var(--ahig-touch-target);
      margin: calc(var(--ahig-space-2) * -1);
      border: 0;
      border-radius: var(--ahig-radius-circle);
      background-color: transparent;
      color: var(--ahig-label-secondary);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    .ahig-action-sheet__close:hover {
      background-color: var(--ahig-fill-tertiary);
      color: var(--ahig-label-primary);
    }

    .ahig-action-sheet__close:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 1px;
    }

    .ahig-action-sheet__actions {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: var(--ahig-space-2);
      min-width: 0;
    }

    .ahig-action-sheet__actions:empty {
      display: none;
    }

    @media (pointer: coarse) {
      .ahig-action-sheet {
        padding-inline: var(--ahig-pad-card);
      }
    }
  `,
})
export class AhigActionSheetComponent {
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly sheetTemplate = viewChild.required<TemplateRef<unknown>>('sheetTemplate');

  /** Estado two-way da folha. */
  readonly open = model(false);

  /** Título visível (também vira o nome acessível via `aria-labelledby`). */
  readonly title = input<string>('');

  /** Descrição opcional, ligada com `aria-describedby`. */
  readonly description = input<string>('');

  /** Fallback de nome acessível quando não há `title`. */
  readonly ariaLabel = input<string>('Ações');

  /** `false` bloqueia `Esc`, backdrop e botão de fechar. */
  readonly dismissible = input(true, { transform: booleanAttribute });

  /** Emitido depois que a folha é fechada e removida do DOM. */
  readonly closed = output<void>();

  private readonly uid = ++nextActionSheetId;
  protected readonly titleId = `ahig-action-sheet-title-${this.uid}`;
  protected readonly descriptionId = `ahig-action-sheet-desc-${this.uid}`;

  private overlayRef: OverlayRef | null = null;
  private panelElement: HTMLElement | null = null;
  private previousFocus: HTMLElement | null = null;
  private backdropSub: { unsubscribe(): void } | null = null;
  private animation: AhigAnimation | null = null;
  private closing = false;

  constructor() {
    effect(() => {
      const shouldOpen = this.open();

      if (!this.isBrowser) {
        return;
      }

      if (shouldOpen) {
        this.attachOverlay();
      } else if (this.overlayRef && !this.closing) {
        this.animateClose();
      }
    });

    this.destroyRef.onDestroy(() => {
      this.animation?.revert();
      this.animation = null;
      this.backdropSub?.unsubscribe();
      this.backdropSub = null;
      this.overlayRef?.dispose();
      this.overlayRef = null;
    });
  }

  /** Fecha a folha (programaticamente ignora `dismissible`). */
  close(): void {
    if (!this.isBrowser) {
      return;
    }

    if (this.open()) {
      this.open.set(false);
      return;
    }

    if (this.overlayRef && !this.closing) {
      this.animateClose();
    }
  }

  /** `Esc` fecha somente quando `dismissible`. */
  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.dismissible()) {
      event.preventDefault();
      event.stopPropagation();
      this.close();
    }
  }

  private attachOverlay(): void {
    if (this.overlayRef) {
      this.animation?.kill();
      this.animation = null;
      this.disposeOverlay(false);
    }

    const template = this.sheetTemplate();
    if (!template) {
      return;
    }

    this.previousFocus = this.document.activeElement as HTMLElement | null;

    this.overlayRef = this.overlay.create({
      positionStrategy: this.overlay.position().global().bottom('0'),
      width: '100%',
      hasBackdrop: true,
      backdropClass: 'ahig-dialog-backdrop',
      panelClass: 'ahig-action-sheet-pane',
      scrollStrategy: this.overlay.scrollStrategies.block(),
    });

    this.backdropSub = this.overlayRef.backdropClick().subscribe(() => {
      if (this.dismissible()) {
        this.close();
      }
    });

    this.overlayRef.attach(new TemplatePortal(template, this.viewContainerRef));
    this.panelElement = this.overlayRef.overlayElement.querySelector<HTMLElement>(
      '.ahig-action-sheet',
    );

    if (this.panelElement) {
      this.animation = this.gsapPresets.from(
        this.panelElement,
        { yPercent: 100, opacity: 0 },
        { duration: 0.34, ease: 'power3.out' },
      );

      // Foco imediato + reforço pós-render para ambientes onde o CDK não
      // captura o foco no attach (SSR/testes com portal recém-inserido).
      (this.panelElement.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ) ?? this.panelElement).focus({ preventScroll: true });

      afterNextRender(
        () => {
          const panel = this.panelElement;
          if (!panel || panel.contains(this.document.activeElement)) {
            return;
          }

          const focusable = panel.querySelector<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          );
          (focusable ?? panel).focus({ preventScroll: true });
        },
        { injector: this.injector },
      );
    }
  }

  private animateClose(): void {
    if (!this.overlayRef || this.closing) {
      return;
    }

    this.closing = true;

    if (this.panelElement && this.gsapPresets.animated()) {
      const panel = this.panelElement;
      this.animation?.kill();
      this.animation = this.gsapPresets.to(
        panel,
        { yPercent: 100, opacity: 0, onComplete: () => this.finishClose() },
        { duration: 0.2, ease: 'power2.in' },
      );
      return;
    }

    this.finishClose();
  }

  private finishClose(): void {
    const previousFocus = this.previousFocus;
    this.animation?.kill();
    this.animation = null;
    this.disposeOverlay(false);
    this.closed.emit();

    previousFocus?.focus({ preventScroll: true });
  }

  private disposeOverlay(restoreFocus: boolean): void {
    const previousFocus = this.previousFocus;

    this.backdropSub?.unsubscribe();
    this.backdropSub = null;
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.panelElement = null;
    this.previousFocus = null;
    this.closing = false;

    if (restoreFocus) {
      previousFocus?.focus({ preventScroll: true });
    }
  }
}
