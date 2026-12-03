import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  afterNextRender,
  booleanAttribute,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';

/**
 * AHIG Empty State — estado vazio (zero-data) para listas, buscas e telas
 * iniciais com superfície Liquid Glass e entrada GPU segura para SSR.
 */
@Component({
  selector: 'ahig-empty-state',
  imports: [AhigIconComponent, LiquidGlassDirective, SpotlightBorderDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      #rootEl
      class="ahig-empty-state"
      [class.ahig-empty-state--compact]="compact()"
      [attr.aria-label]="ariaLabel() || title()"
      ahigGlass="surface-card"
      ahigSpotlight
      [ahigSpotlightRadius]="220"
    >
      <span class="ahig-empty-state__emblem ahig-empty-state__item" ahigGlass="button-icon">
        <ahig-icon [name]="icon()" [size]="compact() ? 20 : 24" />
      </span>

      <div class="ahig-empty-state__copy ahig-empty-state__item">
        <h3 class="ahig-empty-state__title">{{ title() }}</h3>
        @if (description()) {
          <p class="ahig-empty-state__description">{{ description() }}</p>
        }
      </div>

      <div class="ahig-empty-state__actions ahig-empty-state__item"><ng-content /></div>
    </section>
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

    /* Reset local: não depende de Tailwind/preflight do host. */
    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-empty-state {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--ahig-gap-group);
      padding: var(--ahig-space-10) var(--ahig-space-6);
      border-radius: var(--ahig-radius-card);
      border: 1px dashed var(--ahig-separator-opaque);
      text-align: center;
      min-width: 0;
    }

    .ahig-empty-state--compact {
      padding: var(--ahig-space-6) var(--ahig-space-4);
      gap: var(--ahig-space-2);
    }

    .ahig-empty-state__emblem,
    .ahig-empty-state__copy,
    .ahig-empty-state__actions {
      position: relative;
      z-index: 2;
    }

    .ahig-empty-state__emblem {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--ahig-space-12);
      height: var(--ahig-space-12);
      border-radius: var(--ahig-radius-circle);
      background-color: var(--ahig-accent-soft);
      color: var(--ahig-accent);
    }

    .ahig-empty-state--compact .ahig-empty-state__emblem {
      width: var(--ahig-touch-target);
      height: var(--ahig-touch-target);
    }

    .ahig-empty-state__copy {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--ahig-space-1);
      max-width: 40ch;
      min-width: 0;
    }

    .ahig-empty-state__title {
      margin: 0;
      font-size: var(--ahig-font-size-headline);
      line-height: var(--ahig-line-height-headline);
      font-weight: var(--ahig-font-weight-semibold);
      color: var(--ahig-label-primary);
    }

    .ahig-empty-state__description {
      margin: 0;
      font-size: var(--ahig-font-size-footnote);
      line-height: var(--ahig-line-height-footnote);
      color: var(--ahig-label-secondary);
    }

    .ahig-empty-state__actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: var(--ahig-gap-tight);
    }

    .ahig-empty-state__actions:empty {
      display: none;
    }
  `,
})
export class AhigEmptyStateComponent {
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly rootRef = viewChild<ElementRef<HTMLElement>>('rootEl');

  readonly title = input.required<string>();
  readonly description = input<string>('');
  readonly icon = input<AhigIconName>('clipboard-list');
  readonly compact = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | null>(null);

  private revealAnim?: AhigAnimation;

  constructor() {
    afterNextRender(() => {
      const root = this.rootRef()?.nativeElement;
      if (!root) return;
      const items = root.querySelectorAll('.ahig-empty-state__item');
      if (items.length === 0) return;

      // Mantém opacity: 1 para jamais ocultar conteúdo SSR na hidratação.
      this.revealAnim = this.gsapPresets.stagger(
        items,
        {},
        { direction: 'from', y: 8, opacity: 1, each: 0.04, duration: 0.3, scope: root },
      );
    });

    this.destroyRef.onDestroy(() => this.revealAnim?.revert());
  }
}
