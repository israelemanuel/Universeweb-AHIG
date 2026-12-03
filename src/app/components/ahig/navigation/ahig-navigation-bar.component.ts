import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigViewTransitionService } from '../../../core/router/view-transition-direction';
import { AhigBadgeComponent } from '../badge/ahig-badge.component';
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';

export type AhigNavBarVariant = 'bar' | 'floating' | 'transparent';
export type AhigNavBarMaxWidth = 'default' | 'wide' | 'narrow' | 'compact' | 'full';

export interface AhigNavItem {
  readonly label: string;
  readonly value: string;
  readonly icon: AhigIconName;
  readonly badge?: string | number | null;
  readonly disabled?: boolean;
}

const NAV_MAX_WIDTH: Readonly<Record<AhigNavBarMaxWidth, string>> = {
  default: '80rem',
  wide: '88rem',
  narrow: '64rem',
  compact: '56rem',
  full: 'none',
};

/**
 * AHIG Navigation Bar — barra superior sticky/flutuante em Liquid Glass
 * (`surface-bar` ou `surface-capsule`) sem `routerLink` acoplado.
 */
@Component({
  selector: 'ahig-navigation-bar',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, AhigBadgeComponent, AhigIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.ahig-nav-sticky]': 'sticky()',
  },
  template: `
    <header
      class="ahig-nav"
      [class.ahig-nav--floating]="variant() === 'floating'"
      [class.ahig-nav--bordered]="bordered() && variant() !== 'transparent'"
      [style.--ahig-nav-max]="resolvedMaxWidth()"
      [ahigGlass]="glassPreset()"
      [ahigGlassDisabled]="variant() === 'transparent'"
      [ahigSpotlight]="variant() !== 'transparent'"
      [ahigSpotlightRadius]="260"
    >
      <div class="ahig-nav__inner">
        <div class="ahig-nav__brand">
          <ng-content select="[ahigNavBrand]" />

          @if (brandTitle() || brandInitial() || logoSrc()) {
            <button
              type="button"
              class="ahig-nav__brand-btn"
              (click)="onBrandClick($event)"
            >
              @if (logoSrc()) {
                <img class="ahig-nav__logo" [src]="logoSrc()" [alt]="brandTitle() || 'Logo'" />
              } @else if (brandInitial()) {
                <span class="ahig-nav__emblem" aria-hidden="true">{{ brandInitial() }}</span>
              }
              @if (brandTitle()) {
                <span class="ahig-nav__bcopy">
                  <span class="ahig-nav__btitle">{{ brandTitle() }}</span>
                  @if (brandSubtitle()) {
                    <span class="ahig-nav__bsub">{{ brandSubtitle() }}</span>
                  }
                </span>
              }
            </button>
          }
        </div>

        <nav class="ahig-nav__links" [attr.aria-label]="ariaLabel()">
          @for (item of items(); track item.value) {
            <button
              type="button"
              class="ahig-nav__item"
              [class.ahig-nav__item--active]="activeValue() === item.value"
              [disabled]="item.disabled"
              [attr.aria-current]="activeValue() === item.value ? 'page' : null"
              (click)="selectItem(item, $event)"
            >
              <ahig-icon [name]="item.icon" [size]="15" />
              <span>{{ item.label }}</span>
              @if (item.badge) {
                <ahig-badge [tone]="activeValue() === item.value ? 'accent' : 'neutral'" size="sm">
                  {{ item.badge }}
                </ahig-badge>
              }
            </button>
          }
          <ng-content select="[ahigNavLinks]" />
          <ng-content />
        </nav>

        <div class="ahig-nav__actions">
          <ng-content select="[ahigNavActions]" />
        </div>
      </div>
    </header>
  `,
  styles: `
    :host { display: block; width: 100%; z-index: 30; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    :host(.ahig-nav-sticky) { position: sticky; top: 0; }
    * { box-sizing: border-box; }

    .ahig-nav { width: 100%; }
    .ahig-nav--floating {
      width: min(var(--ahig-nav-max, 80rem), calc(100% - 2 * var(--ahig-space-4)));
      margin-inline: auto; margin-top: var(--ahig-space-3); border-radius: var(--ahig-radius-pill);
    }

    .ahig-nav--bordered { border-bottom: 1px solid var(--ahig-separator); }
    .ahig-nav--floating.ahig-nav--bordered { border-bottom: 0; }

    .ahig-nav__inner {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: var(--ahig-gap-group); width: 100%; max-width: var(--ahig-nav-max, 80rem);
      margin-inline: auto; padding: var(--ahig-space-2) var(--ahig-space-4); min-height: 56px;
    }

    .ahig-nav__brand, .ahig-nav__actions, .ahig-nav__links { display: flex; align-items: center; gap: var(--ahig-space-2); min-width: 0; }
    .ahig-nav__links { flex-wrap: wrap; justify-content: center; flex: 1 1 auto; }

    .ahig-nav__brand-btn {
      display: inline-flex; align-items: center; gap: var(--ahig-space-2); padding: 4px 6px;
      border: 0; border-radius: var(--ahig-radius-sm); background: transparent; color: inherit;
      font: inherit; text-align: start; cursor: pointer;
    }

    .ahig-nav__brand-btn:focus-visible, .ahig-nav__item:focus-visible { outline: 2px solid var(--ahig-focus-ring); outline-offset: 2px; }
    .ahig-nav__logo, .ahig-nav__emblem { width: 32px; height: 32px; border-radius: var(--ahig-radius-sm); object-fit: cover; flex: 0 0 auto; }
    .ahig-nav__emblem { display: inline-flex; align-items: center; justify-content: center; background: var(--ahig-accent); color: var(--ahig-label-on-accent); font-weight: var(--ahig-font-weight-bold); font-size: var(--ahig-font-size-caption1); }
    .ahig-nav__bcopy { display: flex; flex-direction: column; min-width: 0; }
    .ahig-nav__btitle { font-size: var(--ahig-font-size-subhead); font-weight: var(--ahig-font-weight-bold); line-height: 1.15; }
    .ahig-nav__bsub { font-size: var(--ahig-font-size-caption2); color: var(--ahig-label-secondary); }

    .ahig-nav__item {
      display: inline-flex; align-items: center; gap: 6px; min-height: 36px;
      padding: 6px var(--ahig-space-3); border: 0; border-radius: var(--ahig-radius-pill);
      background: transparent; color: var(--ahig-label-secondary); font: inherit;
      font-size: var(--ahig-font-size-footnote); font-weight: var(--ahig-font-weight-semibold);
      cursor: pointer; transition: background-color var(--ahig-duration-fast) var(--ahig-ease-out), color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .ahig-nav__item { min-height: var(--ahig-touch-target); }
    }

    .ahig-nav__item:hover:not(:disabled) { background-color: var(--ahig-fill-tertiary); color: var(--ahig-label-primary); }
    .ahig-nav__item--active { background-color: var(--ahig-accent-soft); color: var(--ahig-accent); }
    .ahig-nav__item:disabled { opacity: var(--ahig-opacity-disabled); cursor: not-allowed; }
  `,
})
export class AhigNavigationBarComponent {
  private readonly viewTransition = inject(AhigViewTransitionService, { optional: true });

