import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

export type AhigToolbarVariant = 'glass' | 'tinted' | 'plain';
export type AhigToolbarSize = 'compact' | 'regular';

/**
 * AHIG Toolbar — barra de ações agrupada em Liquid Glass.
 *
 * Contrato público:
 *  - `ariaLabel`: nome acessível do `role="toolbar"`;
 *  - `variant`: `glass` (material), `tinted` (material com tint de acento) ou
 *    `plain` (sem material);
 *  - `size`: `compact` usa `surface-capsule`; `regular` usa `surface-bar`;
 *  - `wrap`: permite quebra de linha; `[wrap]="false"` rola horizontalmente.
 *
 * Slots por atributo:
 *  - `[ahigToolbarStart]` — ações iniciais;
 *  - conteúdo padrão       — ações centrais flexíveis;
 *  - `[ahigToolbarEnd]`    — ações finais.
 *
 * O teclado é o natural do documento: `Tab` percorre os controles projetados;
 * a barra não implementa roving tabindex nem intercepta setas.
 */
@Component({
  selector: 'ahig-toolbar',
  imports: [LiquidGlassDirective, SpotlightBorderDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-toolbar"
      [class.ahig-toolbar--compact]="size() === 'compact'"
      [class.ahig-toolbar--regular]="size() === 'regular'"
      [class.ahig-toolbar--tinted]="variant() === 'tinted'"
      [class.ahig-toolbar--plain]="variant() === 'plain'"
      [class.ahig-toolbar--nowrap]="!wrap()"
      role="toolbar"
      [attr.aria-label]="ariaLabel() || null"
      [ahigGlass]="glassPreset()"
      [ahigGlassDisabled]="variant() === 'plain'"
      [ahigSpotlight]="variant() !== 'plain'"
      [ahigSpotlightRadius]="220"
    >
      <div class="ahig-toolbar__start"><ng-content select="[ahigToolbarStart]" /></div>
      <div class="ahig-toolbar__content"><ng-content /></div>
      <div class="ahig-toolbar__end"><ng-content select="[ahigToolbarEnd]" /></div>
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

    /* Reset local: o componente não depende de Tailwind/preflight do host. */
    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-toolbar {
      position: relative;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ahig-gap-tight);
      width: 100%;
      min-width: 0;
      transition:
        background-color var(--ahig-duration-fast) var(--ahig-ease-out),
        border-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-toolbar--compact {
      min-height: var(--ahig-control-height-compact);
      padding: var(--ahig-space-1) var(--ahig-space-2);
    }

    .ahig-toolbar--regular {
      min-height: var(--ahig-control-height-regular);
      padding: var(--ahig-space-2) var(--ahig-pad-control);
    }

    .ahig-toolbar--nowrap {
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: thin;
    }

    .ahig-toolbar--tinted {
      background-color: color-mix(in srgb, var(--ahig-accent) 10%, var(--ahig-glass-tint));
      border-color: color-mix(in srgb, var(--ahig-accent) 28%, var(--ahig-glass-rim-color));
    }

    .ahig-toolbar--plain {
      background-color: transparent;
      border-color: transparent;
      box-shadow: none;
    }

    .ahig-toolbar__start,
    .ahig-toolbar__content,
    .ahig-toolbar__end {
      display: flex;
      flex-wrap: inherit;
      align-items: center;
      gap: inherit;
      min-width: 0;
    }

    .ahig-toolbar__start,
    .ahig-toolbar__end {
      flex: 0 0 auto;
    }

    .ahig-toolbar__content {
      flex: 1 1 auto;
    }

    .ahig-toolbar--nowrap .ahig-toolbar__content {
      flex-wrap: nowrap;
    }

    .ahig-toolbar__start:empty,
    .ahig-toolbar__end:empty {
      display: none;
    }

    @media (pointer: coarse) {
      .ahig-toolbar--compact,
      .ahig-toolbar--regular {
        min-height: var(--ahig-touch-target);
      }
    }
  `,
})
export class AhigToolbarComponent {
  readonly ariaLabel = input<string | null>(null);
  readonly variant = input<AhigToolbarVariant>('glass');
  readonly size = input<AhigToolbarSize>('regular');
  readonly wrap = input(true, { transform: booleanAttribute });

  protected readonly glassPreset = computed(() =>
    this.size() === 'compact' ? 'surface-capsule' : 'surface-bar',
  );
}
