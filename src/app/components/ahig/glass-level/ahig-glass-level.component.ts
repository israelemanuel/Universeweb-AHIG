import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import {
  AHIG_GLASS_LEVELS,
  type AhigGlassLevel,
} from '../../../core/glass/glass-preferences.service';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigIconComponent } from '../icon/ahig-icon.component';
import { AhigPopoverComponent } from '../popover/ahig-popover.component';
import { AhigPopoverTriggerDirective } from '../popover/ahig-popover-trigger.directive';
import { AhigSliderComponent } from '../slider/ahig-slider.component';

/**
 * `ahig-glass-level` — seletor de grau do efeito de vidro (0–2).
 *
 * 0 = flat, 1 = seletivo (cards só com blur), 2 = completo.
 */
@Component({
  selector: 'ahig-glass-level',
  imports: [
    LiquidGlassDirective,
    SpotlightBorderDirective,
    AhigIconComponent,
    AhigPopoverComponent,
    AhigPopoverTriggerDirective,
    AhigSliderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="ahig-glass-level__trigger"
      ahigGlass="button-pill"
      ahigSpotlight
      [ahigSpotlightRadius]="140"
      [ahigPopoverTriggerFor]="glassPanel"
      [attr.aria-label]="ariaLabel() + ': ' + current().label"
    >
      <ahig-icon name="layers" [size]="14" />
      <span class="ahig-glass-level__value">{{ current().label }}</span>
      <ahig-icon name="chevron-down" [size]="12" />
    </button>

    <ahig-popover #glassPanel [ariaLabel]="ariaLabel()">
      <div class="ahig-glass-level__panel">
        <header class="ahig-glass-level__head">
          <strong>{{ ariaLabel() }}</strong>
          <span>{{ current().description }}</span>
        </header>

        <ahig-slider
          label="Intensidade"
          unit=" / 2"
          [min]="0"
          [max]="2"
          [step]="1"
          [value]="value()"
          (valueChange)="setLevel($event)"
        />

        <div class="ahig-glass-level__options" role="radiogroup" [attr.aria-label]="ariaLabel()">
          @for (level of levels; track level.value) {
            <button
              type="button"
              class="ahig-glass-level__option"
              [class.ahig-glass-level__option--active]="value() === level.value"
              role="radio"
              [attr.aria-checked]="value() === level.value"
              (click)="setLevel(level.value)"
            >
              <strong>{{ level.value }} · {{ level.label }}</strong>
              <span>{{ level.description }}</span>
            </button>
          }
        </div>
      </div>
    </ahig-popover>
  `,
  styles: `
    :host {
      display: inline-flex;
      max-width: 100%;
      font-family: var(--ahig-font-sans);
      color: var(--ahig-label-primary);
    }

    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-glass-level__trigger {
      display: inline-flex;
      align-items: center;
      gap: var(--ahig-space-1);
      min-height: var(--ahig-touch-target);
      padding-inline: var(--ahig-space-3);
      border-radius: var(--ahig-radius-pill);
      color: var(--ahig-label-primary);
      font: inherit;
      font-size: var(--ahig-font-size-footnote);
      font-weight: var(--ahig-font-weight-semibold);
      cursor: pointer;
    }

    .ahig-glass-level__trigger:hover,
    .ahig-glass-level__trigger:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    .ahig-glass-level__value {
      min-width: 5ch;
    }

    .ahig-glass-level__panel {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-3);
      width: min(310px, 82vw);
    }

    .ahig-glass-level__head {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-1);
    }

    .ahig-glass-level__head strong {
      font-size: var(--ahig-font-size-subhead);
    }

    .ahig-glass-level__head span {
      font-size: var(--ahig-font-size-caption1);
      line-height: var(--ahig-line-height-caption1);
      color: var(--ahig-label-secondary);
    }

    .ahig-glass-level__options {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-1);
    }

    .ahig-glass-level__option {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
      width: 100%;
      min-height: var(--ahig-touch-target);
      padding: var(--ahig-space-1) var(--ahig-space-2);
      border: 1px solid transparent;
      border-radius: var(--ahig-radius-sm);
      background: transparent;
      color: var(--ahig-label-primary);
      font: inherit;
      text-align: start;
      cursor: pointer;
    }

    .ahig-glass-level__option strong {
      font-size: var(--ahig-font-size-footnote);
    }

    .ahig-glass-level__option span {
      font-size: var(--ahig-font-size-caption1);
      color: var(--ahig-label-secondary);
    }

    .ahig-glass-level__option:hover,
    .ahig-glass-level__option:focus-visible {
      background: var(--ahig-fill-quaternary);
      outline: none;
    }

    .ahig-glass-level__option--active {
      border-color: var(--ahig-accent);
      background: var(--ahig-accent-soft);
    }
  `,
})
export class AhigGlassLevelComponent {
  readonly levels = AHIG_GLASS_LEVELS;
  readonly ariaLabel = input<string>('Grau de vidro');
  readonly value = model<AhigGlassLevel>(1);

  readonly current = computed(
    () =>
      this.levels.find((level) => level.value === this.value()) ??
      this.levels[this.levels.length - 1],
  );

  setLevel(value: number): void {
    const next = Math.min(2, Math.max(0, Math.trunc(value))) as AhigGlassLevel;
    this.value.set(next);
  }
}
