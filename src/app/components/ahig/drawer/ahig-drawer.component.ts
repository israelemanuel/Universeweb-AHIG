import { A11yModule } from '@angular/cdk/a11y';
import { Overlay, type OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { DOCUMENT, NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  PLATFORM_ID,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  booleanAttribute,
  computed,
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
import { AhigButtonComponent } from '../button/ahig-button.component';
import { AhigIconComponent } from '../icon/ahig-icon.component';

export type AhigDrawerPosition = 'left' | 'right' | 'bottom';
export type AhigDrawerSize = 'sm' | 'md' | 'lg' | 'full';

/**
 * AHIG Drawer — painel deslizante em Liquid Glass (`surface-sheet`) com foco capturado,
 * `@angular/cdk/overlay` e movimento em GPU (`translate3d`).
 */
@Component({
  selector: 'ahig-drawer',
  imports: [
    A11yModule,
    NgTemplateOutlet,
    LiquidGlassDirective,
    SpotlightBorderDirective,
    AhigButtonComponent,
    AhigIconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #drawerTpl>
      <div
        class="ahig-drw"
        [class.ahig-drw--contained]="contained()"
        [attr.data-pos]="position()"
        [attr.data-size]="size()"
      >
        @if (contained() && hasBackdrop()) {
          <div class="ahig-drw__backdrop" (click)="closeOnBackdrop() && requestClose()"></div>
        }

        <div
          #panelEl
          class="ahig-drw__panel"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="title() || ariaLabel()"
          [cdkTrapFocus]="trapFocus()"
          [cdkTrapFocusAutoCapture]="trapFocus()"
          ahigGlass="surface-sheet"
          ahigSpotlight
          [ahigSpotlightRadius]="260"
          (keydown.escape)="requestClose()"
        >
          @if (title() || showClose()) {
            <header class="ahig-drw__head">
              @if (title()) {
                <h2 class="ahig-drw__title">{{ title() }}</h2>
              }
              <ng-content select="[ahigDrawerHeader]" />
              @if (showClose()) {
                <ahig-button
                  icon
                  size="compact"
                  variant="glass"
                  ariaLabel="Fechar painel"
                  (pressed)="requestClose()"
                >
                  <ahig-icon name="close" [size]="16" />
                </ahig-button>
              }
            </header>
          }

          <div class="ahig-drw__body">
            <ng-content />
          </div>

          <footer class="ahig-drw__foot">
            <ng-content select="[ahigDrawerFooter]" />
          </footer>
        </div>
      </div>
    </ng-template>

    @if (contained() && open()) {
      <div class="ahig-drw-inline">
        <ng-container *ngTemplateOutlet="drawerTpl" />
      </div>
    }
  `,
  styles: `
    :host { display: block; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }
    h2 { margin: 0; }

    .ahig-drw-inline { position: absolute; inset: 0; z-index: 20; overflow: hidden; }
    .ahig-drw { display: flex; width: 100%; height: 100%; pointer-events: none; }
    .ahig-drw--contained { position: relative; }
    .ahig-drw[data-pos='left'] { justify-content: flex-start; align-items: stretch; }
    .ahig-drw[data-pos='right'] { justify-content: flex-end; align-items: stretch; }
    .ahig-drw[data-pos='bottom'] { justify-content: stretch; align-items: flex-end; }

    .ahig-drw__backdrop {
      position: absolute; inset: 0; pointer-events: auto;
      background-color: var(--ahig-scrim); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
    }

    .ahig-drw__panel {
      position: relative; z-index: 1; display: flex; flex-direction: column; pointer-events: auto;
      width: min(var(--ahig-drw-w, 380px), 100vw); height: 100%; max-height: 100dvh;
      padding: var(--ahig-space-5); gap: var(--ahig-space-4); overflow: hidden;
    }

    .ahig-drw[data-size='sm'] { --ahig-drw-w: 300px; --ahig-drw-h: 35dvh; }
    .ahig-drw[data-size='md'] { --ahig-drw-w: 400px; --ahig-drw-h: 55dvh; }
    .ahig-drw[data-size='lg'] { --ahig-drw-w: 560px; --ahig-drw-h: 75dvh; }
    .ahig-drw[data-size='full'] { --ahig-drw-w: 100vw; --ahig-drw-h: 92dvh; }

    .ahig-drw[data-pos='left'] .ahig-drw__panel { border-radius: 0 var(--ahig-radius-xl) var(--ahig-radius-xl) 0; }
    .ahig-drw[data-pos='right'] .ahig-drw__panel { border-radius: var(--ahig-radius-xl) 0 0 var(--ahig-radius-xl); }
    .ahig-drw[data-pos='bottom'] .ahig-drw__panel {
      width: 100%; height: min(var(--ahig-drw-h, 55dvh), 92dvh);
      border-radius: var(--ahig-radius-xl) var(--ahig-radius-xl) 0 0;
    }

    .ahig-drw__head { display: flex; align-items: center; justify-content: space-between; gap: var(--ahig-space-2); }
    .ahig-drw__title { font-size: var(--ahig-font-size-title3); font-weight: var(--ahig-font-weight-bold); letter-spacing: var(--ahig-tracking-tight); }
    .ahig-drw__body { flex: 1 1 auto; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: var(--ahig-space-3); }
    .ahig-drw__foot:empty { display: none; }
    .ahig-drw__foot { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--ahig-space-2); padding-top: var(--ahig-space-2); border-top: 1px solid var(--ahig-separator); }
  `,
})
export class AhigDrawerComponent {
  private readonly overlay = inject(Overlay);
  private readonly vcr = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly drawerTpl = viewChild<TemplateRef<unknown>>('drawerTpl');
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelEl');

  readonly open = model(false);
  readonly contained = input(false, { transform: booleanAttribute });
  readonly position = input<AhigDrawerPosition>('right');
  readonly size = input<AhigDrawerSize>('md');
  readonly title = input<string>('');
  readonly ariaLabel = input<string>('Painel lateral');
  readonly hasBackdrop = input(true, { transform: booleanAttribute });
  readonly closeOnBackdrop = input(true, { transform: booleanAttribute });
  readonly showClose = input(true, { transform: booleanAttribute });
  readonly trapFocus = input(true, { transform: booleanAttribute });

  readonly closed = output<void>();

  private overlayRef: OverlayRef | null = null;
  private anim?: AhigAnimation;
  private previousActiveEl: HTMLElement | null = null;

  protected readonly enterVars = computed(() => {
    const pos = this.position();
    if (pos === 'left') return { xPercent: -100, yPercent: 0 };
    if (pos === 'right') return { xPercent: 100, yPercent: 0 };
    return { xPercent: 0, yPercent: 100 };
  });

  constructor() {
    effect(() => {
      const shouldOpen = this.open();
      const isContained = this.contained();
      if (!this.isBrowser || isContained) return;

      if (shouldOpen) {
        this.attachOverlay();
      } else {
        this.detachOverlay();
      }
    });

    this.destroyRef.onDestroy(() => {
      this.anim?.revert();
      this.overlayRef?.dispose();
      this.overlayRef = null;
    });
  }

  requestClose(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.closed.emit();
  }

  private attachOverlay(): void {
    if (this.overlayRef) return;
    const tpl = this.drawerTpl();
    if (!tpl) return;

    this.previousActiveEl = this.document.activeElement as HTMLElement | null;

    const strategy = this.overlay.position().global().width('100%').height('100%');
    this.overlayRef = this.overlay.create({
      positionStrategy: strategy,
      scrollStrategy: this.overlay.scrollStrategies.block(),
      hasBackdrop: this.hasBackdrop(),
      backdropClass: 'ahig-dialog-backdrop',
      panelClass: 'ahig-drawer-pane',
    });

    this.overlayRef.backdropClick().subscribe(() => {
      if (this.closeOnBackdrop()) {
        this.requestClose();
      }
    });

    this.overlayRef.keydownEvents().subscribe((event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.requestClose();
      }
    });

    this.overlayRef.attach(new TemplatePortal(tpl, this.vcr));

    afterNextRender(
      () => {
        const panel = this.panelRef()?.nativeElement;
        if (!panel) return;
        this.anim?.kill();
        const { xPercent, yPercent } = this.enterVars();
        this.anim = this.gsapPresets.from(
          panel,
          { xPercent, yPercent, opacity: 1 },
          { spring: 'micro', duration: 0.28 },
        );
      },
      { injector: this.injector },
    );
  }

  private detachOverlay(): void {
    if (!this.overlayRef) return;
    this.anim?.kill();
    this.overlayRef.dispose();
    this.overlayRef = null;
    this.previousActiveEl?.focus?.();
    this.previousActiveEl = null;
  }
}
