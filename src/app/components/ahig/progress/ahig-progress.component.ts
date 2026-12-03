import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

@Component({
  selector: 'ahig-progress',
  imports: [LiquidGlassDirective, SpotlightBorderDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (mode() === 'linear') {
      <div
        class="ahig-progress-linear"
        role="progressbar"
        [attr.aria-valuemin]="0"
        [attr.aria-valuemax]="100"
        [attr.aria-valuenow]="indeterminate() ? null : clampedValue()"
        [attr.aria-label]="ariaLabel()"
        ahigGlass="surface-capsule"
        ahigSpotlight
        [ahigSpotlightRadius]="180"
      >
        <div
          class="ahig-progress-linear__fill"
          [class.ahig-progress-linear__fill--indeterminate]="indeterminate()"
          [style.transform]="indeterminate() ? null : 'scaleX(' + clampedValue() / 100 + ')'"
        ></div>
      </div>
    } @else {
      <div
        class="ahig-progress-circular"
        role="progressbar"
        [attr.aria-valuemin]="0"
        [attr.aria-valuemax]="100"
        [attr.aria-valuenow]="indeterminate() ? null : clampedValue()"
        [attr.aria-label]="ariaLabel()"
      >
        <svg viewBox="0 0 36 36" class="ahig-progress-circular__svg" [class.is-indeterminate]="indeterminate()">
          <circle class="ahig-progress-circular__track" cx="18" cy="18" r="14" />
          <circle
            class="ahig-progress-circular__arc"
            cx="18"
            cy="18"
            r="14"
            [attr.stroke-dasharray]="circumference"
            [attr.stroke-dashoffset]="indeterminate() ? circumference * 0.72 : dashOffset()"
          />
        </svg>
      </div>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      width: 100%;
    }

    .ahig-progress-linear {
      position: relative;
      width: 100%;
      height: 8px;
      min-height: 8px;
      border-radius: var(--ahig-radius-pill);
      overflow: hidden;
    }

    .ahig-progress-linear__fill {
      position: absolute;
      inset: 0;
      transform-origin: left center;
      background: linear-gradient(
        90deg,
        var(--ahig-accent),
        color-mix(in srgb, var(--ahig-accent) 70%, var(--ahig-glass-highlight))
      );
      border-radius: inherit;
      transition: transform var(--ahig-duration-base) var(--ahig-ease-out);
    }

    .ahig-progress-linear__fill--indeterminate {
      width: 45%;
      animation: ahig-indeterminate-slide 1.2s var(--ahig-ease-in-out) infinite;
    }

    @keyframes ahig-indeterminate-slide {
      0% {
        transform: translate3d(-110%, 0, 0);
      }
      100% {
        transform: translate3d(240%, 0, 0);
      }
    }

    .ahig-progress-circular {
      display: inline-flex;
      width: 28px;
      height: 28px;
    }

    .ahig-progress-circular__svg {
      width: 100%;
      height: 100%;
      transform: rotate(-90deg);
    }

    .ahig-progress-circular__svg.is-indeterminate {
      animation: ahig-circular-spin 900ms linear infinite;
    }

    @keyframes ahig-circular-spin {
      to {
        transform: rotate(270deg);
      }
    }

    .ahig-progress-circular__track {
      fill: none;
      stroke: var(--ahig-fill-secondary);
      stroke-width: 3.5;
    }

    .ahig-progress-circular__arc {
      fill: none;
      stroke: var(--ahig-accent);
      stroke-width: 3.5;
      stroke-linecap: round;
      transition: stroke-dashoffset var(--ahig-duration-base) var(--ahig-ease-out);
    }
  `,
})
export class AhigProgressComponent {
  readonly mode = input<'linear' | 'circular'>('linear');
  readonly value = input<number>(0);
  readonly indeterminate = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>('Progresso');

  readonly circumference = 2 * Math.PI * 14;
  protected readonly clampedValue = computed(() => Math.min(100, Math.max(0, this.value())));
  protected readonly dashOffset = computed(() => {
    const ratio = this.clampedValue() / 100;
    return this.circumference * (1 - ratio);
  });
}
