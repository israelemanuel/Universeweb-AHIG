import { ChangeDetectionStrategy, Component, booleanAttribute, input, output } from '@angular/core';
import { AhigButtonComponent, type AhigButtonSize, type AhigButtonVariant } from './ahig-button.component';
import { AhigIconComponent } from '../icon/ahig-icon.component';
import { AhigMenuComponent } from '../menu/ahig-menu.component';
import { AhigMenuTriggerDirective } from '../menu/ahig-menu-trigger.directive';

/**
 * AHIG Split Button — ação primária + menu de ações secundárias.
 *
 * Composição de `ahig-button` (duas metades de cápsula), `ahig-menu` e
 * `[ahigMenuTriggerFor]`. O consumidor projeta:
 *  - `[ahigSplitMain]` → conteúdo da ação primária;
 *  - `[ahigSplitMenu]` → `ahig-menu-item`s do menu.
 *
 * ```html
 * <ahig-split-button (mainPressed)="publish()">
 *   <span ahigSplitMain>Publicar</span>
 *   <ahig-menu-item ahigSplitMenu>Agendar</ahig-menu-item>
 *   <ahig-menu-item ahigSplitMenu>Salvar rascunho</ahig-menu-item>
 * </ahig-split-button>
 * ```
 */
@Component({
  selector: 'ahig-split-button',
  imports: [
    AhigButtonComponent,
    AhigIconComponent,
    AhigMenuComponent,
    AhigMenuTriggerDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ahig-split" role="group" [attr.aria-label]="ariaLabel()">
      <ahig-button
        class="ahig-split__main"
        [variant]="variant()"
        [size]="size()"
        [shape]="'start'"
        [disabled]="disabled()"
        [loading]="loading()"
        (pressed)="mainPressed.emit($event)"
      >
        <ng-content select="[ahigSplitMain]" />
      </ahig-button>

      <span class="ahig-split__divider" aria-hidden="true"></span>

      <ahig-button
        class="ahig-split__trigger"
        icon
        [variant]="variant()"
        [size]="size()"
        [shape]="'end'"
        [disabled]="disabled() || loading()"
        [ariaLabel]="menuLabel()"
        [ahigMenuTriggerFor]="splitMenu"
      >
        <ahig-icon name="chevron-down" [size]="16" />
      </ahig-button>

      <ahig-menu #splitMenu [ariaLabel]="menuAriaLabel()">
        <ng-content select="[ahigSplitMenu]" />
      </ahig-menu>
    </div>
  `,
  styles: `
    :host {
      display: inline-flex;
      max-width: 100%;
      font-family: var(--ahig-font-sans);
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

    .ahig-split {
      display: inline-flex;
      align-items: stretch;
      max-width: 100%;
      border-radius: var(--ahig-radius-pill);
    }

    .ahig-split__main {
      min-width: 0;
    }

    .ahig-split__trigger {
      margin-inline-start: 1px;
    }

    .ahig-split__divider {
      width: 1px;
      flex: 0 0 1px;
      align-self: stretch;
      margin-block: 7px;
      background-color: color-mix(in srgb, var(--ahig-label-on-accent) 28%, transparent);
      pointer-events: none;
    }

    @media (max-width: 480px) {
      :host {
        display: flex;
        width: 100%;
      }

      .ahig-split {
        width: 100%;
      }

      .ahig-split__main {
        flex: 1 1 auto;
      }
    }
  `,
})
export class AhigSplitButtonComponent {
  readonly variant = input<AhigButtonVariant>('prominent');
  readonly size = input<AhigButtonSize>('regular');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>('Ações');
  readonly menuLabel = input<string>('Mais opções');
  readonly menuAriaLabel = input<string>('Mais opções');

  readonly mainPressed = output<MouseEvent>();
}
