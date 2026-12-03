import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';

/**
 * AHIG List — contêiner semântico de linhas (`ahig-list-row`).
 *
 * Semântica: o elemento hospedeiro de uma linha é o componente
 * `<ahig-list-row>` (não um `<li>` real), portanto a estrutura usa
 * `role="list"` no contêiner e `role="listitem"` em cada linha — equivalente
 * acessível de `ul`/`li` sem HTML inválido (um `ul` só aceita `li`).
 *
 * Contrato público:
 *  - `ariaLabel`: nome acessível da lista;
 *  - `divided`: separadores entre linhas (via `--ahig-list-divider`);
 *  - `dense`: densidade compacta (repassada às linhas por custom properties).
 *
 * Preset de vidro: `surface-card` (as linhas usam `surface-capsule` quando
 * selecionadas).
 */
@Component({
  selector: 'ahig-list',
  imports: [LiquidGlassDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-list"
      role="list"
      [class.ahig-list--divided]="divided()"
      [class.ahig-list--dense]="dense()"
      [attr.aria-label]="ariaLabel() || null"
      ahigGlass="surface-card"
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

    /* Reset local: o componente não depende de Tailwind/preflight do host. */
    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-list {
      /* Valores herdados pelas linhas ahig-list-row projetadas. */
      --ahig-list-divider: transparent;
      --ahig-list-row-min-height: var(--ahig-control-height-regular);
      --ahig-list-row-padding-block: var(--ahig-space-2);
      --ahig-list-row-font-size: var(--ahig-font-size-subhead);
      --ahig-list-row-line-height: var(--ahig-line-height-subhead);
      --ahig-list-row-gap: var(--ahig-space-3);

      position: relative;
      display: flex;
      flex-direction: column;
      width: 100%;
      min-width: 0;
      padding: var(--ahig-space-1);
      border-radius: var(--ahig-radius-card);
      overflow: hidden;
    }

    .ahig-list--divided {
      --ahig-list-divider: var(--ahig-separator);
    }

    .ahig-list--dense {
      --ahig-list-row-min-height: var(--ahig-control-height-compact);
      --ahig-list-row-padding-block: var(--ahig-space-1);
      --ahig-list-row-font-size: var(--ahig-font-size-footnote);
      --ahig-list-row-line-height: var(--ahig-line-height-footnote);
      --ahig-list-row-gap: var(--ahig-space-2);
    }
  `,
})
export class AhigListComponent {
  readonly ariaLabel = input<string | null>(null);
  readonly divided = input(false, { transform: booleanAttribute });
  readonly dense = input(false, { transform: booleanAttribute });
}
