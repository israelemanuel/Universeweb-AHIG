import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  NgZone,
  PLATFORM_ID,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  forwardRef,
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
import { AhigIconComponent } from '../icon/ahig-icon.component';
import {
  AHIG_NAV_BAR_COORDINATOR,
  type AhigNavBarCoordinator,
  AhigNavItemComponent,
  type AhigNavOrientation,
  type AhigNavSize,
} from './ahig-nav-item.component';

export type AhigNavMinimizeBehavior = 'never' | 'onScrollDown';

/**
 * AHIG Nav Bar — dock/rail Liquid Glass estilo iOS 27 (`surface-capsule` + `button-pill`)
 * com indicador deslizante contínuo em GPU, arrasto fluido (scrub), minimização configurável
 * por scroll e pílula de busca destacada (`searchable`).
 */
@Component({
  selector: 'ahig-nav-bar',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, AhigIconComponent],
  providers: [
    {
      provide: AHIG_NAV_BAR_COORDINATOR,
      useExisting: forwardRef(() => AhigNavBarComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.ahig-nb-host--full]': 'fullWidth() && !isEffectivelyMinimized()',
  },
  template: `
    <div
      class="ahig-nb-wrap"
      [class.ahig-nb-wrap--v]="orientation() === 'vertical'"
      [class.ahig-nb-wrap--full]="fullWidth() && !isEffectivelyMinimized()"
    >
      @if (!isSearchExpanded()) {
        <nav
          #navEl
          class="ahig-nb"
          [class.ahig-nb--h]="orientation() === 'horizontal'"
          [class.ahig-nb--v]="orientation() === 'vertical'"
          [class.ahig-nb--full]="fullWidth() && !isEffectivelyMinimized()"
          [class.ahig-nb--min]="isEffectivelyMinimized()"
          [class.ahig-nb--scrub]="scrubbing()"
          [attr.aria-label]="ariaLabel()"
          ahigGlass="surface-capsule"
          ahigSpotlight
          [ahigSpotlightRadius]="220"
          (pointerdown)="onScrubStart($event)"
          (pointermove)="onScrubMove($event)"
          (pointerup)="onScrubEnd($event)"
          (pointercancel)="onScrubEnd($event)"
        >
          <span
            #indicatorEl
            class="ahig-nb__pill"
            [class.ahig-nb__pill--ready]="indicatorVisible()"
            ahigSpotlight
            [ahigSpotlightRadius]="140"
            aria-hidden="true"
          ></span>
          <ng-content />
        </nav>
      }

      @if (searchable() && orientation() === 'horizontal') {
        <div
          #searchShell
          class="ahig-nb__search"
          [class.ahig-nb__search--open]="searchOpen()"
          ahigGlass="surface-capsule"
          ahigSpotlight
          [ahigSpotlightRadius]="searchOpen() ? 240 : 110"
        >
          @if (searchOpen()) {
            <ahig-icon class="ahig-nb__sicon" name="search" [size]="16" />
            <input
              #searchInput
              type="search"
              class="ahig-nb__sinput"
              [value]="searchQuery()"
              [placeholder]="searchPlaceholder()"
              [attr.aria-label]="searchPlaceholder()"
              (input)="onSearchInput($event)"
              (keydown.enter)="searchSubmitted.emit(searchQuery())"
              (keydown.escape)="closeSearch()"
            />
            <button
              type="button"
              class="ahig-nb__sbtn"
              aria-label="Fechar busca"
              (click)="closeSearch()"
            >
              <ahig-icon name="close" [size]="15" />
            </button>
          } @else {
            <button
              #searchToggleBtn
              type="button"
              class="ahig-nb__sbtn ahig-nb__sbtn--circle"
              [attr.aria-label]="searchPlaceholder()"
              aria-expanded="false"
              (click)="openSearch()"
            >
              <ahig-icon name="search" [size]="17" />
            </button>
          }
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: inline-flex; max-width: 100%; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host(.ahig-nb-host--full) { display: flex; width: 100%; }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }

    .ahig-nb-wrap { display: inline-flex; align-items: center; gap: var(--ahig-space-2); max-width: 100%; }
    .ahig-nb-wrap--v { flex-direction: column; align-items: stretch; }
    .ahig-nb-wrap--full { display: flex; width: 100%; }

    .ahig-nb {
      position: relative; isolation: isolate; display: inline-flex; align-items: stretch;
      flex: 1 1 auto; min-width: 0; max-width: 100%; gap: 4px; padding: 4px; border-radius: var(--ahig-radius-xl);
      transition: transform var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-nb--h { flex-direction: row; overflow-x: auto; overscroll-behavior-inline: contain; scrollbar-width: none; touch-action: pan-y; }
    .ahig-nb--h::-webkit-scrollbar { display: none; }
    .ahig-nb--v { flex-direction: column; min-width: 180px; }
    .ahig-nb--full { display: flex; width: 100%; }
    .ahig-nb--min { flex: 0 0 auto; width: auto; border-radius: var(--ahig-radius-pill); }
    .ahig-nb--scrub { transform: scale3d(1.015, 0.985, 1); }

    .ahig-nb__pill {
      position: absolute; top: 0; left: 0; z-index: 0; pointer-events: none;
      border-radius: var(--ahig-radius-pill); opacity: 0;
      background-color: color-mix(in srgb, var(--ahig-surface-elevated-solid) 92%, transparent);
      border: 1px solid color-mix(in srgb, var(--ahig-glass-rim-color) 42%, transparent);
      box-shadow: var(--ahig-shadow-1);
      transition: opacity var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-nb__pill--ready { opacity: 1; }

    .ahig-nb__search {
      display: inline-flex; align-items: center; gap: var(--ahig-space-2); flex: 0 0 auto;
      min-height: 48px; border-radius: var(--ahig-radius-pill);
    }

    .ahig-nb__search--open { flex: 1 1 100%; width: 100%; padding-inline: var(--ahig-space-3) var(--ahig-space-2); }
    .ahig-nb__sicon { color: var(--ahig-label-secondary); }

    .ahig-nb__sinput {
      flex: 1 1 auto; min-width: 0; border: 0; outline: none; background: transparent;
      font: inherit; font-size: var(--ahig-font-size-subhead); color: var(--ahig-label-primary);
    }

    .ahig-nb__sinput::placeholder { color: var(--ahig-label-secondary); }

    .ahig-nb__sbtn {
      display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto;
      width: 34px; height: 34px; padding: 0; border: 0; border-radius: var(--ahig-radius-circle);
      background: transparent; color: var(--ahig-label-primary); cursor: pointer;
    }

    .ahig-nb__sbtn--circle { width: 48px; height: 48px; }
    .ahig-nb__sbtn:focus-visible { outline: 2px solid var(--ahig-focus-ring); outline-offset: 2px; }
  `,
})
export class AhigNavBarComponent implements AhigNavBarCoordinator {
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ngZone = inject(NgZone);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly navRef = viewChild<ElementRef<HTMLElement>>('navEl');
  private readonly indicatorRef = viewChild<ElementRef<HTMLElement>>('indicatorEl');
  private readonly searchShellRef = viewChild<ElementRef<HTMLElement>>('searchShell');
  private readonly searchInputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly searchToggleRef = viewChild<ElementRef<HTMLButtonElement>>('searchToggleBtn');
  private readonly items = contentChildren(AhigNavItemComponent, { descendants: true });

