import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  computed,
  input,
  model,
  viewChildren,
} from '@angular/core';

/** Uma cor do `ahig-color-well`. */
export interface AhigColorWellColor {
  readonly value: string;
  readonly label: string;
}

/**
 * AHIG Color Well — seletor de cor em swatches.
 *
 * Contrato público:
 *  - `colors`: cores com `value` (cor CSS, usada só como dado) e `label`;
 *  - `value`: cor selecionada (`model<string>`);
 *  - `columns`: número de colunas do grid (mínimo 1);
 *  - `ariaLabel`: nome acessível do `radiogroup`;
 *  - teclado: setas, `Home`/`End`, roving `tabindex`; setas selecionam;
 *  - cada swatch é um `role="radio"` com `aria-checked`; a amostra usa
 *    `background-color` inline (a cor é dado) e o anel de seleção usa tokens;
 *  - alvo de toque ≥ 44px em `pointer: coarse`.
 */
@Component({
  selector: 'ahig-color-well',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-color-well"
      role="radiogroup"
      [attr.aria-label]="ariaLabel()"
      [style.grid-template-columns]="gridTemplate()"
    >
      @for (color of colors(); track color.value) {
        <button
          #swatch
          type="button"
          role="radio"
          class="ahig-color-well__radio"
          [class.ahig-color-well__radio--selected]="value() === color.value"
          [attr.aria-checked]="value() === color.value"
          [tabindex]="tabIndexFor($index)"
          (click)="select($index)"
          (keydown)="onKeyDown($event, $index)"
        >
          <span
            class="ahig-color-well__swatch"
            [style.background-color]="color.value"
            aria-hidden="true"
          ></span>
          <span class="ahig-color-well__label">{{ color.label }}</span>
        </button>
      }
    </div>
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

    .ahig-color-well {
      display: grid;
      gap: var(--ahig-gap-tight);
      min-width: 0;
    }

    .ahig-color-well__radio {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--ahig-space-1);
      min-width: 0;
      min-height: var(--ahig-control-height-regular);
      padding: var(--ahig-space-1);
      border: 1px solid transparent;
      border-radius: var(--ahig-radius-sm);
      background: transparent;
      color: var(--ahig-label-primary);
      font: inherit;
      font-family: var(--ahig-font-sans);
      cursor: pointer;
      transition:
        background-color var(--ahig-duration-fast) var(--ahig-ease-out),
        border-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .ahig-color-well__radio {
        min-width: var(--ahig-touch-target);
        min-height: var(--ahig-touch-target);
      }
    }

    .ahig-color-well__radio:hover {
      background-color: var(--ahig-fill-quaternary);
    }

    .ahig-color-well__radio:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    .ahig-color-well__radio--selected {
      background-color: var(--ahig-accent-soft);
      border-color: var(--ahig-accent);
    }

    .ahig-color-well__swatch {
      display: block;
      width: 32px;
      height: 32px;
      flex: 0 0 auto;
      border: 1px solid color-mix(in srgb, var(--ahig-label-primary) 22%, transparent);
      border-radius: var(--ahig-radius-circle);
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ahig-label-on-accent) 55%, transparent);
      transition: box-shadow var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-color-well__radio--selected .ahig-color-well__swatch {
      box-shadow:
        0 0 0 2px var(--ahig-surface-solid),
        0 0 0 4px var(--ahig-accent),
        inset 0 0 0 1px color-mix(in srgb, var(--ahig-label-on-accent) 55%, transparent);
    }

    .ahig-color-well__label {
      max-width: 100%;
      font-size: var(--ahig-font-size-caption1);
      line-height: var(--ahig-line-height-caption1);
      color: var(--ahig-label-primary);
      text-align: center;
      overflow-wrap: anywhere;
    }
  `,
})
export class AhigColorWellComponent {
  private readonly swatches = viewChildren<ElementRef<HTMLButtonElement>>('swatch');

  readonly colors = input<readonly AhigColorWellColor[]>([]);
  readonly columns = input<number>(4);
  readonly ariaLabel = input<string>('Cores');

  readonly value = model<string>('');

  protected readonly gridTemplate = computed(() => {
    const raw = this.columns();
    const columns = Number.isFinite(raw) ? Math.max(1, Math.floor(raw)) : 1;
    return `repeat(${columns}, minmax(0, 1fr))`;
  });

  private readonly tabStopIndex = computed(() => {
    const colors = this.colors();
    const selected = colors.findIndex((color) => color.value === this.value());
    return selected >= 0 ? selected : 0;
  });

  protected tabIndexFor(index: number): number {
    return index === this.tabStopIndex() ? 0 : -1;
  }

  protected select(index: number): void {
    const color = this.colors()[index];
    if (!color || this.value() === color.value) {
      return;
    }

    this.value.set(color.value);
  }

  protected onKeyDown(event: KeyboardEvent, index: number): void {
    const key = event.key;
    if (
      key !== 'ArrowRight' &&
      key !== 'ArrowLeft' &&
      key !== 'ArrowDown' &&
      key !== 'ArrowUp' &&
      key !== 'Home' &&
      key !== 'End'
    ) {
      return;
    }

    const colors = this.colors();
    if (colors.length === 0) {
      return;
    }

    event.preventDefault();

    const columns = Number.isFinite(this.columns()) ? Math.max(1, Math.floor(this.columns())) : 1;

    let next = index;

    if (key === 'ArrowRight') {
      next = (index + 1) % colors.length;
    } else if (key === 'ArrowLeft') {
      next = (index - 1 + colors.length) % colors.length;
    } else if (key === 'ArrowDown') {
      next = (index + columns) % colors.length;
    } else if (key === 'ArrowUp') {
      next = (((index - columns) % colors.length) + colors.length) % colors.length;
    } else if (key === 'Home') {
      next = 0;
    } else {
      next = colors.length - 1;
    }

    this.select(next);
    this.swatches()[next]?.nativeElement.focus();
  }
}
