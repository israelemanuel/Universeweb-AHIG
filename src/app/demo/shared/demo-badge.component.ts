import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Selo visual de “DEMO” exibido apenas nas páginas de demonstração.
 *
 * Não faz parte da biblioteca: vive em `demo/shared` e não é exportado no
 * `public-api.ts`. Serve para que ninguém confunda as telas com produto.
 */
@Component({
  selector: 'ahig-demo-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ahig-demo-badge" role="note" [attr.aria-label]="label()">
      <span class="ahig-demo-badge__dot" aria-hidden="true"></span>
      {{ text() }}
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: 0 0 auto;
    }

    .ahig-demo-badge {
      display: inline-flex;
      align-items: center;
      gap: var(--ahig-space-1);
      padding: 2px var(--ahig-space-2);
      border: 1px solid color-mix(in srgb, var(--ahig-warning) 48%, transparent);
      border-radius: var(--ahig-radius-pill);
      background-color: color-mix(in srgb, var(--ahig-warning) 14%, transparent);
      color: var(--ahig-label-primary);
      font-size: var(--ahig-font-size-caption2);
      font-weight: var(--ahig-font-weight-semibold);
      line-height: 1.2;
      letter-spacing: var(--ahig-tracking-wide);
      text-transform: uppercase;
      white-space: nowrap;
    }

    .ahig-demo-badge__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background-color: var(--ahig-warning);
    }
  `,
})
export class AhigDemoBadgeComponent {
  /** Texto curto exibido (ex.: “Demo”, “Ferramenta”). */
  readonly text = input<string>('Demo');

  /** Nome acessível do selo. */
  readonly label = input<string>('Página de demonstração da biblioteca AHIG');
}
