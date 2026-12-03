import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import {
  AHIG_MOTION_LEVELS,
  type AhigMotionLevel,
} from '../../../core/glass/glass-preferences.service';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigIconComponent } from '../icon/ahig-icon.component';
import { AhigPopoverComponent } from '../popover/ahig-popover.component';
import { AhigPopoverTriggerDirective } from '../popover/ahig-popover-trigger.directive';
import { AhigSliderComponent } from '../slider/ahig-slider.component';

/**
 * `ahig-motion-level` — seletor de grau de movimento (0–2).
 *
 * Dropdown em CDK Overlay (`ahig-popover`) com slider de três paradas:
 * 0 = nenhum, 1 = mínimo (controles/overlays/player/textos/abas/drawers),
 * 2 = máximo (tudo, inclusive cards).
 */
@Component({
  selector: 'ahig-motion-level',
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
      class="ahig-motion-level__trigger"
      ahigGlass="button-pill"
      ahigSpotlight
      [ahigSpotlightRadius]="140"
      [ahigPopoverTriggerFor]="motionPanel"
      [attr.aria-label]="ariaLabel() + ': ' + current().label"
    >
      <ahig-icon name="motion" [size]="14" />
      <span class="ahig-motion-level__value">{{ current().label }}</span>
      <ahig-icon name="chevron-down" [size]="12" />
    </button>

    <ahig-popover #motionPanel [ariaLabel]="ariaLabel()">
      <div class="ahig-motion-level__panel">
        <header class="ahig-motion-level__head">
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

        <div class="ahig-motion-level__options" role="radiogroup" [attr.aria-label]="ariaLabel()">
          @for (level of levels; track level.value) {
            <button
              type="button"
              class="ahig-motion-level__option"
              [class.ahig-motion-level__option--active]="value() === level.value"
              [attr.role]="'radio'"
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

    .ahig-motion-level__trigger {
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

    .ahig-motion-level__trigger:hover,
    .ahig-motion-level__trigger:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    .ahig-motion-level__value {
      min-width: 4.5ch;
    }

    .ahig-motion-level__panel {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-3);
      width: min(300px, 82vw);
    }

    .ahig-motion-level__head {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-1);
    }

    .ahig-motion-level__head strong {
      font-size: var(--ahig-font-size-subhead);
    }

    .ahig-motion-level__head span {
      font-size: var(--ahig-font-size-caption1);
      line-height: var(--ahig-line-height-caption1);
      color: var(--ahig-label-secondary);
    }

    .ahig-motion-level__options {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-1);
    }

    .ahig-motion-level__option {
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

    .ahig-motion-level__option strong {
      font-size: var(--ahig-font-size-footnote);
    }

    .ahig-motion-level__option span {
      font-size: var(--ahig-font-size-caption1);
      color: var(--ahig-label-secondary);
    }

    .ahig-motion-level__option:hover,
    .ahig-motion-level__option:focus-visible {
      background: var(--ahig-fill-quaternary);
      outline: none;
    }

    .ahig-motion-level__option--active {
      border-color: var(--ahig-accent);
      background: var(--ahig-accent-soft);
    }
  `,
})
export class AhigMotionLevelComponent {
  readonly levels = AHIG_MOTION_LEVELS;
  readonly ariaLabel = input<string>('Grau de movimento');
  readonly value = model<AhigMotionLevel>(2);

  readonly current = computed(
    () =>
      this.levels.find((level) => level.value === this.value()) ??
      this.levels[this.levels.length - 1],
  );

  setLevel(value: number): void {
    const next = Math.min(2, Math.max(0, Math.trunc(value))) as AhigMotionLevel;
    this.value.set(next);
  }
}
