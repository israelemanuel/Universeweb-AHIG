import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InjectionToken,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigBadgeComponent } from '../badge/ahig-badge.component';
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';

export type AhigTabsVariant = 'capsule' | 'underline';

export interface AhigTabsCoordinator {
  isActive(item: AhigTabComponent): boolean;
  getTabIndex(item: AhigTabComponent): number;
  variant(): AhigTabsVariant;
  flipKey(): string;
  selectTab(item: AhigTabComponent): void;
  navigateFrom(item: AhigTabComponent, key: string): void;
}

export const AHIG_TABS_COORDINATOR = new InjectionToken<AhigTabsCoordinator>(
  'AHIG_TABS_COORDINATOR',
);

let nextTabId = 0;

/**
 * AHIG Tab — aba individual acessível coordenada por `ahig-tabs`.
 */
@Component({
  selector: 'ahig-tab',
  imports: [SpotlightBorderDirective, AhigBadgeComponent, AhigIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      #tabBtn
      type="button"
      role="tab"
      class="ahig-tab"
      [class.ahig-tab--capsule]="isCapsule()"
      [class.ahig-tab--underline]="!isCapsule()"
      [class.ahig-tab--active]="active()"
      [class.ahig-tab--disabled]="disabled()"
      [id]="tabId"
      [disabled]="disabled()"
      [attr.aria-selected]="active()"
      [attr.aria-controls]="panelId() || null"
      [tabindex]="tabIndex()"
      (click)="onSelect()"
      (keydown)="onKeyDown($event)"
    >
      @if (active()) {
        <span
          class="ahig-tab__indicator"
          [class.ahig-tab__indicator--capsule]="isCapsule()"
          [attr.data-flip-id]="flipIndicatorId()"
          [ahigSpotlight]="isCapsule()"
          [ahigSpotlightRadius]="140"
          aria-hidden="true"
        ></span>
      }

      <span class="ahig-tab__content">
        @if (icon(); as iconName) {
          <ahig-icon [name]="iconName" [size]="15" />
        }
        <span><ng-content /></span>
        @if (badge()) {
          <ahig-badge [tone]="active() ? 'accent' : 'neutral'" size="sm">{{ badge() }}</ahig-badge>
        }
      </span>
    </button>
  `,
  styles: `
    :host { display: inline-flex; max-width: 100%; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }

    .ahig-tab {
      position: relative; display: inline-flex; align-items: center; justify-content: center;
      min-height: 34px; padding: var(--ahig-space-1) var(--ahig-space-3); border: 0;
      background: transparent; color: var(--ahig-label-secondary); font: inherit;
      font-size: var(--ahig-font-size-footnote); font-weight: var(--ahig-font-weight-semibold);
      white-space: nowrap; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
      transition: color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .ahig-tab { min-height: var(--ahig-touch-target); }
    }

    .ahig-tab--capsule { border-radius: var(--ahig-radius-pill); }
    .ahig-tab--underline { padding-bottom: var(--ahig-space-2); }
    .ahig-tab:hover:not(:disabled) { color: var(--ahig-label-primary); }
    .ahig-tab:focus-visible { outline: 2px solid var(--ahig-focus-ring); outline-offset: 2px; border-radius: var(--ahig-radius-sm); }
    .ahig-tab--active { color: var(--ahig-label-primary); }
    .ahig-tab--disabled { opacity: var(--ahig-opacity-disabled); cursor: not-allowed; }

    .ahig-tab__indicator {
      position: absolute; inset: auto 4px 0 4px; height: 2px; border-radius: var(--ahig-radius-pill);
      background-color: var(--ahig-accent); pointer-events: none; z-index: 0;
    }

    .ahig-tab__indicator--capsule {
      inset: 0;
      height: 100%;
      background-color: color-mix(in srgb, var(--ahig-surface-elevated-solid) 92%, transparent);
      border: 1px solid color-mix(in srgb, var(--ahig-glass-rim-color) 42%, transparent);
      box-shadow: var(--ahig-shadow-1);
    }
    .ahig-tab__content { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 6px; }
  `,
})
export class AhigTabComponent {
  private readonly coordinator = inject(AHIG_TABS_COORDINATOR, { optional: true });
  private readonly btnRef = viewChild.required<ElementRef<HTMLButtonElement>>('tabBtn');

  readonly tabId = `ahig-tab-${++nextTabId}`;

  readonly value = input<string>('');
  readonly icon = input<AhigIconName | null>(null);
  readonly badge = input<string | number | null>(null);
  readonly panelId = input<string>('');
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly selected = output<string>();

  protected readonly isCapsule = computed(() => (this.coordinator?.variant() ?? 'capsule') === 'capsule');
  protected readonly active = computed(() => this.coordinator?.isActive(this) ?? false);
  protected readonly tabIndex = computed(() =>
    this.disabled() ? -1 : (this.coordinator?.getTabIndex(this) ?? 0),
  );
  protected readonly flipIndicatorId = computed(
    () => `${this.coordinator?.flipKey() ?? 'ahig-tab'}-indicator`,
  );

  focusTab(): void {
    this.btnRef().nativeElement.focus();
  }

  protected onSelect(): void {
    if (this.disabled()) return;
    this.selected.emit(this.value() || this.tabId);
    this.coordinator?.selectTab(this);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (
      event.key === 'ArrowRight' ||
      event.key === 'ArrowLeft' ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.preventDefault();
      this.coordinator?.navigateFrom(this, event.key);
    }
  }
}
