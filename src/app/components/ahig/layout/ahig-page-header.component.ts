import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';

/**
 * AHIG Page Header — cabeçalho estrutural Flex-First com `eyebrow`, título,
 * subtítulo e slot para ações contextuais à direita.
 */
@Component({
  selector: 'ahig-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="ahig-ph" [class.ahig-ph--bordered]="bordered()">
      <div class="ahig-ph__copy">
        @if (eyebrow()) {
          <p class="ahig-ph__eyebrow">{{ eyebrow() }}</p>
        }
        <h1 class="ahig-ph__title">{{ title() }}</h1>
        @if (subtitle()) {
          <p class="ahig-ph__subtitle">{{ subtitle() }}</p>
        }
      </div>

      <div class="ahig-ph__actions">
        <ng-content />
      </div>
    </header>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }
    h1, p { margin: 0; }

    .ahig-ph {
      display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between;
      gap: var(--ahig-gap-group); padding-bottom: var(--ahig-space-4);
    }

    .ahig-ph--bordered { border-bottom: 1px solid var(--ahig-separator); }
    .ahig-ph__copy { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1 1 260px; }

    .ahig-ph__eyebrow {
      font-size: var(--ahig-font-size-caption2); font-weight: var(--ahig-font-weight-semibold);
      text-transform: uppercase; letter-spacing: var(--ahig-tracking-wide); color: var(--ahig-accent);
    }

    .ahig-ph__title {
      font-size: var(--ahig-font-size-title1); line-height: var(--ahig-line-height-title1);
      font-weight: var(--ahig-font-weight-bold); letter-spacing: var(--ahig-tracking-tight);
    }

    .ahig-ph__subtitle {
      max-width: 60ch; font-size: var(--ahig-font-size-subhead);
      line-height: var(--ahig-line-height-subhead); color: var(--ahig-label-secondary);
    }

    .ahig-ph__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ahig-gap-tight); flex: 0 0 auto; }
  `,
})
export class AhigPageHeaderComponent {
  readonly title = input.required<string>();
  readonly eyebrow = input<string>('');
  readonly subtitle = input<string>('');
  readonly bordered = input(true, { transform: booleanAttribute });
}
