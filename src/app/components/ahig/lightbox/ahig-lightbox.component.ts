import { A11yModule } from '@angular/cdk/a11y';
import { Overlay, type OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  TemplateRef,
  ViewContainerRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  type EmbeddedViewRef,
} from '@angular/core';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { ElasticGlassDirective } from '../../../core/glass/elastic-glass.directive';
import { GlassPreferencesService } from '../../../core/glass/glass-preferences.service';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigIconComponent } from '../icon/ahig-icon.component';

export interface AhigLightboxItem {
  readonly src: string;
  readonly alt?: string;
  readonly title?: string;
  readonly description?: string;
}

/**
 * AHIG Lightbox — visualizador fullscreen em CDK Overlay com focus trap,
 * `Esc`, setas prev/next e zoom em GPU (`scale3d`).
 *
 * ```html
 * <ahig-lightbox [items]="images" [(open)]="open" />
 * ```
 */
@Component({
  selector: 'ahig-lightbox',
  imports: [
    A11yModule,
    LiquidGlassDirective,
    SpotlightBorderDirective,
    ElasticGlassDirective,
    AhigIconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #lightboxTpl>
      <div
        #root
        class="ahig-lightbox"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="ariaLabel()"
        cdkTrapFocus
        cdkTrapFocusAutoCapture
        (click)="onBackdropClick($event)"
        (keydown)="onKeydown($event)"
      >
        <button
          type="button"
          class="ahig-lightbox__close"
          ahigGlass="overlay-control"
          ahigSpotlight
          [ahigSpotlightRadius]="120"
          [ahigElastic]="0.22"
          aria-label="Fechar visualizador"
          (click)="close()"
        >
          <span class="ahig-lightbox__btn-glyph">
            <ahig-icon name="close" [size]="20" />
          </span>
        </button>

        @if (activeItem(); as item) {
          <figure class="ahig-lightbox__figure" ahigGlass="surface-modal" ahigSpotlight>
            <div class="ahig-lightbox__stage">
              <img
                class="ahig-lightbox__image"
                [class.ahig-lightbox__image--zoomed]="zoomed()"
                [src]="item.src"
                [alt]="item.alt || item.title || 'Imagem ampliada'"
                draggable="false"
                (dblclick)="toggleZoom()"
              />
            </div>

            @if (item.title || item.description) {
              <figcaption class="ahig-lightbox__caption">
                @if (item.title) {
                  <h2 class="ahig-lightbox__title">{{ item.title }}</h2>
                }
                @if (item.description) {
                  <p class="ahig-lightbox__description">{{ item.description }}</p>
                }
              </figcaption>
            }
          </figure>
        }

        <div class="ahig-lightbox__dock">
          <div class="ahig-lightbox__controls" ahigGlass="surface-capsule" ahigSpotlight>
            <button
              type="button"
              class="ahig-lightbox__button"
              ahigGlass="overlay-control"
              ahigSpotlight
              [ahigSpotlightRadius]="110"
              [ahigElastic]="0.2"
              aria-label="Imagem anterior"
              [disabled]="items().length < 2"
              (click)="prev()"
            >
              <span class="ahig-lightbox__btn-glyph">
                <ahig-icon name="chevron-left" [size]="20" />
              </span>
            </button>

            <span class="ahig-lightbox__counter" aria-live="polite">
              {{ currentIndex() + 1 }} / {{ items().length }}
            </span>

            <button
              type="button"
              class="ahig-lightbox__button"
              ahigGlass="overlay-control"
              ahigSpotlight
              [ahigSpotlightRadius]="110"
              [ahigElastic]="0.2"
              aria-label="Próxima imagem"
              [disabled]="items().length < 2"
              (click)="next()"
            >
              <span class="ahig-lightbox__btn-glyph">
                <ahig-icon name="chevron-right" [size]="20" />
              </span>
            </button>

            <span class="ahig-lightbox__divider" aria-hidden="true"></span>

            <button
              type="button"
              class="ahig-lightbox__button ahig-lightbox__button--zoom"
              ahigGlass="overlay-control"
              ahigSpotlight
              [ahigSpotlightRadius]="110"
              [ahigElastic]="0.2"
              [attr.aria-label]="zoomed() ? 'Reduzir zoom' : 'Ampliar imagem'"
              [attr.aria-pressed]="zoomed()"
              (click)="toggleZoom()"
            >
              <span class="ahig-lightbox__btn-glyph">
                <ahig-icon [name]="zoomed() ? 'minimize' : 'maximize'" [size]="17" />
              </span>
            </button>
          </div>

          @if (items().length > 1) {
            <div
              class="ahig-lightbox__strip"
              role="tablist"
              aria-label="Miniaturas"
              ahigGlass="surface-capsule"
            >
              @for (item of items(); track item.src + '-' + $index; let i = $index) {
                <button
                  type="button"
                  role="tab"
                  class="ahig-lightbox__thumb"
                  [class.ahig-lightbox__thumb--active]="i === currentIndex()"
                  [attr.aria-selected]="i === currentIndex()"
                  [attr.aria-label]="'Selecionar ' + (item.title || item.alt || 'imagem ' + (i + 1))"
                  (click)="selectIndex(i)"
                >
                  <img [src]="item.src" alt="" />
                </button>
              }
            </div>
          }
        </div>
      </div>
    </ng-template>
  `,
  styles: `
    :host {
      display: none;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    .ahig-lightbox {
      position: fixed;
      inset: 0;
      z-index: var(--ahig-z-modal, 1300);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--ahig-space-5);
      background-color: color-mix(in srgb, var(--ahig-scrim) 88%, transparent);
      backdrop-filter: blur(18px) saturate(120%);
      color: var(--ahig-label-on-accent);
      font-family: var(--ahig-font-sans);
      outline: none;
    }

    .ahig-lightbox:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: -4px;
    }

    .ahig-lightbox__figure {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-3);
      align-items: center;
      margin: 0;
      max-width: min(92vw, 1120px);
      max-height: 74dvh;
      padding: var(--ahig-space-3);
      border-radius: var(--ahig-radius-modal);
      overflow: hidden;
    }

    .ahig-lightbox__stage {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      overflow: hidden;
      border-radius: var(--ahig-radius-lg);
    }

    .ahig-lightbox__image {
      display: block;
      max-width: 100%;
      max-height: 58dvh;
      object-fit: contain;
      border-radius: var(--ahig-radius-lg);
      transform: scale3d(1, 1, 1);
      transition: transform var(--ahig-duration-base) var(--ahig-ease-out);
      user-select: none;
      cursor: zoom-in;
    }

    .ahig-lightbox__image--zoomed {
      transform: scale3d(1.65, 1.65, 1);
      cursor: zoom-out;
    }

    .ahig-lightbox__caption {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-1);
      align-items: center;
      text-align: center;
      padding-inline: var(--ahig-space-3);
    }

    .ahig-lightbox__title {
      margin: 0;
      font-size: var(--ahig-font-size-headline);
      font-weight: var(--ahig-font-weight-semibold);
      color: var(--ahig-label-on-accent);
    }

    .ahig-lightbox__description {
      margin: 0;
      max-width: 60ch;
      font-size: var(--ahig-font-size-footnote);
      color: color-mix(in srgb, var(--ahig-label-on-accent) 76%, transparent);
    }

    .ahig-lightbox__close,
    .ahig-lightbox__button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      aspect-ratio: 1;
      padding: 0;
      border-radius: var(--ahig-radius-circle);
      color: var(--ahig-label-on-accent);
      cursor: pointer;
    }

    .ahig-lightbox__btn-glyph {
      position: relative;
      z-index: 2;
      display: inline-flex;
    }

    .ahig-lightbox__close:focus-visible,
    .ahig-lightbox__button:focus-visible,
    .ahig-lightbox__thumb:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    .ahig-lightbox__close:disabled,
    .ahig-lightbox__button:disabled {
      opacity: var(--ahig-opacity-disabled);
      cursor: not-allowed;
    }

    .ahig-lightbox__close {
      position: absolute;
      inset-block-start: var(--ahig-space-4);
      inset-inline-end: var(--ahig-space-4);
      z-index: 2;
      width: 52px;
    }

    .ahig-lightbox__dock {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--ahig-space-2);
      margin-block-start: var(--ahig-space-3);
      max-width: 100%;
    }

    .ahig-lightbox__controls,
    .ahig-lightbox__strip {
      display: flex;
      align-items: center;
      gap: var(--ahig-space-2);
      padding: var(--ahig-space-1) var(--ahig-space-2);
      border-radius: var(--ahig-radius-pill);
      color: var(--ahig-label-on-accent);
    }

    .ahig-lightbox__divider {
      width: 1px;
      height: 24px;
      background-color: color-mix(in srgb, var(--ahig-label-on-accent) 24%, transparent);
    }

    .ahig-lightbox__counter {
      position: relative;
      z-index: 2;
      min-width: 4.5ch;
      text-align: center;
      font-size: var(--ahig-font-size-footnote);
      font-weight: var(--ahig-font-weight-semibold);
      font-variant-numeric: tabular-nums;
    }

    .ahig-lightbox__strip {
      max-width: min(92vw, 560px);
      overflow-x: auto;
      padding: var(--ahig-space-2);
    }

    .ahig-lightbox__thumb {
      position: relative;
      z-index: 2;
      flex: 0 0 auto;
      width: 56px;
      height: 40px;
      padding: 0;
      overflow: hidden;
      border: 2px solid transparent;
      border-radius: var(--ahig-radius-sm);
      background: transparent;
      opacity: 0.62;
      cursor: pointer;
      transition: opacity var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-lightbox__thumb img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .ahig-lightbox__thumb:hover,
    .ahig-lightbox__thumb--active {
      opacity: 1;
      border-color: var(--ahig-label-on-accent);
    }

    @media (max-width: 640px) {
      .ahig-lightbox { padding: var(--ahig-space-3); }
      .ahig-lightbox__image { max-height: 50dvh; }
    }
  `,
})
export class AhigLightboxComponent {
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly gsapPresets = inject(GsapPresetsService);
  readonly prefs = inject(GlassPreferencesService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly templateRef = viewChild<TemplateRef<unknown>>('lightboxTpl');

  readonly items = input<readonly AhigLightboxItem[]>([]);
  readonly open = model<boolean>(false);
  readonly initialIndex = input(0);
  readonly ariaLabel = input('Visualizador de imagens');
  readonly closed = output<void>();

  readonly currentIndex = signal(0);
  readonly zoomed = signal(false);
  readonly activeItem = computed(() => this.items()[this.currentIndex()] ?? null);

  private overlayRef: OverlayRef | null = null;
  private panelElement: HTMLElement | null = null;
  private previousFocus: HTMLElement | null = null;
  private imageAnimation: AhigAnimation | null = null;
  private closing = false;
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  constructor() {
    effect(() => {
      const open = this.open();
      if (!this.isBrowser) {
        return;
      }

      if (open) {
        this.openOverlay();
      } else if (this.overlayRef && !this.closing) {
        this.dispose();
      }
    });

    this.destroyRef.onDestroy(() => this.dispose());
  }

  private openOverlay(): void {
    const template = this.templateRef();
    if (!template || this.overlayRef || this.items().length === 0) {
      return;
    }

    this.currentIndex.set(this.clampIndex(this.initialIndex()));
    this.zoomed.set(false);
    this.previousFocus = this.document.activeElement as HTMLElement | null;

    this.overlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: 'ahig-lightbox-backdrop',
      panelClass: 'ahig-lightbox-pane',
      scrollStrategy: this.overlay.scrollStrategies.block(),
      positionStrategy: this.overlay.position().global().centerHorizontally().centerVertically(),
    });

    const view = this.overlayRef.attach(
      new TemplatePortal(template, this.viewContainerRef),
    ) as EmbeddedViewRef<unknown>;
    this.panelElement = (view.rootNodes[0] as HTMLElement | undefined) ?? null;

    this.overlayRef.backdropClick().subscribe(() => this.close());

    if (this.panelElement) {
      this.gsapPresets.from(this.panelElement, { opacity: 0 }, { duration: 0.2, ease: 'power2.out' });
      const image = this.panelElement.querySelector<HTMLElement>('.ahig-lightbox__image');
      if (image) {
        this.imageAnimation = this.gsapPresets.from(
          image,
          { opacity: 0, scale: 0.9 },
          { duration: 0.34, ease: 'back.out(1.2)' },
        );
      }
    }
  }

  close(): void {
    if (!this.overlayRef || this.closing) {
      return;
    }

    this.closing = true;

    if (this.panelElement && this.gsapPresets.animated()) {
      this.gsapPresets.to(
        this.panelElement,
        { opacity: 0, onComplete: () => this.finishClose() },
        { duration: 0.16, ease: 'power2.in' },
      );
      return;
    }

    this.finishClose();
  }

  private finishClose(): void {
    this.open.set(false);
    this.closed.emit();
    this.dispose();
  }

  private dispose(): void {
    this.imageAnimation?.kill();
    this.imageAnimation = null;
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.panelElement = null;
    this.zoomed.set(false);
    this.closing = false;

    if (this.previousFocus && this.isBrowser) {
      this.previousFocus.focus({ preventScroll: true });
    }
    this.previousFocus = null;
  }

  prev(): void {
    this.goTo(this.currentIndex() - 1);
  }

  next(): void {
    this.goTo(this.currentIndex() + 1);
  }

  selectIndex(index: number): void {
    if (index === this.currentIndex() || this.items().length === 0) {
      return;
    }
    this.currentIndex.set(this.clampIndex(index));
    this.zoomed.set(false);
    const image = this.panelElement?.querySelector<HTMLElement>('.ahig-lightbox__image');
    if (image) {
      this.gsapPresets.to(image, { scale: 1 }, { duration: 0.24, ease: 'power2.out' });
    }
  }

  private goTo(index: number): void {
    if (this.items().length < 2) {
      return;
    }
    this.currentIndex.set(this.clampIndex(index));
    this.zoomed.set(false);
    const image = this.panelElement?.querySelector<HTMLElement>('.ahig-lightbox__image');
    if (image) {
      this.gsapPresets.to(image, { scale: 1 }, { duration: 0.24, ease: 'power2.out' });
    }
  }

  private clampIndex(index: number): number {
    const total = this.items().length;
    if (total === 0) {
      return 0;
    }
    return ((index % total) + total) % total;
  }

  toggleZoom(): void {
    const image = this.panelElement?.querySelector<HTMLElement>('.ahig-lightbox__image');
    if (!image) {
      return;
    }

    this.zoomed.update((value) => !value);
    this.gsapPresets.to(
      image,
      { scale: this.zoomed() ? 1.65 : 1 },
      { duration: 0.34, ease: 'power3.out' },
    );
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next();
    }
  }
}
