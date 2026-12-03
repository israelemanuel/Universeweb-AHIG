import { A11yModule } from '@angular/cdk/a11y';
import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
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
import { AhigButtonComponent } from '../button/ahig-button.component';
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';
import { AhigDialogRef, type AhigDialogRect } from './ahig-dialog.service';
import { computeDialogOriginVars } from './dialog-motion.helper';

@Component({
  selector: 'ahig-dialog',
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
      class="ahig-dialog"
      [class.ahig-dialog--inline]="inline()"
      [class.ahig-dialog--sm]="dialogSm()"
      [class.ahig-dialog--md]="dialogMd()"
      [class.ahig-dialog--lg]="dialogLg()"
      [attr.role]="inline() ? 'region' : 'dialog'"
      [attr.aria-modal]="inline() ? null : 'true'"
      [attr.aria-label]="title()"
      [cdkTrapFocus]="!inline()"
      [cdkTrapFocusAutoCapture]="!inline()"
      cdkDrag
      [cdkDragDisabled]="disableDrag() || inline()"
      cdkDragRootElement=".cdk-overlay-pane"
      cdkDragBoundary=".cdk-overlay-container"
      ahigGlass="surface-modal"
      ahigSpotlight
      [ahigSpotlightRadius]="260"
    >
      <header
        class="ahig-dialog__header"
        [class.ahig-dialog__header--draggable]="!disableDrag()"
        cdkDragHandle
      >
        <div class="ahig-dialog__title-group">
          @if (icon(); as iconName) {
            <span class="ahig-dialog__icon" aria-hidden="true">
              <ahig-icon [name]="iconName" [size]="20" />
            </span>
          }
          <div class="ahig-dialog__titles">
            <h2 class="ahig-dialog__title">{{ title() }}</h2>
            @if (subtitle()) {
              <p class="ahig-dialog__subtitle">{{ subtitle() }}</p>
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

      <div class="ahig-dialog__body">
        <ng-content />
      </div>

      <footer class="ahig-dialog__footer">
        <ng-content select="[ahigDialogActions]" />
      </footer>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      max-width: 99dvw;
      max-height: 99dvh;
    }

    .ahig-dialog {
      display: flex;
      flex-direction: column;
      width: min(94dvw, 560px);
      max-width: 99dvw;
      max-height: 92dvh;
      border-radius: var(--ahig-radius-modal);
      overflow: hidden;
      resize: both;
      contain: layout;
    }

    .ahig-dialog--md {
      width: min(92dvw, 680px);
    }

    .ahig-dialog--lg {
      width: min(90dvw, 820px);
    }

    .ahig-dialog--inline {
      width: 100%;
      max-width: 100%;
      max-height: 100%;
      resize: none;
    }

    .ahig-dialog__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-space-3);
      flex: 0 0 auto;
      padding: var(--ahig-space-4) var(--ahig-space-4) 0;
    }

    .ahig-dialog--sm .ahig-dialog__header {
      padding: var(--ahig-space-6) var(--ahig-space-6) 0;
    }

    .ahig-dialog__header--draggable {
      cursor: move;
      touch-action: none;
    }

    .ahig-dialog__title-group {
      display: flex;
      align-items: center;
      gap: var(--ahig-space-3);
      min-width: 0;
      flex: 1 1 auto;
    }

    .ahig-dialog__icon {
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

    .ahig-dialog__titles {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .ahig-dialog__title {
      font-size: var(--ahig-font-size-title3);
      line-height: var(--ahig-line-height-title3);
      font-weight: var(--ahig-font-weight-bold);
      color: var(--ahig-accent);
      margin: 0;
    }

    .ahig-dialog__subtitle {
      font-size: var(--ahig-font-size-footnote);
      color: var(--ahig-label-secondary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .ahig-dialog__body {
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      gap: var(--ahig-space-3);
      padding: var(--ahig-space-4);
    }

    .ahig-dialog--sm .ahig-dialog__body {
      gap: var(--ahig-space-4);
      padding: var(--ahig-space-6);
    }

    .ahig-dialog__footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: var(--ahig-space-3);
      flex: 0 0 auto;
      padding: var(--ahig-space-3) var(--ahig-space-4) var(--ahig-space-4);
      border-top: 1px solid var(--ahig-separator);
    }

    .ahig-dialog--sm .ahig-dialog__footer {
      padding: var(--ahig-space-4) var(--ahig-space-6) var(--ahig-space-6);
    }

    .ahig-dialog__footer:empty {
      display: none;
    }
  `,
})
export class AhigDialogComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly dialogRef = inject(AhigDialogRef, { optional: true });
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly ngZone = inject(NgZone);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly dialogBodyRef = viewChild.required<ElementRef<HTMLElement>>('dialogBody');

  readonly title = input<string>('Diálogo');
  readonly subtitle = input<string>('');
  readonly icon = input<AhigIconName | null>(null);
  readonly showClose = input(true, { transform: booleanAttribute });
  readonly disableDrag = input(false, { transform: booleanAttribute });
  readonly inline = input(false, { transform: booleanAttribute });

  readonly closed = output<void>();

  readonly dialogSm = signal(false);
  readonly dialogMd = signal(false);
  readonly dialogLg = signal(false);

  private resizeObserver?: ResizeObserver;
  private firstResize = true;
  private motionAnim?: AhigAnimation;

  constructor() {
    this.dialogRef?.registerCloseHandler((result) => this.animateOutAndFinish(result));
    this.destroyRef.onDestroy(() => {
      this.motionAnim?.revert();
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
        const width = this.firstResize ? (measured > 0 ? measured : vw) : measured;
        this.firstResize = false;

        this.ngZone.run(() => this.updateBreakpoints(width));
      });
      this.resizeObserver.observe(el);
    }

    this.animateInFromTrigger(el, this.dialogRef?.triggerRect ?? null);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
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
      { spring: 'snappy', duration: 0.44 },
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
