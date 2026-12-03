import { ChangeDetectionStrategy, Component, booleanAttribute, input, output } from '@angular/core';

/**
 * AHIG Menu Item — ação individual de um `ahig-menu`.
 *
 * Renderiza um `<button role="menuitem" tabindex="-1">`; o foco é gerenciado
 * pelo menu (setas/Home/End). O clique emite `activated` e o menu fecha
 * automaticamente quando `closeOnSelect` está ativo.
 */
@Component({
  selector: 'ahig-menu-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="ahig-menu-item"
      role="menuitem"
      tabindex="-1"
      [disabled]="disabled()"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      (click)="activated.emit()"
    >
      <span class="ahig-menu-item__content"><ng-content /></span>
    </button>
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

    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-menu-item {
      display: flex;
      align-items: center;
      gap: var(--ahig-gap-tight);
      width: 100%;
      min-height: var(--ahig-control-height-regular);
      padding: var(--ahig-space-1) var(--ahig-space-3);
      border: 0;
      border-radius: var(--ahig-radius-sm);
      background-color: transparent;
      color: var(--ahig-label-primary);
      font: inherit;
      font-size: var(--ahig-font-size-subhead);
      line-height: var(--ahig-line-height-subhead);
      text-align: start;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition:
        background-color var(--ahig-duration-fast) var(--ahig-ease-out),
        color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-menu-item:hover:not(:disabled),
    .ahig-menu-item:focus-visible {
      background-color: var(--ahig-fill-tertiary);
      color: var(--ahig-label-primary);
      outline: none;
    }

    .ahig-menu-item:disabled {
      opacity: var(--ahig-opacity-disabled);
      cursor: not-allowed;
    }

    .ahig-menu-item__content {
      display: inline-flex;
      align-items: center;
      gap: var(--ahig-gap-tight);
      min-width: 0;
    }

    @media (pointer: coarse) {
      .ahig-menu-item {
        min-height: var(--ahig-touch-target);
      }
    }
  `,
})
export class AhigMenuItemComponent {
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Emitido na ativação (clique ou Enter/Espaço nativo). */
  readonly activated = output<void>();
}
