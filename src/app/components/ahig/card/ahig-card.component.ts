import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';
import { ElasticGlassDirective } from '../../../core/glass/elastic-glass.directive';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

export type AhigCardVariant = 'glass' | 'tinted' | 'elevated' | 'outlined' | 'plain';
export type AhigCardPadding = 'none' | 'compact' | 'regular' | 'spacious';

/**
 * AHIG Card — contêiner estrutural Flex-First com suporte a Liquid Glass.
 *
 * Slots opcionais via atributos:
 *  - `[ahigCardHeader]` — cabeçalho acima do conteúdo;
 *  - conteúdo padrão    — corpo principal flexível;
 *  - `[ahigCardFooter]` — rodapé separado por divisor semântico.
 */
@Component({
  selector: 'ahig-card',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, ElasticGlassDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-card"
      [class.ahig-card--glass]="variant() === 'glass'"
      [class.ahig-card--tinted]="variant() === 'tinted'"
      [class.ahig-card--elevated]="variant() === 'elevated'"
      [class.ahig-card--outlined]="variant() === 'outlined'"
      [class.ahig-card--plain]="variant() === 'plain'"
      [class.ahig-card--pad-none]="padding() === 'none'"
      [class.ahig-card--pad-compact]="padding() === 'compact'"
      [class.ahig-card--pad-regular]="padding() === 'regular'"
      [class.ahig-card--pad-spacious]="padding() === 'spacious'"
      [class.ahig-card--full-height]="fullHeight()"
      [class.ahig-card--full-width]="fullWidth()"
      [class.ahig-card--interactive]="interactive()"
      [attr.role]="ariaLabel() ? 'region' : null"
      [attr.aria-label]="ariaLabel()"
      ahigGlass="surface-card"
      [ahigGlassDisabled]="!usesGlass()"
      [ahigSpotlight]="usesSpotlight()"
      [ahigSpotlightRadius]="240"
      [ahigElastic]="interactive() ? 0.07 : 0"
      ahigElasticScope="card"
      [ahigElasticMaxOffset]="6"
      [ahigElasticMaxStretch]="0.025"
    >
      <div class="ahig-card__header"><ng-content select="[ahigCardHeader]" /></div>
      <div class="ahig-card__content"><ng-content /></div>
      <div class="ahig-card__footer"><ng-content select="[ahigCardFooter]" /></div>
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

    :host([data-full-height='true']) {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      height: 100%;
    }

    /* Reset local: não depende de Tailwind/preflight do host. */
    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--ahig-gap-group);
      min-width: 0;
      border-radius: var(--ahig-radius-card);
      transition:
        background-color var(--ahig-duration-fast) var(--ahig-ease-out),
        border-color var(--ahig-duration-fast) var(--ahig-ease-out),
        box-shadow var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-card--full-width {
      width: 100%;
    }

    .ahig-card--full-height {
      flex: 1 1 auto;
      height: 100%;
      min-height: 0;
    }

    .ahig-card--pad-none {
      padding: var(--ahig-space-0);
    }

    .ahig-card--pad-compact {
      padding: var(--ahig-pad-card);
    }

    .ahig-card--pad-regular {
      padding: var(--ahig-space-5);
    }

    .ahig-card--pad-spacious {
      padding: var(--ahig-space-6);
    }

    .ahig-card--tinted {
      background-color: color-mix(in srgb, var(--ahig-accent) 12%, var(--ahig-glass-tint));
      border-color: color-mix(in srgb, var(--ahig-accent) 30%, var(--ahig-glass-rim-color));
    }

    .ahig-card--elevated {
      background-color: var(--ahig-surface-elevated-solid);
      border: 1px solid var(--ahig-border-solid);
      box-shadow: var(--ahig-shadow-2);
    }

    .ahig-card--outlined {
      background-color: transparent;
      border: 1px solid var(--ahig-separator-opaque);
      box-shadow: none;
    }

    .ahig-card--plain {
      background-color: transparent;
      border: 1px solid transparent;
      box-shadow: none;
    }

    .ahig-card--interactive:hover {
      box-shadow: var(--ahig-shadow-3);
    }

    .ahig-card__header,
    .ahig-card__content,
    .ahig-card__footer {
      position: relative;
      z-index: 2;
      min-width: 0;
    }

    .ahig-card__content {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      width: 100%;
      gap: var(--ahig-gap-tight);
    }

    .ahig-card__footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ahig-gap-tight);
      padding-top: var(--ahig-space-3);
      border-top: 1px solid var(--ahig-separator);
    }

    .ahig-card__header:empty,
    .ahig-card__footer:empty {
      display: none;
    }
  `,
  host: {
    '[attr.data-full-height]': 'fullHeight() ? "true" : null',
  },
})
export class AhigCardComponent {
  readonly variant = input<AhigCardVariant>('glass');
  readonly padding = input<AhigCardPadding>('regular');
  readonly fullHeight = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly interactive = input(false, { transform: booleanAttribute });
  readonly spotlight = input(true, { transform: booleanAttribute });
  readonly ariaLabel = input<string | null>(null);

  protected readonly usesGlass = computed(
    () => this.variant() === 'glass' || this.variant() === 'tinted',
  );

  protected readonly usesSpotlight = computed(
    () => this.spotlight() && this.variant() !== 'plain',
  );
}
