import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  contentChildren,
  forwardRef,
  input,
} from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import {
  AHIG_ACCORDION_COORDINATOR,
  type AhigAccordionCoordinator,
  AhigAccordionItemComponent,
} from './ahig-accordion-item.component';

/**
 * AHIG Accordion — grupo de painéis expansíveis em superfície Liquid Glass.
 * Suporta modo exclusivo (`multi="false"`, padrão) ou múltiplo (`multi="true"`)
 * e navegação por teclado entre cabeçalhos (Setas, Home, End).
 */
@Component({
  selector: 'ahig-accordion',
  imports: [LiquidGlassDirective, SpotlightBorderDirective],
  providers: [
    {
      provide: AHIG_ACCORDION_COORDINATOR,
      useExisting: forwardRef(() => AhigAccordionComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-accordion"
      [attr.aria-label]="ariaLabel()"
      [attr.role]="ariaLabel() ? 'region' : null"
      ahigGlass="surface-card"
      ahigSpotlight
      [ahigSpotlightRadius]="260"
    >
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
      font-family: var(--ahig-font-sans);
      color: var(--ahig-label-primary);
    }

    :host([hidden]) {
      display: none;
    }

    /* Reset local: não depende de Tailwind/preflight do host. */
    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-accordion {
      position: relative;
      display: flex;
      flex-direction: column;
      width: 100%;
      min-width: 0;
      padding-block: var(--ahig-space-1);
      padding-inline: var(--ahig-pad-card);
      border-radius: var(--ahig-radius-card);
    }
  `,
})
export class AhigAccordionComponent implements AhigAccordionCoordinator {
  readonly multi = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | null>(null);

  private readonly items = contentChildren(AhigAccordionItemComponent);

  notifyExpanded(activeItem: AhigAccordionItemComponent): void {
    if (this.multi()) return;
    for (const item of this.items()) {
      if (item !== activeItem && item.expanded()) {
        item.expanded.set(false);
        item.toggled.emit(false);
      }
    }
  }

  navigateFrom(currentItem: AhigAccordionItemComponent, key: string): void {
    const enabled = this.items().filter((item) => !item.disabled());
    if (enabled.length === 0) return;

    const currentIndex = enabled.indexOf(currentItem);
    let targetIndex = currentIndex;

    if (key === 'ArrowDown') {
      targetIndex = (currentIndex + 1) % enabled.length;
    } else if (key === 'ArrowUp') {
      targetIndex = (currentIndex - 1 + enabled.length) % enabled.length;
    } else if (key === 'Home') {
      targetIndex = 0;
    } else if (key === 'End') {
      targetIndex = enabled.length - 1;
    }

    enabled[targetIndex]?.focusTrigger();
  }
}
