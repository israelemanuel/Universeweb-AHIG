import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  computed,
  input,
  model,
  output,
  viewChildren,
} from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigIconComponent } from '../icon/ahig-icon.component';

/** Uma etapa do `ahig-stepper`. */
export interface AhigStep {
  readonly label: string;
  readonly description?: string;
  readonly disabled?: boolean;
}

/**
 * AHIG Stepper — indicador de etapas navegável com `active` two-way.
 *
 * Contrato público:
 *  - `steps`: etapas com `label`, `description` opcional e `disabled` opcional;
 *  - `active`: índice da etapa atual (`model<number>`);
 *  - `orientation`: `horizontal` (padrão) ou `vertical`;
 *  - `ariaLabel`: nome acessível da lista;
 *  - teclado: setas, `Home`/`End`; roving `tabindex` (um único tab stop);
 *  - `aria-current="step"` marca a etapa atual; itens desabilitados são pulados;
 *  - vidro: preset `surface-card`; alvo de toque ≥ 44px em `pointer: coarse`.
 */
@Component({
  selector: 'ahig-stepper',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, AhigIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ahig-stepper" [class.ahig-stepper--vertical]="orientation() === 'vertical'">
      <ol
        class="ahig-stepper__list"
        role="list"
        [attr.aria-label]="ariaLabel()"
        ahigGlass="surface-card"
        ahigSpotlight
        [ahigSpotlightRadius]="220"
      >
        @for (step of steps(); track $index) {
          <li class="ahig-stepper__item">
            <button
              #stepBtn
              type="button"
              class="ahig-stepper__step"
              [class.ahig-stepper__step--current]="$index === active()"
              [class.ahig-stepper__step--done]="$index < active()"
              [class.ahig-stepper__step--disabled]="step.disabled === true"
              [attr.aria-current]="$index === active() ? 'step' : null"
              [tabindex]="tabIndexFor($index)"
              [disabled]="step.disabled === true"
              (click)="select($index)"
              (keydown)="onKeyDown($event, $index)"
            >
              <span class="ahig-stepper__marker" aria-hidden="true">
                @if ($index < active()) {
                  <ahig-icon name="check" [size]="14" />
                } @else {
                  <span class="ahig-stepper__number">{{ $index + 1 }}</span>
                }
              </span>

              <span class="ahig-stepper__copy">
                <span class="ahig-stepper__label">{{ step.label }}</span>
                @if (step.description) {
                  <span class="ahig-stepper__desc">{{ step.description }}</span>
                }
              </span>
            </button>
          </li>
        }
      </ol>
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

    .ahig-stepper {
      display: block;
      min-width: 0;
    }

    .ahig-stepper__list {
      display: flex;
      flex-direction: row;
      flex-wrap: wrap;
      align-items: stretch;
      gap: var(--ahig-gap-tight);
      min-width: 0;
      margin: 0;
      padding: var(--ahig-pad-compact);
      border-radius: var(--ahig-radius-card);
      list-style: none;
    }

    .ahig-stepper--vertical .ahig-stepper__list {
      flex-direction: column;
      flex-wrap: nowrap;
      align-items: stretch;
    }

    .ahig-stepper__item {
      display: flex;
      flex: 1 1 auto;
      min-width: 0;
      list-style: none;
    }

    .ahig-stepper--vertical .ahig-stepper__item {
      flex: 0 0 auto;
    }

    .ahig-stepper__step {
      display: flex;
      flex: 1 1 auto;
      align-items: center;
      gap: var(--ahig-gap-tight);
      min-width: 0;
      min-height: var(--ahig-control-height-regular);
      padding: var(--ahig-space-1) var(--ahig-space-2);
      border: 1px solid transparent;
      border-radius: var(--ahig-radius-sm);
      background: transparent;
      color: var(--ahig-label-primary);
      font: inherit;
      font-family: var(--ahig-font-sans);
      text-align: start;
      cursor: pointer;
      transition:
        background-color var(--ahig-duration-fast) var(--ahig-ease-out),
        border-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .ahig-stepper__step {
        min-height: var(--ahig-touch-target);
        min-width: var(--ahig-touch-target);
      }
    }

    .ahig-stepper__step:hover:not(:disabled) {
      background-color: var(--ahig-fill-quaternary);
    }

    .ahig-stepper__step:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    .ahig-stepper__step--current {
      background-color: var(--ahig-accent-soft);
      border-color: var(--ahig-accent);
    }

    .ahig-stepper__step--disabled {
      opacity: var(--ahig-opacity-disabled);
      cursor: not-allowed;
    }

    .ahig-stepper__marker {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      width: 28px;
      height: 28px;
      border: 1px solid var(--ahig-separator);
      border-radius: var(--ahig-radius-circle);
      background-color: var(--ahig-fill-quaternary);
      color: var(--ahig-label-primary);
      line-height: 1;
    }

    .ahig-stepper__number {
      font-size: var(--ahig-font-size-caption1);
      font-weight: var(--ahig-font-weight-semibold);
    }

    .ahig-stepper__step--done .ahig-stepper__marker {
      border-color: var(--ahig-accent);
      background-color: var(--ahig-accent-soft);
      color: var(--ahig-accent);
    }

    .ahig-stepper__step--current .ahig-stepper__marker {
      border-color: var(--ahig-accent);
      background-color: var(--ahig-accent);
      color: var(--ahig-label-on-accent);
    }

    .ahig-stepper__copy {
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
    }

    .ahig-stepper__label {
      font-size: var(--ahig-font-size-subhead);
      line-height: var(--ahig-line-height-subhead);
      font-weight: var(--ahig-font-weight-medium);
      overflow-wrap: anywhere;
    }

    .ahig-stepper__desc {
      font-size: var(--ahig-font-size-caption1);
      line-height: var(--ahig-line-height-caption1);
      color: var(--ahig-label-secondary);
      overflow-wrap: anywhere;
    }
  `,
})
export class AhigStepperComponent {
  private readonly stepButtons = viewChildren<ElementRef<HTMLButtonElement>>('stepBtn');

  readonly steps = input<readonly AhigStep[]>([]);
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  readonly ariaLabel = input<string>('Etapas');

  readonly active = model<number>(0);

  /** Emitido quando o usuário muda a etapa (clique ou teclado). */
  readonly stepChange = output<number>();

  protected readonly currentFocusIndex = computed(() => {
    const steps = this.steps();
    const active = this.active();
    if (steps[active] && steps[active]?.disabled !== true) {
      return active;
    }
    return steps.findIndex((step) => step.disabled !== true);
  });

  protected tabIndexFor(index: number): number {
    const step = this.steps()[index];
    if (!step || step.disabled === true) {
      return -1;
    }
    return index === this.currentFocusIndex() ? 0 : -1;
  }

  protected select(index: number): void {
    const step = this.steps()[index];
    if (!step || step.disabled === true || this.active() === index) {
      return;
    }

    this.active.set(index);
    this.stepChange.emit(index);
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

    const enabled = this.steps()
      .map((step, stepIndex) => ({ step, index: stepIndex }))
      .filter((entry) => entry.step.disabled !== true);

    if (enabled.length === 0) {
      return;
    }

    event.preventDefault();

    const current = enabled.findIndex((entry) => entry.index === index);
    let targetPosition: number;

    if (key === 'Home') {
      targetPosition = 0;
    } else if (key === 'End') {
      targetPosition = enabled.length - 1;
    } else if (key === 'ArrowRight' || key === 'ArrowDown') {
      targetPosition = current < 0 ? 0 : (current + 1) % enabled.length;
    } else {
      targetPosition =
        current < 0 ? enabled.length - 1 : (current - 1 + enabled.length) % enabled.length;
    }

    const target = enabled[targetPosition];
    if (!target) {
      return;
    }

    this.select(target.index);
    this.stepButtons()[target.index]?.nativeElement.focus();
  }
}
