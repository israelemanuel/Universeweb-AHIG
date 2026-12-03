import { A11yModule } from '@angular/cdk/a11y';
import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  Injector,
  NgZone,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  afterNextRender,
  booleanAttribute,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigButtonComponent } from '../button/ahig-button.component';
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';
import { AhigDialogRef, type AhigDialogRect } from './ahig-dialog.service';
import { computeDialogOriginVars } from './dialog-motion.helper';

@Component({
  selector: 'ahig-dialog-double',
  imports: [
    A11yModule,
    CdkDrag,
    CdkDragHandle,
    LiquidGlassDirective,
    SpotlightBorderDirective,
    AhigButtonComponent,
    AhigIconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #dialogBody
      class="ahig-dialog-double"
      [class.ahig-dialog-double--sm]="dialogSm()"
      [class.ahig-dialog-double--md]="dialogMd()"
      [class.ahig-dialog-double--lg]="dialogLg()"
      [class.ahig-dialog-double--aside-open]="asideOpen()"
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="title()"
      cdkTrapFocus
      cdkTrapFocusAutoCapture
      cdkDrag
      [cdkDragDisabled]="disableDrag()"
      cdkDragRootElement=".cdk-overlay-pane"
      cdkDragBoundary=".cdk-overlay-container"
    >
      <!-- MAIN SURFACE -->
      <section
        #mainSurface
        class="ahig-dialog-double__main"
        ahigGlass="surface-modal"
        ahigSpotlight
        [attr.inert]="asideOpen() && !dialogMd() ? '' : null"
      >
        <div
          class="ahig-dialog-double__scrim"
          [class.is-visible]="asideOpen()"
          (click)="closeAside()"
          aria-hidden="true"
        ></div>

        <header
          class="ahig-dialog-double__header"
          [class.is-draggable]="!disableDrag()"
          cdkDragHandle
        >
          <div class="ahig-dialog-double__title-group">
            @if (icon(); as iconName) {
              <span class="ahig-dialog-double__icon" aria-hidden="true">
                <ahig-icon [name]="iconName" [size]="20" />
              </span>
            }
            <div class="ahig-dialog-double__titles">
              <h2 class="ahig-dialog-double__title">{{ title() }}</h2>
              @if (subtitle()) {
                <p class="ahig-dialog-double__subtitle">{{ subtitle() }}</p>
              }
            </div>
          </div>

          @if (showClose()) {
            <ahig-button
              icon
              size="compact"
              variant="glass"
              ariaLabel="Fechar diálogo"
              (pressed)="close()"
            >
              <ahig-icon name="close" [size]="16" />
            </ahig-button>
          }
        </header>

        <div class="ahig-dialog-double__body">
          <ng-content />
        </div>

        <footer class="ahig-dialog-double__footer">
          <ng-content select="[ahigDialogActions]" />
        </footer>
      </section>

      <!-- ASIDE SURFACE (order-last à direita) -->
      @if (asideOpen()) {
        <aside
          #asideSurface
          class="ahig-dialog-double__aside"
          [class.ahig-dialog-double__aside--overlay]="!dialogMd()"
          [attr.role]="!dialogMd() ? 'dialog' : null"
          [attr.aria-modal]="!dialogMd() ? 'true' : null"
          tabindex="-1"
          ahigGlass="surface-modal"
          ahigSpotlight
          [attr.aria-label]="asideTitle() || 'Painel auxiliar'"
        >
          <header class="ahig-dialog-double__aside-header">
            <h3 class="ahig-dialog-double__aside-title">{{ asideTitle() }}</h3>
            <ahig-button
              icon
              size="compact"
              variant="glass"
              ariaLabel="Fechar painel auxiliar"
              (pressed)="closeAside()"
            >
              <ahig-icon name="close" [size]="15" />
            </ahig-button>
          </header>

          <div class="ahig-dialog-double__aside-body">
            <ng-content select="[ahigDialogAside]" />
          </div>

          <footer class="ahig-dialog-double__aside-footer">
            <ng-content select="[ahigDialogAsideActions]" />
          </footer>
        </aside>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      max-width: 99dvw;
      max-height: 99dvh;
    }

    .ahig-dialog-double {
      position: relative;
      display: flex;
      flex-direction: row;
      align-items: stretch;
      gap: 0;
      width: min(98dvw, 580px);
      height: min(94dvh, 720px);
      max-width: 99dvw;
      max-height: 99dvh;
      border-radius: var(--ahig-radius-lg);
      overflow: hidden;
      resize: both;
      contain: layout;
    }

    .ahig-dialog-double--md {
      width: min(94dvw, 680px);
    }

    .ahig-dialog-double--lg {
      width: min(94dvw, 880px);
    }

    .ahig-dialog-double--md.ahig-dialog-double--aside-open {
      gap: var(--ahig-space-5);
      width: min(96dvw, 980px);
    }

    .ahig-dialog-double__main {
      position: relative;
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      min-width: 0;
      border-radius: var(--ahig-radius-xl);
      overflow: hidden;
    }

    .ahig-dialog-double__scrim {
      position: absolute;
      inset: 0;
      z-index: 40;
      opacity: 0;
      pointer-events: none;
      cursor: not-allowed;
      background-color: var(--ahig-scrim);
      -webkit-backdrop-filter: blur(2px);
      backdrop-filter: blur(2px);
      transition: opacity var(--ahig-duration-base) var(--ahig-ease-out);
    }

    .ahig-dialog-double__scrim.is-visible {
      opacity: 1;
      pointer-events: auto;
    }

    .ahig-dialog-double__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-space-3);
      flex: 0 0 auto;
      padding: var(--ahig-space-4) var(--ahig-space-4) 0;
    }

    .ahig-dialog-double--sm .ahig-dialog-double__header {
      padding: var(--ahig-space-6) var(--ahig-space-6) 0;
    }

    .ahig-dialog-double__header.is-draggable {
      cursor: move;
      touch-action: none;
    }

    .ahig-dialog-double__title-group {
      display: flex;
      align-items: center;
      gap: var(--ahig-space-3);
      min-width: 0;
    }

    .ahig-dialog-double__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      flex: 0 0 auto;
      border-radius: var(--ahig-radius-sm);
      background-color: var(--ahig-accent-soft);
      color: var(--ahig-accent);
    }

    .ahig-dialog-double__titles {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .ahig-dialog-double__title {
      font-size: var(--ahig-font-size-title3);
      line-height: var(--ahig-line-height-title3);
      font-weight: var(--ahig-font-weight-bold);
      color: var(--ahig-accent);
    }

    .ahig-dialog-double__subtitle {
      font-size: var(--ahig-font-size-footnote);
      color: var(--ahig-label-secondary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .ahig-dialog-double__body {
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      gap: var(--ahig-space-3);
      padding: var(--ahig-space-4);
    }

    .ahig-dialog-double--sm .ahig-dialog-double__body {
      gap: var(--ahig-space-5);
      padding: var(--ahig-space-6);
    }

    .ahig-dialog-double__footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: var(--ahig-space-3);
      flex: 0 0 auto;
      padding: var(--ahig-space-3) var(--ahig-space-4) var(--ahig-space-4);
      border-top: 1px solid var(--ahig-separator);
    }

    .ahig-dialog-double--sm .ahig-dialog-double__footer {
      padding: var(--ahig-space-4) var(--ahig-space-6) var(--ahig-space-6);
    }

    .ahig-dialog-double__footer:empty {
      display: none;
    }

    // ASIDE (order-last à direita)
    .ahig-dialog-double__aside {
      order: 99;
      position: relative;
      z-index: 50;
      display: flex;
      flex-direction: column;
      flex: 0 0 336px;
      width: 336px;
      min-width: 300px;
      height: 100%;
      padding: var(--ahig-space-6);
      gap: var(--ahig-space-4);
      border-radius: var(--ahig-radius-xl);
      overflow: hidden;
    }

    .ahig-dialog-double__aside--overlay {
      position: fixed;
      inset-block: 0;
      inset-inline-end: 0;
      width: 100%;
      flex: none;
    }

    .ahig-dialog-double__aside-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-space-2);
      flex: 0 0 auto;
    }

    .ahig-dialog-double__aside-title {
      font-size: var(--ahig-font-size-footnote);
      font-weight: var(--ahig-font-weight-bold);
      letter-spacing: var(--ahig-tracking-wide);
      text-transform: uppercase;
      color: var(--ahig-accent);
    }

    .ahig-dialog-double__aside-body {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-4);
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
    }

    .ahig-dialog-double__aside-footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: var(--ahig-space-3);
      flex: 0 0 auto;
    }

    .ahig-dialog-double__aside-footer:empty {
      display: none;
    }
  `,
})
export class AhigDialogDoubleComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly injector = inject(Injector);
  private readonly dialogRef = inject(AhigDialogRef, { optional: true });
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly ngZone = inject(NgZone);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly dialogBodyRef = viewChild.required<ElementRef<HTMLElement>>('dialogBody');
  private readonly mainSurfaceRef = viewChild.required<ElementRef<HTMLElement>>('mainSurface');
  private readonly asideSurfaceRef = viewChild<ElementRef<HTMLElement>>('asideSurface');

  readonly title = input<string>('Diálogo');
  readonly subtitle = input<string>('');
  readonly icon = input<AhigIconName | null>(null);
  readonly asideTitle = input<string>('Detalhes');
  readonly showClose = input(true, { transform: booleanAttribute });
  readonly disableDrag = input(false, { transform: booleanAttribute });

  readonly asideOpen = model<boolean>(false);
  readonly closed = output<void>();

  readonly dialogSm = signal(false);
  readonly dialogMd = signal(false);
  readonly dialogLg = signal(false);

  private resizeObserver?: ResizeObserver;
  private firstResize = true;
  private motionAnim?: AhigAnimation;
  private asideAnim?: AhigAnimation;
  private asidePreviousFocus: HTMLElement | null = null;
  private resizeHandler?: () => void;

  constructor() {
    this.dialogRef?.registerCloseHandler((result) => this.animateOutAndFinish(result));
    this.destroyRef.onDestroy(() => {
      this.motionAnim?.revert();
      this.asideAnim?.revert();
      this.resizeObserver?.disconnect();
    });
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      const vw = this.document.defaultView?.innerWidth ?? 0;
      this.updateBreakpoints(vw);
    }
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    const el = this.dialogBodyRef().nativeElement;

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const rectW = entries[0]?.contentRect?.width ?? 0;
        const offsetW = el.offsetWidth ?? 0;
        const measured = Math.max(rectW, offsetW);
        if (!this.firstResize && measured <= 0) return;

        const vw = this.document.defaultView?.innerWidth ?? 0;
        const width = measured > 0 ? Math.min(measured, vw) : vw;
        this.firstResize = false;

        this.ngZone.run(() => this.updateBreakpoints(vw));
      });
      this.resizeObserver.observe(el);
    }

    const view = this.document.defaultView;
    this.resizeHandler = () => {
      this.ngZone.run(() => this.updateBreakpoints(view?.innerWidth ?? 0));
    };
    view?.addEventListener('resize', this.resizeHandler, { passive: true });

    this.animateInFromTrigger(el, this.dialogRef?.triggerRect ?? null);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    if (this.resizeHandler) {
      this.document.defaultView?.removeEventListener('resize', this.resizeHandler);
    }
  }

  openAside(): void {
    if (this.asideOpen()) return;

    const mainEl = this.mainSurfaceRef().nativeElement;
    const flipState = this.dialogMd() ? this.gsapPresets.captureFlip([mainEl]) : null;

    this.asidePreviousFocus = this.document.activeElement as HTMLElement | null;
    this.asideOpen.set(true);

    if (!this.isBrowser) return;

    afterNextRender(() => {
      const asideEl = this.asideSurfaceRef()?.nativeElement;
      if (!this.dialogMd()) {
        (asideEl?.querySelector('button') as HTMLButtonElement | null)?.focus({ preventScroll: true });
      }
      if (flipState) {
        this.asideAnim?.kill();
        this.asideAnim = this.gsapPresets.flipFrom(
          flipState,
          { targets: mainEl },
          { spring: 'gentle', duration: 0.36 },
        );
      }

      if (asideEl) {
        this.gsapPresets.from(
          asideEl,
          { x: this.dialogMd() ? 28 : 80, opacity: 0 },
          { spring: 'snappy', duration: 0.36 },
        );
      }
    }, { injector: this.injector });
  }

  closeAside(): void {
    if (!this.asideOpen()) return;

    const previousFocus = this.asidePreviousFocus;
    const mainEl = this.mainSurfaceRef().nativeElement;
    const flipState = this.dialogMd() ? this.gsapPresets.captureFlip([mainEl]) : null;

    this.asideOpen.set(false);

    if (flipState) {
      afterNextRender(() => {
        this.asideAnim?.kill();
        this.asideAnim = this.gsapPresets.flipFrom(
          flipState,
          { targets: mainEl },
          { spring: 'gentle', duration: 0.3 },
        );
      }, { injector: this.injector });
    }

    if (!this.dialogMd()) {
      afterNextRender(() => previousFocus?.focus({ preventScroll: true }), {
        injector: this.injector,
      });
    }
    this.asidePreviousFocus = null;
  }

  close(): void {
    if (this.dialogRef) {
      this.dialogRef.close();
    } else {
      this.closed.emit();
    }
  }

  private updateBreakpoints(width: number): void {
    if (width <= 0) return;
    this.dialogSm.set(width >= 640);
    this.dialogMd.set(width >= 768);
    this.dialogLg.set(width >= 1024);
  }

  private animateInFromTrigger(el: HTMLElement, triggerRect: AhigDialogRect | null): void {
    const vars = computeDialogOriginVars(el, triggerRect);
    this.motionAnim?.kill();
    this.motionAnim = this.gsapPresets.from(
      el,
      { ...vars, opacity: 0 },
      { spring: 'snappy', duration: 0.45 },
    );
  }

  private animateOutAndFinish(result?: unknown): void {
    if (!this.isBrowser || !this.gsapPresets.animated()) {
      this.dialogRef?.finishClose(result);
      return;
    }

    const el = this.dialogBodyRef().nativeElement;
    const vars = computeDialogOriginVars(el, this.dialogRef?.triggerRect ?? null);

    if (this.dialogRef?.overlayRef.backdropElement) {
      this.gsapPresets.to(
        this.dialogRef.overlayRef.backdropElement,
        { opacity: 0 },
        { duration: 0.18, ease: 'power2.in' },
      );
    }

    this.motionAnim?.kill();
    this.motionAnim = this.gsapPresets.to(
      el,
      {
        ...vars,
        opacity: 0,
        onComplete: () => this.dialogRef?.finishClose(result),
      },
      { duration: 0.2, ease: 'power3.in' },
    );
  }
}
