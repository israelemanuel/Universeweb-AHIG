import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  input,
} from '@angular/core';

export type AhigToolbarVariant = 'flat' | 'tinted' | 'plain' | 'glass';
export type AhigToolbarSize = 'compact' | 'regular';

/**
 * AHIG Toolbar — barra de ações agrupada em superfície flat de alta legibilidade.
 *
 * Contrato público:
 *  - `ariaLabel`: nome acessível do `role="toolbar"`;
 *  - `variant`: `flat` (superfície sólida padrão; `glass` mantido como alias flat),
 *    `tinted` (fundo com acento suave) ou `plain` (transparente);
 *  - `size`: `compact` (pílula compacta) ou `regular` (barra arredondada);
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
      background-color: var(--ahig-surface-solid);
      border: 1px solid var(--ahig-separator);
      box-shadow: var(--ahig-shadow-1);
      transition:
        background-color var(--ahig-duration-fast) var(--ahig-ease-out),
        border-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-toolbar--compact {
      min-height: var(--ahig-control-height-compact);
      padding: var(--ahig-space-1) var(--ahig-space-2);
      border-radius: var(--ahig-radius-pill);
    }

    .ahig-toolbar--regular {
      min-height: var(--ahig-control-height-regular);
      padding: var(--ahig-space-2) var(--ahig-pad-control);
      border-radius: var(--ahig-radius-md);
    }

    .ahig-toolbar--nowrap {
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: thin;
    }

    .ahig-toolbar--tinted {
      background-color: color-mix(in srgb, var(--ahig-accent) 10%, var(--ahig-surface-solid));
      border-color: color-mix(in srgb, var(--ahig-accent) 28%, var(--ahig-separator));
    }

    .ahig-toolbar--plain {
      background-color: transparent;
      border-color: transparent;
      box-shadow: none;
    }

    .ahig-toolbar__start,
    .ahig-toolbar__content,
    .ahig-toolbar__end {
      position: relative;
      z-index: 2;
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
  readonly variant = input<AhigToolbarVariant>('flat');
  readonly size = input<AhigToolbarSize>('regular');
  readonly wrap = input(true, { transform: booleanAttribute });
}