  readonly variant = input<AhigNavBarVariant>('bar');
  readonly sticky = input(true, { transform: booleanAttribute });
  readonly bordered = input(true, { transform: booleanAttribute });
  readonly maxWidth = input<AhigNavBarMaxWidth>('default');
  readonly brandTitle = input<string>('');
  readonly brandSubtitle = input<string>('');
  readonly brandInitial = input<string>('');
  readonly logoSrc = input<string>('');
  readonly items = input<readonly AhigNavItem[]>([]);
  readonly ariaLabel = input<string>('Navegação principal');

  readonly activeValue = model<string>('');
  readonly brandPressed = output<Event>();
  readonly itemSelected = output<AhigNavItem>();

  protected readonly glassPreset = computed(() =>
    this.variant() === 'floating' ? 'surface-capsule' : 'surface-bar',
  );

  protected readonly resolvedMaxWidth = computed(
    () => NAV_MAX_WIDTH[this.maxWidth()] ?? NAV_MAX_WIDTH.default,
  );

  protected onBrandClick(event: Event): void {
    const target = event.currentTarget as HTMLElement | null;
    this.viewTransition?.setOriginFromElement(target);
    this.brandPressed.emit(event);
  }

  protected selectItem(item: AhigNavItem, event: Event): void {
    if (item.disabled) return;
    const target = event.currentTarget as HTMLElement | null;
    this.viewTransition?.setOriginFromElement(target);
    this.activeValue.set(item.value);
    this.itemSelected.emit(item);
  }
}
