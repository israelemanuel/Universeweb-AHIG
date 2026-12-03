import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigViewTransitionService } from '../../../core/router/view-transition-direction';
import { AhigBadgeComponent } from '../badge/ahig-badge.component';
import { AhigIconComponent } from '../icon/ahig-icon.component';
import { type AhigNavItem } from '../navigation/ahig-navigation-bar.component';

export interface AhigSidebarActivation {
  readonly item: AhigNavItem;
  readonly element: HTMLElement;
}

/**
 * AHIG Sidebar — navegação lateral retrátil em `surface-sidebar`,
 * preparada para disparar `AhigViewTransitionService.setOriginFromElement()` nos itens.
 */
@Component({
  selector: 'ahig-sidebar',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, AhigBadgeComponent, AhigIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside
      class="ahig-sb"
      [class.ahig-sb--collapsed]="collapsed()"
      [class.ahig-sb--detached]="mode() === 'detached'"
      [attr.aria-label]="ariaLabel()"
      ahigGlass="surface-sidebar"
      ahigSpotlight
      [ahigSpotlightRadius]="240"
    >
      <div class="ahig-sb__head">
        <div class="ahig-sb__brand">
          @if (logoSrc()) {
            <img class="ahig-sb__logo" [src]="logoSrc()" [alt]="brandName()" />
          } @else {
            <span class="ahig-sb__emblem" aria-hidden="true">
              <ahig-icon name="apple" [size]="18" />
            </span>
          }

          @if (!collapsed()) {
            <div class="ahig-sb__bcopy">
              <span class="ahig-sb__bname">{{ brandName() }}</span>
              @if (brandSubtitle()) {
                <span class="ahig-sb__bsub">{{ brandSubtitle() }}</span>
              }
            </div>
          }
        </div>
        <ng-content select="[ahigSidebarHeader]" />
      </div>

      <nav class="ahig-sb__nav" [attr.aria-label]="ariaLabel()">
        <ul class="ahig-sb__list" role="list">
          @for (item of items(); track item.value) {
            <li>
              <button
                type="button"
                class="ahig-sb__item"
                [class.ahig-sb__item--active]="activeValue() === item.value"
                [disabled]="item.disabled"
                [title]="collapsed() ? item.label : ''"
                [attr.aria-current]="activeValue() === item.value ? 'page' : null"
                (click)="activateItem(item, $event)"
              >
                <ahig-icon class="ahig-sb__icon" [name]="item.icon" [size]="18" />
                @if (!collapsed()) {
                  <span class="ahig-sb__label">{{ item.label }}</span>
                  @if (item.badge) {
                    <ahig-badge [tone]="activeValue() === item.value ? 'accent' : 'neutral'" size="sm">
                      {{ item.badge }}
                    </ahig-badge>
                  }
                }
              </button>
            </li>
          }
        </ul>
      </nav>

      <footer class="ahig-sb__foot">
        <ng-content select="[ahigSidebarFooter]" />
        @if (showCollapseToggle()) {
          <button
            type="button"
            class="ahig-sb__item ahig-sb__collapse"
            [attr.aria-expanded]="!collapsed()"
            [attr.aria-label]="collapsed() ? 'Expandir barra lateral' : 'Recolher barra lateral'"
            (click)="collapsed.set(!collapsed())"
          >
            <ahig-icon [name]="collapsed() ? 'chevron-right' : 'chevron-left'" [size]="17" />
            @if (!collapsed()) {
              <span class="ahig-sb__label">Recolher</span>
            }
          </button>
        }
      </footer>
    </aside>
  `,
  styles: `
    :host { display: flex; flex-direction: column; height: 100%; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }
    ul { margin: 0; padding: 0; list-style: none; }

    .ahig-sb {
      display: flex; flex-direction: column; width: 228px; height: 100%;
      padding: var(--ahig-space-3); gap: var(--ahig-space-3);
      transition: width var(--ahig-duration-base) var(--ahig-ease-out);
    }

    .ahig-sb--collapsed { width: 72px; align-items: center; }
    .ahig-sb--detached { border-radius: var(--ahig-radius-xl); }

    .ahig-sb__head { display: flex; flex-direction: column; gap: var(--ahig-space-2); padding: var(--ahig-space-1); }
    .ahig-sb__brand { display: flex; align-items: center; gap: var(--ahig-space-2); min-width: 0; }
    .ahig-sb__logo, .ahig-sb__emblem { width: 34px; height: 34px; border-radius: var(--ahig-radius-sm); object-fit: cover; flex: 0 0 auto; }
    .ahig-sb__emblem { display: inline-flex; align-items: center; justify-content: center; background: var(--ahig-accent-soft); color: var(--ahig-accent); }
    .ahig-sb__bcopy { display: flex; flex-direction: column; min-width: 0; }
    .ahig-sb__bname { font-size: var(--ahig-font-size-subhead); font-weight: var(--ahig-font-weight-bold); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ahig-sb__bsub { font-size: var(--ahig-font-size-caption2); color: var(--ahig-label-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    .ahig-sb__nav { flex: 1 1 auto; min-height: 0; overflow-y: auto; width: 100%; }
    .ahig-sb__list { display: flex; flex-direction: column; gap: 4px; }

    .ahig-sb__item {
      display: flex; align-items: center; gap: var(--ahig-space-2); width: 100%; min-height: 40px;
      padding: var(--ahig-space-2) var(--ahig-space-3); border: 0; border-radius: var(--ahig-radius-md);
      background: transparent; color: var(--ahig-label-secondary); font: inherit;
      font-size: var(--ahig-font-size-footnote); font-weight: var(--ahig-font-weight-semibold);
      text-align: start; cursor: pointer; transition: background-color var(--ahig-duration-fast) var(--ahig-ease-out), color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .ahig-sb__item { min-height: var(--ahig-touch-target); }
    }

    .ahig-sb--collapsed .ahig-sb__item { justify-content: center; padding-inline: 0; }
    .ahig-sb__item:hover:not(:disabled) { background-color: var(--ahig-fill-tertiary); color: var(--ahig-label-primary); }
    .ahig-sb__item:focus-visible { outline: 2px solid var(--ahig-focus-ring); outline-offset: 2px; }
    .ahig-sb__item--active { background-color: var(--ahig-accent-soft); color: var(--ahig-accent); }
    .ahig-sb__item:disabled { opacity: var(--ahig-opacity-disabled); cursor: not-allowed; }
    .ahig-sb__label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ahig-sb__foot { display: flex; flex-direction: column; gap: var(--ahig-space-2); width: 100%; padding-top: var(--ahig-space-2); border-top: 1px solid var(--ahig-separator); }
  `,
})
export class AhigSidebarComponent {
  private readonly viewTransition = inject(AhigViewTransitionService, { optional: true });

  readonly brandName = input<string>('AHIG');
  readonly brandSubtitle = input<string>('');
  readonly logoSrc = input<string>('');
  readonly ariaLabel = input<string>('Navegação lateral');
  readonly mode = input<'detached' | 'flush'>('detached');
  readonly items = input<readonly AhigNavItem[]>([]);
  readonly showCollapseToggle = input(true, { transform: booleanAttribute });

  readonly collapsed = model(false);
  readonly activeValue = model<string>('');
  readonly itemSelected = output<AhigNavItem>();
  readonly itemActivated = output<AhigSidebarActivation>();

  protected activateItem(item: AhigNavItem, event: Event): void {
    if (item.disabled) return;
    const element = event.currentTarget as HTMLElement;
    this.viewTransition?.setOriginFromElement(element);
    this.activeValue.set(item.value);
    this.itemSelected.emit(item);
    this.itemActivated.emit({ item, element });
  }
}
