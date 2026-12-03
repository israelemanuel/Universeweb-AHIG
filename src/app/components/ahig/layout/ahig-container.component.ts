import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';

export type AhigContainerMaxWidth =
  | 'default'
  | 'wide'
  | 'narrow'
  | 'compact'
  | 'reading'
  | 'form-wide'
  | 'form'
  | 'card'
  | 'full';

export type AhigContainerPadding = 'none' | 'sm' | 'md' | 'lg';

const MAX_WIDTH_CSS: Readonly<Record<AhigContainerMaxWidth, string>> = {
  default: '80rem',
  wide: '88rem',
  narrow: '64rem',
  compact: '56rem',
  reading: '48rem',
  'form-wide': '42rem',
  form: '36rem',
  card: '28rem',
  full: 'none',
};

const PADDING_CSS: Readonly<Record<AhigContainerPadding, string>> = {
  none: '0',
  sm: 'var(--ahig-space-3)',
  md: 'var(--ahig-space-4)',
  lg: 'var(--ahig-space-6)',
};

/**
 * AHIG Container — recipiente responsivo Flex-First com `maxWidth` e espaçamento semântico.
 */
@Component({
  selector: 'ahig-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-container"
      [style.max-width]="resolvedMaxWidth()"
      [style.padding-inline]="resolvedPadding()"
    >
      <ng-content />
    </div>
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }

    .ahig-container {
      display: flex; flex-direction: column; width: 100%; min-width: 0;
      margin-inline: auto; gap: var(--ahig-gap-section);
    }
  `,
})
export class AhigContainerComponent {
  readonly maxWidth = input<AhigContainerMaxWidth>('default');
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly padding = input<AhigContainerPadding>('md');

  protected readonly resolvedMaxWidth = computed(() =>
    this.fullWidth() ? 'none' : (MAX_WIDTH_CSS[this.maxWidth()] ?? MAX_WIDTH_CSS.default),
  );

  protected readonly resolvedPadding = computed(
    () => PADDING_CSS[this.padding()] ?? PADDING_CSS.md,
  );
}