  readonly orientation = input<AhigNavOrientation>('horizontal');
  readonly size = input<AhigNavSize>('md');
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>('Navegação');
  readonly minimizeBehavior = input<AhigNavMinimizeBehavior>('never');
  readonly scrollTarget = input<HTMLElement | null>(null);
  readonly searchable = input(false, { transform: booleanAttribute });
  readonly searchPlaceholder = input<string>('Buscar...');

  readonly activeValue = model<string>('');
  readonly minimized = model(false);
  readonly searchOpen = model(false);
  readonly searchQuery = model<string>('');
  readonly searchSubmitted = output<string>();

  protected readonly scrubbing = signal(false);
  protected readonly indicatorVisible = signal(false);
  protected readonly isEffectivelyMinimized = computed(
    () => this.orientation() === 'horizontal' && this.minimized(),
  );
  protected readonly isSearchExpanded = computed(
    () => this.searchable() && this.orientation() === 'horizontal' && this.searchOpen(),
  );

  private scrubPointerId: number | null = null;
  private scrubStartX = 0;
  private didScrubDrag = false;
  private suppressClickOnce = false;
  private hasPositionedIndicator = false;
  private indicatorAnim?: AhigAnimation;

  constructor() {
    effect((onCleanup) => {
      if (!this.isBrowser || this.isSearchExpanded()) return;
      const navEl = this.navRef()?.nativeElement;
      if (!navEl || typeof ResizeObserver === 'undefined') return;

      const observer = new ResizeObserver(() => this.syncIndicator(false));
      observer.observe(navEl);
      onCleanup(() => observer.disconnect());
    });

    effect(() => {
      this.activeValue();
      this.orientation();
      this.size();
      this.fullWidth();
      this.minimized();
      this.items();
      if (!this.isBrowser || this.isSearchExpanded() || this.scrubbing()) return;

      afterNextRender(
        () => this.syncIndicator(this.hasPositionedIndicator),
        { injector: this.injector },
      );
    });

    effect((onCleanup) => {
      const behavior = this.minimizeBehavior();
      const orient = this.orientation();
      const targetEl = this.scrollTarget();

      if (!this.isBrowser || behavior !== 'onScrollDown' || orient !== 'horizontal') {
        return;
      }

      const view = this.document.defaultView;
      const scroller: HTMLElement | Window | null = targetEl ?? view;
      if (!scroller) return;

      const readY = (): number => (targetEl ? targetEl.scrollTop : (view?.scrollY ?? 0));
      let lastY = readY();

      const onScroll = (): void => {
        const y = readY();
        const delta = y - lastY;
        if (Math.abs(delta) < 10) return;

        const nextMinimized = y > 48 && delta > 0 ? true : y <= 16 || delta < 0 ? false : this.minimized();
        lastY = y;

        if (nextMinimized !== this.minimized()) {
          this.ngZone.run(() => this.setMinimizedWithFlip(nextMinimized));
        }
      };

      this.ngZone.runOutsideAngular(() => {
        scroller.addEventListener('scroll', onScroll, { passive: true });
      });

      onCleanup(() => scroller.removeEventListener('scroll', onScroll));
    });

    this.destroyRef.onDestroy(() => this.indicatorAnim?.revert());
  }

