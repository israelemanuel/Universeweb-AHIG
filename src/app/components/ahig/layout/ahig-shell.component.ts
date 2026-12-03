import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { AhigViewTransitionService } from '../../../core/router/view-transition-direction';
import { AhigBadgeComponent } from '../badge/ahig-badge.component';
import { AhigButtonComponent } from '../button/ahig-button.component';
import { AhigDrawerComponent } from '../drawer/ahig-drawer.component';
import { AhigIconComponent } from '../icon/ahig-icon.component';
import {
  AhigNavigationBarComponent,
  type AhigNavItem,
} from '../navigation/ahig-navigation-bar.component';
import { AhigSidebarComponent } from './ahig-sidebar.component';

export type AhigShellSidebarMode = 'detached' | 'flush' | 'hidden';

/**
 * AHIG Shell — estrutura principal com sidebar desktop retrátil (`surface-sidebar`),
 * barra superior + drawer responsivo em telas estreitas e conteúdo `<main>` Flex-First.
 */
@Component({
  selector: 'ahig-shell',
  imports: [
    AhigBadgeComponent,
    AhigButtonComponent,
    AhigDrawerComponent,
    AhigIconComponent,
    AhigNavigationBarComponent,
    AhigSidebarComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-shell"
      [class.ahig-shell--flush]="sidebarMode() === 'flush'"
      [class.ahig-shell--hidden]="sidebarMode() === 'hidden'"
    >
      @if (sidebarMode() !== 'hidden') {
        <div class="ahig-shell__aside">
          <ahig-sidebar
            [brandName]="brandName()"
            [brandSubtitle]="brandSubtitle()"
            [logoSrc]="logoSrc()"
            [items]="items()"
            [mode]="sidebarMode() === 'flush' ? 'flush' : 'detached'"
            [(collapsed)]="collapsed"
            [(activeValue)]="activeValue"
            (itemSelected)="itemSelected.emit($event)"
          >
            <ng-content select="[ahigShellSidebarFooter]" ahigSidebarFooter />
          </ahig-sidebar>
        </div>
      }

      <div class="ahig-shell__stage">
        <div class="ahig-shell__mobilebar">
          <ahig-navigation-bar
            variant="bar"
            [sticky]="true"
            [brandTitle]="brandName()"
            [brandSubtitle]="brandSubtitle()"
            [logoSrc]="logoSrc()"
          >
            @if (sidebarMode() !== 'hidden') {
              <ahig-button
                ahigNavBrand
                icon
                size="compact"
                variant="glass"
                ariaLabel="Abrir menu"
                (pressed)="mobileDrawerOpen.set(true)"
              >
                <ahig-icon name="menu" [size]="18" />
              </ahig-button>
            }
            <div ahigNavActions>
              <ng-content select="[ahigShellHeaderActions]" />
            </div>
          </ahig-navigation-bar>
        </div>

        <main class="ahig-shell__main">
          <ng-content />
        </main>
      </div>

      @if (sidebarMode() !== 'hidden') {
        <ahig-drawer
          position="left"
          size="sm"
          [title]="brandName()"
          [(open)]="mobileDrawerOpen"
        >
          <nav class="ahig-shell__mnav" aria-label="Navegação mobile">
            @for (item of items(); track item.value) {
              <button
                type="button"
                class="ahig-shell__mitem"
                [class.ahig-shell__mitem--active]="activeValue() === item.value"
                [disabled]="item.disabled"
                [attr.aria-current]="activeValue() === item.value ? 'page' : null"
                (click)="onMobileItemSelect(item, $event)"
              >
                <ahig-icon [name]="item.icon" [size]="18" />
                <span class="ahig-shell__mlabel">{{ item.label }}</span>
                @if (item.badge) {
                  <ahig-badge [tone]="activeValue() === item.value ? 'accent' : 'neutral'" size="sm">
                    {{ item.badge }}
                  </ahig-badge>
                }
              </button>
            }
          </nav>
        </ahig-drawer>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; width: 100%; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }

    .ahig-shell { display: flex; min-height: 100dvh; width: 100%; gap: var(--ahig-gap-section); padding: var(--ahig-space-3); }
    .ahig-shell--flush, .ahig-shell--hidden { gap: 0; padding: 0; }
    .ahig-shell__aside { position: sticky; top: var(--ahig-space-3); height: calc(100dvh - 2 * var(--ahig-space-3)); flex: 0 0 auto; }
    .ahig-shell--flush .ahig-shell__aside { top: 0; height: 100dvh; }
    .ahig-shell__stage { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; }
    .ahig-shell__mobilebar { display: none; }
    .ahig-shell__main { flex: 1 1 auto; min-width: 0; padding: var(--ahig-space-2); }
    .ahig-shell--flush .ahig-shell__main, .ahig-shell--hidden .ahig-shell__main { padding: var(--ahig-space-4); }

    .ahig-shell__mnav { display: flex; flex-direction: column; gap: 4px; }
    .ahig-shell__mitem {
      display: flex; align-items: center; gap: var(--ahig-space-2); width: 100%; min-height: var(--ahig-touch-target);
      padding: var(--ahig-space-2) var(--ahig-space-3); border: 0; border-radius: var(--ahig-radius-md);
      background: transparent; color: var(--ahig-label-secondary); font: inherit;
      font-size: var(--ahig-font-size-subhead); font-weight: var(--ahig-font-weight-semibold); text-align: start; cursor: pointer;
    }
    .ahig-shell__mitem:hover:not(:disabled) { background-color: var(--ahig-fill-tertiary); color: var(--ahig-label-primary); }
    .ahig-shell__mitem--active { background-color: var(--ahig-accent-soft); color: var(--ahig-accent); }
    .ahig-shell__mitem:disabled { opacity: var(--ahig-opacity-disabled); cursor: not-allowed; }
    .ahig-shell__mlabel { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    @media (max-width: 840px) {
      .ahig-shell { flex-direction: column; gap: 0; padding: 0; }
      .ahig-shell__aside { display: none; }
      .ahig-shell__mobilebar { display: block; }
      .ahig-shell__main { padding: var(--ahig-space-4); }
    }
  `,
})
export class AhigShellComponent {
  private readonly viewTransition = inject(AhigViewTransitionService, { optional: true });

  readonly items = input<readonly AhigNavItem[]>([]);
  readonly sidebarMode = input<AhigShellSidebarMode>('detached');
  readonly brandName = input<string>('AHIG');
  readonly brandSubtitle = input<string>('');
  readonly logoSrc = input<string>('');

  readonly activeValue = model<string>('');
  readonly collapsed = model(false);
  readonly mobileDrawerOpen = model(false);
  readonly itemSelected = output<AhigNavItem>();

  protected onMobileItemSelect(item: AhigNavItem, event: Event): void {
    if (item.disabled) return;
    this.viewTransition?.setOriginFromElement(event.currentTarget as HTMLElement | null);
    this.activeValue.set(item.value);
    this.itemSelected.emit(item);
    this.mobileDrawerOpen.set(false);
  }
}
