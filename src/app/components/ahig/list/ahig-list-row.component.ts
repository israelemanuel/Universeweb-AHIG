import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';

/**
 * AHIG List Row — linha de `ahig-list`.
 *
 * Host: `role="listitem"` (o elemento hospedeiro de um componente Angular não
 * pode ser um `<li>`, então a semântica é por role). O conteúdo interno só é
 * focável quando `interactive`: nesse caso a superfície recebe
 * `role="button"`, `tabindex="0"`, `aria-pressed` e ativação por
 * `Enter`/`Espaço`; caso contrário permanece um contêiner sem tab stop.
 *
 * Slots por atributo:
 *  - `[ahigListLeading]` — ícone/avatar à esquerda;
 *  - conteúdo padrão     — texto e metadados;
 *  - `[ahigListTrailing]`— metadados/ações à direita.
 *
 * A superfície usa `surface-capsule` quando selecionada (`selected`), o que
 * desenha o realce em Liquid Glass; nos demais estados o material fica
 * desligado e o fundo é neutro.
 */
@Component({
  selector: 'ahig-list-row',
  imports: [LiquidGlassDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'listitem',
    '[class.ahig-list-row--selected]': 'selected()',
    '[class.ahig-list-row--disabled]': 'disabled()',
    '[class.ahig-list-row--interactive]': 'interactive()',
    '[attr.aria-label]': 'hostAriaLabel()',
  },
  template: `
    <span class="ahig-list-row__divider" aria-hidden="true"></span>

    <div
      class="ahig-list-row__surface"
      [class.ahig-list-row__surface--interactive]="interactive()"
      [class.ahig-list-row__surface--selected]="selected()"
      [class.ahig-list-row__surface--disabled]="disabled()"
      [attr.role]="interactive() ? 'button' : null"
      [attr.tabindex]="focusable() ? 0 : null"
      [attr.aria-label]="surfaceAriaLabel()"
      [attr.aria-pressed]="interactive() ? selected() : null"
      [attr.aria-disabled]="interactive() && disabled() ? 'true' : null"
      [ahigGlassDisabled]="!selected()"
      (click)="onClick($event)"
      (keydown)="onKeydown($event)"
      ahigGlass="surface-capsule"
    >
      <div class="ahig-list-row__leading"><ng-content select="[ahigListLeading]" /></div>
      <div class="ahig-list-row__content"><ng-content /></div>
      <div class="ahig-list-row__trailing"><ng-content select="[ahigListTrailing]" /></div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      min-width: 0;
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

    .ahig-list-row__divider {
      display: block;
      height: 1px;
      margin-inline: var(--ahig-space-2);
      background-color: var(--ahig-list-divider, transparent);
    }

    :host(:first-child) .ahig-list-row__divider,
    :host(.ahig-list-row--selected) .ahig-list-row__divider {
      display: none;
    }

    .ahig-list-row__surface {
      display: flex;
      align-items: center;
      gap: var(--ahig-list-row-gap, var(--ahig-space-3));
      width: 100%;
      min-width: 0;
      min-height: var(--ahig-list-row-min-height, var(--ahig-control-height-regular));
      padding-block: var(--ahig-list-row-padding-block, var(--ahig-space-2));
      padding-inline: var(--ahig-pad-control);
      background-color: transparent;
      color: var(--ahig-label-primary);
      font-family: var(--ahig-font-sans);
      font-size: var(--ahig-list-row-font-size, var(--ahig-font-size-subhead));
      line-height: var(--ahig-list-row-line-height, var(--ahig-line-height-subhead));
      text-align: start;
      -webkit-tap-highlight-color: transparent;
      transition:
        background-color var(--ahig-duration-fast) var(--ahig-ease-out),
        border-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-list-row__surface--interactive {
      cursor: pointer;
    }

    .ahig-list-row__surface--interactive:not(.ahig-list-row__surface--disabled):not(
        .ahig-list-row__surface--selected
      ):hover {
      background-color: var(--ahig-fill-quaternary);
    }

    .ahig-list-row__surface--interactive:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: -2px;
    }

    .ahig-list-row__surface--selected {
      background-color: color-mix(in srgb, var(--ahig-accent) 14%, var(--ahig-glass-tint));
      border-color: color-mix(in srgb, var(--ahig-accent) 30%, var(--ahig-glass-rim-color));
    }

    .ahig-list-row__surface--disabled {
      opacity: var(--ahig-opacity-disabled);
      cursor: default;
    }

    .ahig-list-row__leading,
    .ahig-list-row__trailing {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      gap: var(--ahig-space-1);
      min-width: 0;
    }

    .ahig-list-row__leading:empty,
    .ahig-list-row__trailing:empty {
      display: none;
    }

    .ahig-list-row__content {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      gap: var(--ahig-space-1);
      min-width: 0;
    }

    @media (pointer: coarse) {
      .ahig-list-row__surface {
        min-height: var(--ahig-touch-target);
      }
    }
  `,
})
export class AhigListRowComponent {
  readonly selected = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly interactive = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | null>(null);

  readonly pressed = output<void>();

  protected readonly focusable = computed(() => this.interactive() && !this.disabled());

  /** Em linha interativa o nome vai para o botão; fora disso, para o listitem. */
  protected readonly surfaceAriaLabel = computed(() =>
    this.interactive() ? this.ariaLabel() || null : null,
  );

  protected readonly hostAriaLabel = computed(() => {
    const label = this.ariaLabel() || null;

    return this.interactive() ? null : label;
  });

  protected onClick(event: MouseEvent): void {
    if (!this.interactive() || this.disabled()) {
      return;
    }

    const surface = event.currentTarget as HTMLElement;
    const target = event.target as HTMLElement | null;
    const nested = target?.closest?.('button, a[href], input, select, textarea, [role="button"]');

    // Cliques em controles projetados (ex.: ação no slot trailing) não ativam a linha.
    if (nested && nested !== surface) {
      return;
    }

    this.activate();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.interactive() || this.disabled() || event.target !== event.currentTarget) {
      return;
    }

    if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') {
      return;
    }

    // Impede a ativação nativa duplicada (quando a superfície for um botão real).
    event.preventDefault();
    this.activate();
  }

  private activate(): void {
    this.selected.update((value) => !value);
    this.pressed.emit();
  }
}
