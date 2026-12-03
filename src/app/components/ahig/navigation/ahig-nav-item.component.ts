import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  InjectionToken,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { AhigViewTransitionService } from '../../../core/router/view-transition-direction';
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';

export type AhigNavOrientation = 'horizontal' | 'vertical';
export type AhigNavSize = 'xs' | 'sm' | 'md';
export type AhigNavDisplay = 'both' | 'icon-only' | 'label-only';

export interface AhigNavBarCoordinator {
  orientation(): AhigNavOrientation;
  size(): AhigNavSize;
  minimized(): boolean;
  isActive(item: AhigNavItemComponent): boolean;
  selectItem(item: AhigNavItemComponent): void;
  expandFromMinimized(): void;
  navigateFrom(item: AhigNavItemComponent, key: string): void;
}

export const AHIG_NAV_BAR_COORDINATOR = new InjectionToken<AhigNavBarCoordinator>(
  'AHIG_NAV_BAR_COORDINATOR',
);

let nextNavItemId = 0;

/**
 * AHIG Nav Item — item do dock/rail `ahig-nav-bar` com ícone, badge,
 * modo `icon-only`/`label-only`, estado minimizado (iOS 27) e coordenação com o indicador deslizante.
 */
@Component({
  selector: 'ahig-nav-item',
  imports: [LiquidGlassDirective, AhigIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.ahig-ni-host--h]': 'isHorizontal()',
    '[class.ahig-ni-host--collapsed]': 'isCollapsedByMinimize()',
    '[attr.hidden]': 'isCollapsedByMinimize() ? "" : null',
  },
  template: `
    <button
      #btnEl
      type="button"
      class="ahig-ni"
      [class.ahig-ni--v]="!isHorizontal()"
      [class.ahig-ni--xs]="barSize() === 'xs'"
      [class.ahig-ni--sm]="barSize() === 'sm'"
      [class.ahig-ni--md]="barSize() === 'md'"
      [class.ahig-ni--icon-only]="effectiveDisplay() === 'icon-only'"
      [class.ahig-ni--active]="isItemActive()"
      [class.ahig-ni--disabled]="disabled()"
      [disabled]="disabled()"
      [title]="effectiveDisplay() === 'icon-only' ? label() : ''"
      [attr.aria-current]="isItemActive() ? 'page' : null"
      [attr.aria-label]="label() || null"
      [ahigGlass]="'button-pill'"
      [ahigGlassDisabled]="!standaloneActive()"
      (click)="onClick()"
      (keydown)="onKeyDown($event)"
    >
      @if ((icon() || projectedIcon()) && effectiveDisplay() !== 'label-only') {
        <span class="ahig-ni__icon" aria-hidden="true">
          <ng-content select="[ahigNavItemIcon]" />
          @if (icon(); as iconName) {
            @if (!projectedIcon()) {
              <ahig-icon [name]="iconName" [size]="iconPx()" />
            }
          }
        </span>
      }

      @if (effectiveDisplay() !== 'icon-only' && label()) {
        <span class="ahig-ni__label">{{ label() }}</span>
      }

      @if (badge() !== null && badge() !== '' && !isMinimized()) {
        <span class="ahig-ni__badge" [attr.aria-label]="badge() + ' notificações'">{{ badge() }}</span>
      }
    </button>
  `,
  styles: `
    :host { position: relative; z-index: 1; display: flex; flex: 0 0 auto; min-width: 0; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host(.ahig-ni-host--h) { flex: 1 1 0%; min-width: 52px; }
    :host(.ahig-ni-host--collapsed), :host([hidden]) { display: none; }
    * { box-sizing: border-box; }

    .ahig-ni {
      position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 2px; width: 100%; min-height: 48px; padding: 6px var(--ahig-space-3); border: 0;
      border-radius: var(--ahig-radius-pill); background: transparent; color: var(--ahig-label-secondary);
      font: inherit; font-weight: var(--ahig-font-weight-semibold); text-align: center;
      cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
      transition: color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .ahig-ni { min-height: var(--ahig-touch-target); }
    }

    .ahig-ni--v { flex-direction: row; justify-content: flex-start; gap: var(--ahig-space-2); min-height: 40px; text-align: start; }
    .ahig-ni--xs { min-height: 38px; padding: 4px var(--ahig-space-2); }
    .ahig-ni--sm { min-height: 44px; padding: 5px var(--ahig-space-3); }
    .ahig-ni--icon-only { min-width: 44px; padding-inline: var(--ahig-space-2); }

    .ahig-ni:hover:not(:disabled) { color: var(--ahig-label-primary); }
    .ahig-ni:focus-visible { outline: 2px solid var(--ahig-focus-ring); outline-offset: 2px; }
    .ahig-ni--active { color: var(--ahig-accent); }
    .ahig-ni--disabled { opacity: var(--ahig-opacity-disabled); cursor: not-allowed; }

    .ahig-ni__icon, .ahig-ni__label { position: relative; z-index: 1; }
    .ahig-ni__icon { display: inline-flex; align-items: center; justify-content: center; }

    .ahig-ni__label {
      max-width: 100%; font-size: var(--ahig-font-size-caption2); line-height: 1.15;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }

    .ahig-ni--v .ahig-ni__label { font-size: var(--ahig-font-size-footnote); }

    .ahig-ni__badge {
      position: absolute; top: 4px; inset-inline-end: 8px; z-index: 2;
      min-width: 16px; height: 16px; padding-inline: 4px; border-radius: var(--ahig-radius-pill);
      background-color: var(--ahig-destructive); color: var(--ahig-label-on-accent);
      font-size: var(--ahig-font-size-caption2); font-weight: var(--ahig-font-weight-bold);
      line-height: 16px; text-align: center; pointer-events: none;
    }
  `,
})
export class AhigNavItemComponent {
  private readonly coordinator = inject(AHIG_NAV_BAR_COORDINATOR, { optional: true });
  private readonly viewTransition = inject(AhigViewTransitionService, { optional: true });
  private readonly btnRef = viewChild.required<ElementRef<HTMLButtonElement>>('btnEl');
  protected readonly projectedIcon = contentChild(AhigNavItemIconDirective);

