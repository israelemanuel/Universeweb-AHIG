import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ElasticGlassDirective } from '../../../core/glass/elastic-glass.directive';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

export type AhigBadgeTone = 'accent' | 'neutral' | 'success' | 'warning' | 'destructive';

@Component({
  selector: 'ahig-badge',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, ElasticGlassDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ahig-badge"
      [class.ahig-badge--accent]="tone() === 'accent'"
      [class.ahig-badge--neutral]="tone() === 'neutral'"
      [class.ahig-badge--success]="tone() === 'success'"
      [class.ahig-badge--warning]="tone() === 'warning'"
      [class.ahig-badge--destructive]="tone() === 'destructive'"
      ahigGlass="surface-capsule"
      ahigSpotlight
      [ahigSpotlightRadius]="120"
      [ahigElastic]="0.12"
      [ahigElasticMaxOffset]="4"
    >
      <ng-content />
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: 0 0 auto;
    }

    .ahig-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      min-height: 24px;
      padding-inline: var(--ahig-space-2);
      padding-block: 2px;
      border-radius: var(--ahig-radius-pill);
      font-size: var(--ahig-font-size-caption1);
      font-weight: var(--ahig-font-weight-semibold);
      line-height: 1;
      letter-spacing: var(--ahig-tracking-wide);
      white-space: nowrap;
    }

    .ahig-badge--accent {
      color: var(--ahig-accent);
      background-color: color-mix(in srgb, var(--ahig-accent) 16%, var(--ahig-glass-tint));
      border-color: color-mix(in srgb, var(--ahig-accent) 32%, transparent);
    }

    .ahig-badge--neutral {
      color: var(--ahig-label-secondary);
      background-color: color-mix(in srgb, var(--ahig-surface-elevated-solid) 76%, var(--ahig-fill-tertiary));
      border-color: color-mix(in srgb, var(--ahig-separator) 65%, transparent);
    }

    .ahig-badge--success {
      color: var(--ahig-success);
      background-color: color-mix(in srgb, var(--ahig-success) 16%, var(--ahig-glass-tint));
      border-color: color-mix(in srgb, var(--ahig-success) 32%, transparent);
    }

    .ahig-badge--warning {
      color: var(--ahig-warning);
      background-color: color-mix(in srgb, var(--ahig-warning) 16%, var(--ahig-glass-tint));
      border-color: color-mix(in srgb, var(--ahig-warning) 32%, transparent);
    }

    .ahig-badge--destructive {
      color: var(--ahig-destructive);
      background-color: color-mix(in srgb, var(--ahig-destructive) 16%, var(--ahig-glass-tint));
      border-color: color-mix(in srgb, var(--ahig-destructive) 32%, transparent);
    }
  `,
})
export class AhigBadgeComponent {
  readonly tone = input<AhigBadgeTone>('accent');
}
