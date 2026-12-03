import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { GsapPresetsService } from '../../../core/animations/gsap-presets';
import { ElasticGlassDirective } from '../../../core/glass/elastic-glass.directive';
import { GlassPreferencesService } from '../../../core/glass/glass-preferences.service';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigIconComponent } from '../icon/ahig-icon.component';
import { AhigCarouselSlideComponent } from './ahig-carousel-slide.component';

/**
 * AHIG Carousel — trilho horizontal com swipe, setas, teclado, autoplay
 * acessível e pausa visível (WCAG 2.2.2) quando `autoplay > 5000`.
 *
 * ```html
 * <ahig-carousel ariaLabel="Galeria" [autoplay]="7000">
 *   <ahig-carousel-slide>…</ahig-carousel-slide>
 *   <ahig-carousel-slide>…</ahig-carousel-slide>
 * </ahig-carousel>
 * ```
 */
@Component({
  selector: 'ahig-carousel',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, ElasticGlassDirective, AhigIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-carousel"
      role="region"
      aria-roledescription="carousel"
      [attr.aria-label]="ariaLabel()"
      tabindex="0"
      ahigGlass="surface-card"
      ahigSpotlight
      [ahigSpotlightRadius]="220"
      (keydown)="onKeydown($event)"
      (pointerdown)="onPointerDown($event)"
      (pointerup)="onPointerUp($event)"
      (pointercancel)="onPointerCancel()"
    >
      <div #viewport class="ahig-carousel__viewport">
        <div #track class="ahig-carousel__track">
          <ng-content />
        </div>
      </div>

      <span class="ahig-carousel__live" aria-live="polite" aria-atomic="true">
        Slide {{ currentIndex() + 1 }} de {{ count() }}
      </span>

      @if (count() > 1) {
        <button
          type="button"
          class="ahig-carousel__nav ahig-carousel__nav--prev"
          ahigGlass="overlay-control"
          ahigSpotlight
          [ahigSpotlightRadius]="120"
          [ahigElastic]="0.22"
          aria-label="Slide anterior"
          (click)="prev()"
        >
          <span class="ahig-carousel__btn-glyph">
            <ahig-icon name="chevron-left" [size]="20" />
          </span>
        </button>
        <button
          type="button"
          class="ahig-carousel__nav ahig-carousel__nav--next"
          ahigGlass="overlay-control"
          ahigSpotlight
          [ahigSpotlightRadius]="120"
          [ahigElastic]="0.22"
          aria-label="Próximo slide"
          (click)="next()"
        >
          <span class="ahig-carousel__btn-glyph">
            <ahig-icon name="chevron-right" [size]="20" />
          </span>
        </button>

        @if (showDots()) {
          <div class="ahig-carousel__dots" role="tablist" aria-label="Slides" ahigGlass="surface-capsule">
            @for (slide of slides(); track slide; let i = $index) {
              <button
                type="button"
                class="ahig-carousel__dot"
                [class.ahig-carousel__dot--active]="i === currentIndex()"
                [attr.aria-label]="'Ir para o slide ' + (i + 1)"
                [attr.aria-current]="i === currentIndex() ? 'true' : null"
                (click)="goTo(i)"
              ></button>
            }
          </div>
        }

        @if (autoplay() > 5000 && !prefs.reduceMotion()) {
          <button
            type="button"
            class="ahig-carousel__pause"
            ahigGlass="surface-capsule"
            ahigSpotlight
            [ahigSpotlightRadius]="120"
            [ahigElastic]="0.16"
            [attr.aria-label]="paused() ? 'Reproduzir apresentação' : 'Pausar apresentação'"
            (click)="togglePause()"
          >
            <span class="ahig-carousel__btn-glyph">
              <ahig-icon [name]="paused() ? 'play' : 'pause'" [size]="14" />
              {{ paused() ? 'Reproduzir' : 'Pausar' }}
            </span>
          </button>
        }
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      font-family: var(--ahig-font-sans);
      color: var(--ahig-label-primary);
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

    .ahig-carousel {
      position: relative;
      display: block;
      min-width: 0;
      border-radius: var(--ahig-radius-card);
      outline: none;
    }

    .ahig-carousel:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    .ahig-carousel__viewport {
      overflow: hidden;
      border-radius: inherit;
      touch-action: pan-y;
    }

    .ahig-carousel__track {
      display: flex;
      align-items: stretch;
      width: 100%;
    }

    .ahig-carousel__live {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0 0 0 0);
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }

    .ahig-carousel__nav {
      position: absolute;
      top: 50%;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      min-width: 48px;
      min-height: 48px;
      padding: 0;
      border-radius: var(--ahig-radius-circle);
      color: var(--ahig-label-on-accent);
      translate: 0 -50%;
      cursor: pointer;
    }

    .ahig-carousel__btn-glyph {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--ahig-space-1);
    }

    .ahig-carousel__nav--prev {
      inset-inline-start: var(--ahig-space-3);
    }

    .ahig-carousel__nav--next {
      inset-inline-end: var(--ahig-space-3);
    }

    .ahig-carousel__nav:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    .ahig-carousel__dots {
      position: absolute;
      inset-inline-start: 50%;
      inset-block-end: var(--ahig-space-3);
      transform: translateX(-50%);
      z-index: 2;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--ahig-space-1);
      padding: 0 var(--ahig-space-2);
      border-radius: var(--ahig-radius-pill);
    }

    .ahig-carousel__dot {
      width: var(--ahig-space-2);
      height: var(--ahig-space-2);
      min-width: 28px;
      min-height: 28px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      cursor: pointer;
      position: relative;
      z-index: 2;
    }

    .ahig-carousel__dot::after {
      content: '';
      position: absolute;
      inset: 50% auto auto 50%;
      width: var(--ahig-space-2);
      height: var(--ahig-space-2);
      border-radius: 50%;
      background-color: color-mix(in srgb, var(--ahig-label-on-accent) 48%, transparent);
      transform: translate(-50%, -50%);
      transition: transform var(--ahig-duration-fast) var(--ahig-ease-spring);
    }

    .ahig-carousel__dot--active::after {
      background-color: var(--ahig-label-on-accent);
      transform: translate(-50%, -50%) scale3d(1.25, 1.25, 1);
    }

    .ahig-carousel__pause {
      position: absolute;
      inset-inline-end: var(--ahig-space-3);
      inset-block-start: var(--ahig-space-3);
      z-index: 2;
      display: inline-flex;
      align-items: center;
      min-height: 36px;
      padding-inline: var(--ahig-space-3);
      border-radius: var(--ahig-radius-pill);
      color: var(--ahig-label-on-accent);
      font: inherit;
      font-size: var(--ahig-font-size-caption1);
      font-weight: var(--ahig-font-weight-semibold);
      cursor: pointer;
    }

    .ahig-carousel__pause:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    @media (pointer: coarse) {
      .ahig-carousel__dot {
        min-width: var(--ahig-touch-target);
        min-height: var(--ahig-touch-target);
      }
    }
  `,
})
export class AhigCarouselComponent {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly destroyRef = inject(DestroyRef);
  readonly prefs = inject(GlassPreferencesService);

  private readonly slidesQuery = contentChildren(AhigCarouselSlideComponent);
  private readonly trackRef = viewChild<ElementRef<HTMLElement>>('track');
  private readonly viewportRef = viewChild<ElementRef<HTMLElement>>('viewport');

  readonly ariaLabel = input<string>('Carrossel');
  readonly autoplay = input<number>(0);
  readonly loop = input(true, { transform: booleanAttribute });
  readonly showDots = input(true, { transform: booleanAttribute });

  readonly currentIndex = signal(0);
  readonly paused = signal(false);
  readonly slides = this.slidesQuery;
  readonly count = computed(() => this.slidesQuery().length);

  private pointerStartX: number | null = null;

  constructor() {
    effect(() => {
      const slides = this.slidesQuery();
      const total = slides.length;
      const current = this.currentIndex();

      slides.forEach((slide, index) => {
        slide.setIndex(index);
        slide.setCount(total);
        slide.setActive(index === current);
      });
    });

    effect((onCleanup) => {
      if (!this.isBrowser || this.autoplay() <= 0 || this.paused() || this.prefs.reduceMotion() || this.count() < 2) {
        return;
      }

      const view = this.document.defaultView;
      const timer = view?.setInterval(() => this.next(), this.autoplay());
      onCleanup(() => {
        if (timer !== undefined) {
          view?.clearInterval(timer);
        }
      });
    });

    this.destroyRef.onDestroy(() => {
      const track = this.trackRef()?.nativeElement;
      if (track) {
        this.gsapPresets.clearWillChange(track);
      }
    });
  }

  goTo(index: number): void {
    const total = this.count();
    if (total === 0) {
      return;
    }

    const nextIndex = this.loop()
      ? ((index % total) + total) % total
      : Math.min(total - 1, Math.max(0, index));

    if (nextIndex === this.currentIndex()) {
      return;
    }

    this.currentIndex.set(nextIndex);
    const track = this.trackRef()?.nativeElement;
    if (track) {
      this.gsapPresets.to(
        track,
        { xPercent: -nextIndex * 100 },
        { duration: 0.42, ease: 'power3.out', scope: this.viewportRef()?.nativeElement ?? null },
      );
    }
  }

  next(): void {
    this.goTo(this.currentIndex() + 1);
  }

  prev(): void {
    this.goTo(this.currentIndex() - 1);
  }

  togglePause(): void {
    this.paused.update((value) => !value);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prev();
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.goTo(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      this.goTo(this.count() - 1);
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      return;
    }
    this.pointerStartX = event.clientX;
    this.viewportRef()?.nativeElement.setPointerCapture?.(event.pointerId);
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.pointerStartX === null) {
      return;
    }

    const delta = event.clientX - this.pointerStartX;
    this.pointerStartX = null;
    this.viewportRef()?.nativeElement.releasePointerCapture?.(event.pointerId);

    if (Math.abs(delta) < 40) {
      return;
    }

    if (delta < 0) {
      this.next();
    } else {
      this.prev();
    }
  }

  protected onPointerCancel(): void {
    this.pointerStartX = null;
  }
}
