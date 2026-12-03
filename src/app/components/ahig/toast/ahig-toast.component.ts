import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';
import { AhigToastItemDirective } from './ahig-toast-item.directive';
import { AhigToastService, type AhigToast } from './ahig-toast.service';

/**
 * AHIG Toast — container global de notificações.
 *
 * Monte **uma vez** no root do app consumidor:
 * ```html
 * <ahig-toast />
 * ```
 *
 * Cada toast tem `role="status"`/`aria-live="polite"`, ação opcional e close.
 * A entrada/saída é feita por `GsapPresetsService` (transform/opacity) e o
 * auto-dismiss é limpo no `DestroyRef` do serviço.
 */
@Component({
  selector: 'ahig-toast',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, AhigIconComponent, AhigToastItemDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ahig-toast-stack" role="region" [attr.aria-label]="ariaLabel()">
      @for (toast of service.toasts(); track toast.id) {
        <div
          class="ahig-toast"
          [class.ahig-toast--success]="toast.tone === 'success'"
          [class.ahig-toast--error]="toast.tone === 'error'"
          [class.ahig-toast--warning]="toast.tone === 'warning'"
          [class.ahig-toast--info]="toast.tone === 'info'"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          ahigGlass="surface-capsule"
          ahigSpotlight
          [ahigSpotlightRadius]="180"
          [ahigToastItem]="toast"
        >
          <span class="ahig-toast__icon" aria-hidden="true">
            <ahig-icon [name]="iconFor(toast)" [size]="18" />
          </span>

          <div class="ahig-toast__copy">
            <p class="ahig-toast__message">{{ toast.message }}</p>
            @if (toast.action; as action) {
              <button type="button" class="ahig-toast__action" (click)="runAction(toast)">
                {{ action.label }}
              </button>
            }
          </div>

          <button
            type="button"
            class="ahig-toast__close"
            [attr.aria-label]="closeLabel()"
            (click)="service.dismiss(toast.id)"
          >
            <ahig-icon name="close" [size]="14" />
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      position: fixed;
      inset-inline-end: var(--ahig-space-4);
      inset-block-end: calc(var(--ahig-space-4) + var(--ahig-safe-bottom, 0px));
      z-index: var(--ahig-z-toast, 1400);
      display: block;
      width: min(380px, calc(100vw - var(--ahig-space-8)));
      pointer-events: none;
      font-family: var(--ahig-font-sans);
      color: var(--ahig-label-primary);
    }

    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-toast-stack {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: var(--ahig-space-2);
      width: 100%;
    }

    .ahig-toast {
      display: flex;
      align-items: center;
      gap: var(--ahig-space-2);
      width: fit-content;
      min-width: min(220px, 100%);
      max-width: 100%;
      padding: var(--ahig-space-1) var(--ahig-space-2) var(--ahig-space-1) var(--ahig-space-3);
      border-radius: var(--ahig-radius-capsule);
      color: var(--ahig-label-primary);
      pointer-events: auto;
      min-height: var(--ahig-touch-target);
    }

    .ahig-toast--success .ahig-toast__icon {
      color: var(--ahig-success);
    }

    .ahig-toast--error .ahig-toast__icon {
      color: var(--ahig-destructive);
    }

    .ahig-toast--warning .ahig-toast__icon {
      color: var(--ahig-warning);
    }

    .ahig-toast--info .ahig-toast__icon {
      color: var(--ahig-accent);
    }

    .ahig-toast__icon {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      width: var(--ahig-space-6);
      height: var(--ahig-space-6);
    }

    .ahig-toast__copy {
      position: relative;
      z-index: 2;
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      justify-content: center;
      gap: 2px;
      min-width: 0;
      padding-block: var(--ahig-space-1);
    }

    .ahig-toast__message {
      margin: 0;
      font-size: var(--ahig-font-size-footnote);
      font-weight: var(--ahig-font-weight-medium);
      line-height: var(--ahig-line-height-footnote);
      overflow-wrap: anywhere;
    }

    .ahig-toast__action {
      align-self: flex-start;
      min-height: 28px;
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--ahig-accent);
      font: inherit;
      font-size: var(--ahig-font-size-footnote);
      font-weight: var(--ahig-font-weight-semibold);
      cursor: pointer;
      text-decoration: underline;
      text-underline-offset: 2px;
    }

    .ahig-toast__close {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      width: var(--ahig-touch-target);
      height: var(--ahig-touch-target);
      margin: -4px -2px;
      border: 0;
      border-radius: var(--ahig-radius-circle);
      background: transparent;
      color: var(--ahig-label-secondary);
      cursor: pointer;
    }

    @media (pointer: coarse) {
      .ahig-toast__action {
        min-height: var(--ahig-touch-target);
      }
    }

    .ahig-toast__close:hover,
    .ahig-toast__close:focus-visible {
      background-color: var(--ahig-fill-tertiary);
      color: var(--ahig-label-primary);
    }

    @media (max-width: 480px) {
      :host {
        inset-inline: var(--ahig-space-3);
        inset-block-end: calc(var(--ahig-space-3) + var(--ahig-safe-bottom, 0px));
        width: auto;
      }

      .ahig-toast-stack {
        align-items: stretch;
      }

      .ahig-toast {
        width: 100%;
      }
    }
  `,
})
export class AhigToastComponent {
  readonly service = inject(AhigToastService);

  readonly ariaLabel = input<string>('Notificações');
  readonly closeLabel = input<string>('Fechar notificação');

  protected iconFor(toast: AhigToast): AhigIconName {
    switch (toast.tone) {
      case 'success':
        return 'check-circle';
      case 'error':
        return 'alert-circle';
      case 'warning':
        return 'alert';
      default:
        return 'info';
    }
  }

  protected runAction(toast: AhigToast): void {
    toast.action?.handler();
    this.service.dismiss(toast.id);
  }
}