  isActive(item: AhigNavItemComponent): boolean {
    const val = item.value();
    const current = this.activeValue();
    return Boolean(current) && val === current;
  }

  expandFromMinimized(): void {
    this.setMinimizedWithFlip(false);
  }

  selectItem(item: AhigNavItemComponent): void {
    if (this.suppressClickOnce) {
      this.suppressClickOnce = false;
      return;
    }
    const nextVal = item.value();
    if (!nextVal || nextVal === this.activeValue()) return;
    this.activeValue.set(nextVal);
  }

  navigateFrom(current: AhigNavItemComponent, key: string): void {
    const enabled = this.items().filter((entry) => !entry.disabled());
    if (enabled.length === 0) return;

    const index = enabled.indexOf(current);
    let targetIndex = index;

    if (key === 'ArrowRight' || key === 'ArrowDown') {
      targetIndex = (index + 1) % enabled.length;
    } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
      targetIndex = (index - 1 + enabled.length) % enabled.length;
    } else if (key === 'Home') {
      targetIndex = 0;
    } else if (key === 'End') {
      targetIndex = enabled.length - 1;
    }

    const next = enabled[targetIndex];
    if (!next) return;
    this.activeValue.set(next.value());
    next.focusItem();
  }

  openSearch(): void {
    if (!this.searchable() || this.searchOpen()) return;
    const shell = this.searchShellRef()?.nativeElement;
    const state = this.isBrowser && shell ? this.gsapPresets.captureFlip(shell) : null;
    this.searchOpen.set(true);

    if (this.isBrowser) {
      afterNextRender(
        () => {
          const nextShell = this.searchShellRef()?.nativeElement;
          if (state && nextShell) {
            this.gsapPresets.flipFrom(state, { targets: nextShell, duration: 0.28, ease: 'power3.out' });
          }
          this.searchInputRef()?.nativeElement.focus();
        },
        { injector: this.injector },
      );
    }
  }

  closeSearch(): void {
    if (!this.searchOpen()) return;
    this.hasPositionedIndicator = false;
    this.searchOpen.set(false);
    this.searchQuery.set('');

    if (this.isBrowser) {
      afterNextRender(
        () => {
          this.syncIndicator(false);
          this.searchToggleRef()?.nativeElement.focus();
        },
        { injector: this.injector },
      );
    }
  }

  protected onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected onScrubStart(event: PointerEvent): void {
    this.suppressClickOnce = false;
    if (this.orientation() !== 'horizontal' || this.isEffectivelyMinimized() || event.button > 0) return;
    this.scrubPointerId = event.pointerId;
    this.scrubStartX = event.clientX;
    this.didScrubDrag = false;
  }

  protected onScrubMove(event: PointerEvent): void {
    if (this.scrubPointerId !== event.pointerId) return;
    if (!this.didScrubDrag && Math.abs(event.clientX - this.scrubStartX) < 10) return;

    this.didScrubDrag = true;
    this.scrubbing.set(true);
    this.glideIndicatorToPointer(event.clientX);
    this.pickNearestByX(event.clientX);
  }

  protected onScrubEnd(event: PointerEvent): void {
    if (this.scrubPointerId !== event.pointerId) return;
    const wasDragging = this.didScrubDrag;
    this.scrubPointerId = null;
    this.didScrubDrag = false;
    this.scrubbing.set(false);

    if (wasDragging) {
      this.suppressClickOnce = true;
      this.pickNearestByX(event.clientX);
      this.syncIndicator(true);
    }
  }

  private glideIndicatorToPointer(clientX: number): void {
    const navEl = this.navRef()?.nativeElement;
    const indicator = this.indicatorRef()?.nativeElement;
    if (!navEl || !indicator) return;

    const navRect = navEl.getBoundingClientRect();
    const pillWidth = indicator.offsetWidth || 64;
    const minX = 4;
    const maxX = Math.max(minX, navEl.scrollWidth - pillWidth - 4);
    const rawX = clientX - navRect.left + navEl.scrollLeft - pillWidth / 2;
    const x = Math.min(maxX, Math.max(minX, rawX));

    this.indicatorAnim?.kill();
    const engine = this.gsapPresets.getEngine();
    if (engine) {
      engine.set(indicator, { x, scaleX: 1.07, scaleY: 0.96 });
    } else {
      indicator.style.transform = `translate3d(${x}px, 4px, 0) scale3d(1.07, 0.96, 1)`;
    }
  }

  private pickNearestByX(clientX: number): void {
    const enabled = this.items().filter((entry) => !entry.disabled() && Boolean(entry.value()));
    let closest: AhigNavItemComponent | null = null;
    let bestDist = Infinity;

    for (const item of enabled) {
      const rect = item.getButtonElement().getBoundingClientRect();
      if (rect.width === 0) continue;
      const dist = Math.abs(clientX - (rect.left + rect.width / 2));
      if (dist < bestDist) {
        bestDist = dist;
        closest = item;
      }
    }

    if (closest && closest.value() !== this.activeValue()) {
      this.activeValue.set(closest.value());
    }
  }

  private syncIndicator(animate: boolean): void {
    const navEl = this.navRef()?.nativeElement;
    const indicator = this.indicatorRef()?.nativeElement;
    if (!navEl || !indicator) return;

    const activeItem = this.items().find((item) => item.isItemActive());
    if (!activeItem) {
      this.indicatorVisible.set(false);
      return;
    }

    const btnEl = activeItem.getButtonElement();
    const navRect = navEl.getBoundingClientRect();
    const btnRect = btnEl.getBoundingClientRect();

    if (btnRect.width === 0 || btnRect.height === 0 || navRect.width === 0) {
      return;
    }

    const x = btnRect.left - navRect.left + navEl.scrollLeft - navEl.clientLeft;
    const y = btnRect.top - navRect.top + navEl.scrollTop - navEl.clientTop;
    const width = btnRect.width;
    const height = btnRect.height;

    this.indicatorVisible.set(true);

    if (animate && !this.gsapPresets.reduceMotion()) {
      this.indicatorAnim?.kill();
      this.indicatorAnim = this.gsapPresets.spring(
        indicator,
        { x, y, width, height, scaleX: 1, scaleY: 1 },
        { spring: 'snappy', duration: 0.42 },
      );
    } else {
      const engine = this.gsapPresets.getEngine();
      if (engine) {
        engine.set(indicator, { x, y, width, height, scaleX: 1, scaleY: 1 });
      } else {
        indicator.style.width = `${width}px`;
        indicator.style.height = `${height}px`;
        indicator.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    }

    this.hasPositionedIndicator = true;
  }

  private setMinimizedWithFlip(next: boolean): void {
    if (next === this.minimized()) return;
    const navEl = this.navRef()?.nativeElement;
    const state = this.isBrowser && navEl ? this.gsapPresets.captureFlip(navEl) : null;
    this.minimized.set(next);

    if (state && this.isBrowser) {
      afterNextRender(
        () => {
          const target = this.navRef()?.nativeElement;
          if (!target) return;
          this.gsapPresets.flipFrom(state, { targets: target, duration: 0.28, ease: 'power3.out' });
          this.syncIndicator(false);
        },
        { injector: this.injector },
      );
    }
  }
}
