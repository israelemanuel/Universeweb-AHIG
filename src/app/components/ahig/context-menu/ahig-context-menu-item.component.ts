import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';

/**
 * AHIG Context Menu Item — ação individual de um `ahig-context-menu`.
 *
 * Renderiza um `<button role="menuitem" tabindex="-1">`; o foco é gerenciado
 * pelo menu (setas/Home/End). O clique emite `activated` e o menu fecha
 * automaticamente ao selecionar.
 *
 * ```html
 * <ahig-context-menu-item (activated)="edit()">Editar</ahig-context-menu-item>
 * <ahig-context-menu-item destructive (activated)="remove()">Remover</ahig-context-menu-item>
 * ```
 */
@Component({
  selector: 'ahig-context-menu-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      #itemButton
      type="button"
      class="ahig-context-menu-item"
      [class.ahig-context-menu-item--destructive]="destructive()"
      role="menuitem"
      tabindex="-1"
      [disabled]="disabled()"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      (click)="activated.emit()"
    >
      <span class="ahig-context-menu-item__content"><ng-content /></span>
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

    .ahig-context-menu-item {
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

    .ahig-context-menu-item:hover:not(:disabled),
    .ahig-context-menu-item:focus-visible {
      background-color: var(--ahig-fill-tertiary);
      color: var(--ahig-label-primary);
      outline: none;
    }

    .ahig-context-menu-item--destructive {
      color: var(--ahig-destructive);
    }

    .ahig-context-menu-item--destructive:hover:not(:disabled),
    .ahig-context-menu-item--destructive:focus-visible {
      background-color: var(--ahig-destructive-soft);
      color: var(--ahig-destructive);
    }

    .ahig-context-menu-item:disabled {
      opacity: var(--ahig-opacity-disabled);
      cursor: not-allowed;
    }

    .ahig-context-menu-item__content {
      display: inline-flex;
      align-items: center;
      gap: var(--ahig-gap-tight);
      min-width: 0;
    }

    @media (pointer: coarse) {
      .ahig-context-menu-item {
        min-height: var(--ahig-touch-target);
      }
    }
  `,
})
export class AhigContextMenuItemComponent {
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Tom destrutivo (ex.: Excluir/Remover), usando o token `--ahig-destructive`. */
  readonly destructive = input(false, { transform: booleanAttribute });

  /** Emitido na ativação (clique ou Enter/Espaço nativo). */
  readonly activated = output<void>();

  readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  private readonly buttonRef = viewChild<ElementRef<HTMLButtonElement>>('itemButton');

  /** Foco programático usado pelo menu (o item em si não entra na tab order). */
  focus(): void {
    this.buttonRef()?.nativeElement.focus({ preventScroll: true });
  }

  /** `true` quando o elemento focável está dentro deste item. */
  contains(element: Element | null): boolean {
    return !!element && this.elementRef.nativeElement.contains(element);
  }
}
