import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  PLATFORM_ID,
  afterNextRender,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  viewChild,
} from '@angular/core';
import { GsapPresetsService } from '../../../core/animations/gsap-presets';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import {
  AHIG_TABS_COORDINATOR,
  AhigTabComponent,
  type AhigTabsVariant,
} from './ahig-tab.component';

let nextTabsGroupId = 0;

/**
 * AHIG Tabs — barra de abas com indicador animado via `GsapPresetsService.flipFrom`,
 * roving `tabindex` e navegação por setas/Home/End.
 */
@Component({
  selector: 'ahig-tabs',
  imports: [LiquidGlassDirective, SpotlightBorderDirective],
  providers: [
    {
      provide: AHIG_TABS_COORDINATOR,
      useExisting: forwardRef(() => AhigTabsComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #tablistEl
      class="ahig-tabs"
      [class.ahig-tabs--capsule]="variant() === 'capsule'"
      [class.ahig-tabs--underline]="variant() === 'underline'"
      role="tablist"
      [attr.aria-label]="ariaLabel()"
      [ahigGlass]="variant() === 'capsule' ? 'surface-capsule' : 'surface-capsule'"
      [ahigGlassDisabled]="variant() !== 'capsule'"
      [ahigSpotlight]="variant() === 'capsule'"
      [ahigSpotlightRadius]="220"
    >
      <ng-content />
    </div>
  `,
  styles: `
    :host { display: inline-flex; max-width: 100%; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }

    .ahig-tabs { display: flex; flex-wrap: wrap; align-items: center; max-width: 100%; }
    .ahig-tabs--capsule { gap: 4px; padding: 4px; border-radius: var(--ahig-radius-pill); }
    .ahig-tabs--underline { gap: var(--ahig-space-4); border-bottom: 1px solid var(--ahig-separator); }
  `,
})
export class AhigTabsComponent {
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly injector = inject(Injector);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly listRef = viewChild<ElementRef<HTMLElement>>('tablistEl');
  private readonly tabs = contentChildren(AhigTabComponent);

  readonly ariaLabel = input<string>('Navegação por abas');
  readonly variant = input<AhigTabsVariant>('capsule');
  readonly activeTab = model<string>('');

  private readonly groupUid = `ahig-tabs-${++nextTabsGroupId}`;

  private readonly effectiveActiveKey = computed(() => {
    const explicit = this.activeTab();
    if (explicit) return explicit;
    const firstEnabled = this.tabs().find((t) => !t.disabled());
    return firstEnabled ? (firstEnabled.value() || firstEnabled.tabId) : '';
  });

  flipKey(): string {
    return this.groupUid;
  }

  isActive(item: AhigTabComponent): boolean {
    const key = item.value() || item.tabId;
    return key === this.effectiveActiveKey();
  }

  getTabIndex(item: AhigTabComponent): number {
    const enabled = this.tabs().filter((t) => !t.disabled());
    if (enabled.length === 0) return -1;
    const selected = enabled.find((t) => this.isActive(t)) ?? enabled[0];
    return selected === item ? 0 : -1;
  }

  selectTab(item: AhigTabComponent): void {
    const nextKey = item.value() || item.tabId;
    if (nextKey === this.effectiveActiveKey()) return;

    const container = this.listRef()?.nativeElement;
    const prevIndicator = this.isBrowser
      ? container?.querySelector<HTMLElement>('.ahig-tab__indicator')
      : null;
    const state = prevIndicator ? this.gsapPresets.captureFlip(prevIndicator) : null;

    this.activeTab.set(nextKey);

    if (state && this.isBrowser) {
      afterNextRender(
        () => {
          const nextIndicator = this.listRef()?.nativeElement.querySelector<HTMLElement>(
            '.ahig-tab__indicator',
          );
          if (!nextIndicator) return;
          this.gsapPresets.flipFrom(state, {
            targets: nextIndicator,
            duration: 0.34,
            ease: 'power3.out',
          });
        },
        { injector: this.injector },
      );
    }
  }

  navigateFrom(current: AhigTabComponent, key: string): void {
    const enabled = this.tabs().filter((t) => !t.disabled());
    if (enabled.length === 0) return;

    const index = enabled.indexOf(current);
    let targetIndex = index;

    if (key === 'ArrowRight') targetIndex = (index + 1) % enabled.length;
    else if (key === 'ArrowLeft') targetIndex = (index - 1 + enabled.length) % enabled.length;
    else if (key === 'Home') targetIndex = 0;
    else if (key === 'End') targetIndex = enabled.length - 1;

    const target = enabled[targetIndex];
    if (!target) return;
    this.selectTab(target);
    target.focusTab();
  }
}