  readonly itemId = `ahig-nav-item-${++nextNavItemId}`;

  readonly value = input<string>('');
  readonly icon = input<AhigIconName | null>(null);
  readonly label = input<string>('');
  readonly active = input<boolean | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly badge = input<string | number | null>(null);
  readonly display = input<AhigNavDisplay>('both');

  readonly pressed = output<void>();

  protected readonly isHorizontal = computed(() => (this.coordinator?.orientation() ?? 'horizontal') === 'horizontal');
  protected readonly barSize = computed(() => this.coordinator?.size() ?? 'md');
  protected readonly isMinimized = computed(() => this.coordinator?.minimized() ?? false);
  protected readonly iconPx = computed(() => (this.barSize() === 'xs' ? 15 : this.barSize() === 'sm' ? 17 : 19));

  readonly isItemActive = computed(() => {
    const explicit = this.active();
    if (explicit !== null) return explicit;
    return this.coordinator?.isActive(this) ?? false;
  });

  protected readonly standaloneActive = computed(() => !this.coordinator && this.isItemActive());

  protected readonly isCollapsedByMinimize = computed(
    () => this.isHorizontal() && this.isMinimized() && !this.isItemActive(),
  );

  protected readonly effectiveDisplay = computed<AhigNavDisplay>(() =>
    this.isHorizontal() && this.isMinimized() && this.icon() ? 'icon-only' : this.display(),
  );

  getButtonElement(): HTMLButtonElement {
    return this.btnRef().nativeElement;
  }

  focusItem(): void {
    this.btnRef().nativeElement.focus();
  }

  protected onClick(): void {
    if (this.disabled()) return;
    if (this.isMinimized()) {
      this.coordinator?.expandFromMinimized();
      return;
    }
    this.viewTransition?.setOriginFromElement(this.btnRef().nativeElement);
    this.coordinator?.selectItem(this);
    this.pressed.emit();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (
      event.key === 'ArrowRight' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.preventDefault();
      this.coordinator?.navigateFrom(this, event.key);
    }
  }
}

@Directive({
  selector: '[ahigNavItemIcon]',
})
export class AhigNavItemIconDirective {}
