import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { AhigBadgeComponent, type AhigBadgeTone } from '../badge/ahig-badge.component';
import { AhigButtonComponent } from '../button/ahig-button.component';
import { AhigCardComponent } from '../card/ahig-card.component';
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';
import { AhigProgressComponent } from '../progress/ahig-progress.component';

export type AhigKpiTone = 'accent' | 'success' | 'warning' | 'destructive' | 'neutral';
export type AhigKpiTileLayout = 'standard' | 'wide' | 'feature';

export interface AhigKpiBreakdownItem {
  readonly label: string;
  readonly value: number;
  readonly tone?: AhigKpiTone;
}

export interface AhigKpiDoughnutSegment {
  readonly label: string;
  readonly value: number;
  readonly color: string;
  readonly dashArray: string;
  readonly dashOffset: number;
}

const DOUGHNUT_RADIUS = 40;
const DOUGHNUT_CIRCUMFERENCE = 2 * Math.PI * DOUGHNUT_RADIUS;

const TONE_CSS_COLOR: Readonly<Record<AhigKpiTone, string>> = {
  accent: 'var(--ahig-accent)',
  success: 'var(--ahig-success)',
  warning: 'var(--ahig-warning)',
  destructive: 'var(--ahig-destructive)',
  neutral: 'var(--ahig-label-secondary)',
};

/**
 * AHIG KPI Tile — cartão de métrica Bento Grid em Liquid Glass.
 *
 * Suporta 3 layouts (`standard`, `wide`, `feature`), barra de progresso GPU
 * (`scaleX`), gráfico doughnut SVG multi-segmentos em contêineres largos e
 * entrada física via `GsapPresetsService` sem ocultar o HTML SSR.
 */
@Component({
  selector: 'ahig-kpi-tile',
  imports: [
    AhigCardComponent,
    AhigBadgeComponent,
    AhigButtonComponent,
    AhigIconComponent,
    AhigProgressComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ahig-card
      #cardHost
      variant="glass"
      padding="none"
      fullHeight
      fullWidth
      [ariaLabel]="label()"
    >
      <div
        class="ahig-kpi k-col"
        [class.ahig-kpi--feature]="layout() === 'feature'"
        [class.ahig-kpi--wide]="layout() === 'wide'"
        [class.ahig-kpi--standard]="layout() === 'standard'"
        [style.--ahig-kpi-tone]="activeToneColor()"
      >
        <div class="k-glow" aria-hidden="true"></div>

        @switch (layout()) {
          @case ('feature') {
            <div class="k-body k-col">
              <div class="k-top k-row">
                <ahig-badge [tone]="tone()">
                  <ahig-icon [name]="categoryIcon()" [size]="12" />
                  {{ category() }}
                </ahig-badge>

                @if (liveBadge()) {
                  <ahig-badge [tone]="liveBadgeTone()">{{ liveBadge() }}</ahig-badge>
                }
              </div>

              <div class="k-fmain k-col">
                <div class="k-met k-col">
                  <p class="ahig-kpi__label k-sub">{{ label() }}</p>
                  <div class="k-vr k-row">
                    <span class="ahig-kpi__value k-val k-lg">{{ value() }}</span>
                    @if (valueSuffix()) {
                      <span class="ahig-kpi__suffix k-sec k-sub">{{ valueSuffix() }}</span>
                    }
                    @if (showProgress()) {
                      <span class="k-ip">{{ clampedProgress() }}%</span>
                    }
                  </div>
                  @if (hint()) {
                    <p class="ahig-kpi__hint k-sec k-hint">{{ hint() }}</p>
                  }

                  @if (breakdown().length) {
                    <div class="k-bd k-col">
                      <div
                        class="k-sbar"
                        role="progressbar"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        [attr.aria-valuenow]="clampedProgress()"
                        [attr.aria-label]="progressLabel() || label()"
                      >
                        @for (item of breakdown(); track item.label) {
                          @if (item.value > 0) {
                            <span
                              class="k-sf"
                              [style.flex-grow]="item.value"
                              [style.background-color]="toneColor(item.tone)"
                            ></span>
                          }
                        }
                      </div>

                      <ul class="k-leg k-row">
                        @for (item of breakdown(); track item.label) {
                          <li class="k-li k-sec">
                            <span
                              class="k-dot"
                              [style.background-color]="toneColor(item.tone)"
                              aria-hidden="true"
                            ></span>
                            <span>{{ item.label }}</span>
                            <strong>{{ item.value }}</strong>
                          </li>
                        }
                      </ul>
                    </div>
                  }
                </div>

                @if (showProgress()) {
                  <div
                    class="k-dw"
                    role="progressbar"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    [attr.aria-valuenow]="clampedProgress()"
                    [attr.aria-label]="progressLabel() || label()"
                  >
                    <svg class="k-rg" viewBox="0 0 100 100" aria-hidden="true">
                      <circle class="k-dt" cx="50" cy="50" r="40" />

                      @if (doughnutSegments().length) {
                        @for (seg of doughnutSegments(); track seg.label) {
                          @if (seg.value > 0) {
                            <circle
                              class="ahig-kpi__doughnut-seg k-seg"
                              cx="50"
                              cy="50"
                              r="40"
                              [style.stroke]="seg.color"
                              [attr.stroke-dasharray]="seg.dashArray"
                              [attr.stroke-dashoffset]="seg.dashOffset"
                            />
                          }
                        }
                      } @else {
                        <circle
                          class="ahig-kpi__doughnut-seg k-seg"
                          cx="50"
                          cy="50"
                          r="40"
                          [style.stroke]="activeToneColor()"
                          [attr.stroke-dasharray]="singleArcDashArray()"
                          stroke-dashoffset="0"
                        />
                      }
                    </svg>

                    <div class="k-dm k-col" aria-hidden="true">
                      <span class="ahig-kpi__doughnut-pct k-dp">{{ clampedProgress() }}%</span>
                      @if (progressCaption()) {
                        <span class="k-sec k-caps">{{ progressCaption() }}</span>
                      }
                    </div>
                  </div>
                }
              </div>

              @if (actionLabel()) {
                <div class="k-act k-row">
                  <ahig-button variant="plain" size="compact" (pressed)="actionPressed.emit()">
                    {{ actionLabel() }}
                    <ahig-icon name="arrow-right" [size]="14" />
                  </ahig-button>
                </div>
              }
            </div>
          }

          @case ('wide') {
            <div class="k-body k-col k-bw">
              <div class="k-wl">
                <span class="k-chip" aria-hidden="true">
                  <ahig-icon [name]="icon()" [size]="18" />
                </span>
                <div class="k-wc k-col">
                  <ahig-badge [tone]="tone()">
                    <ahig-icon [name]="categoryIcon()" [size]="12" />
                    {{ category() }}
                  </ahig-badge>
                  <p class="ahig-kpi__label k-sub">{{ label() }}</p>
                  @if (hint()) {
                    <p class="ahig-kpi__hint k-sec k-hint">{{ hint() }}</p>
                  }
                </div>
              </div>

              <div class="k-vr k-row">
                <span class="ahig-kpi__value k-val">{{ value() }}</span>
                @if (valueSuffix()) {
                  <span class="ahig-kpi__suffix k-sec k-sub">{{ valueSuffix() }}</span>
                }
              </div>
            </div>
          }

          @default {
            <div class="k-body k-col">
              <div class="k-top k-row">
                <ahig-badge [tone]="tone()">
                  <ahig-icon [name]="categoryIcon()" [size]="12" />
                  {{ category() }}
                </ahig-badge>

                <span class="k-chip k-sm" aria-hidden="true">
                  <ahig-icon [name]="icon()" [size]="16" />
                </span>
              </div>

              <div class="k-met k-col">
                <div class="k-vr k-row">
                  <span class="ahig-kpi__value k-val">{{ value() }}</span>
                  @if (valueSuffix()) {
                    <span class="ahig-kpi__suffix k-sec k-sub">{{ valueSuffix() }}</span>
                  }
                </div>
                <p class="ahig-kpi__label k-sub">{{ label() }}</p>
                @if (hint()) {
                  <p class="ahig-kpi__hint k-sec k-hint">{{ hint() }}</p>
                }
              </div>

              @if (showProgress()) {
                <div class="k-pw k-col">
                  <ahig-progress mode="linear" [value]="clampedProgress()" />
                  @if (progressLabel()) {
                    <p class="k-sec k-caps">{{ progressLabel() }}</p>
                  }
                </div>
              }
            </div>
          }
        }
      </div>
    </ahig-card>
  `,
  styles: `
    :host { display: flex; flex: 1 1 240px; width: 100%; height: 100%; min-width: 0; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }
    p, ul { margin: 0; }

    .k-col { display: flex; flex-direction: column; min-width: 0; }
    .k-row { display: flex; flex-wrap: wrap; align-items: center; }
    .k-sec { color: var(--ahig-label-secondary); }
    .k-sub { font-size: var(--ahig-font-size-subhead); font-weight: var(--ahig-font-weight-semibold); }
    .k-caps { font-size: var(--ahig-font-size-caption2); font-weight: var(--ahig-font-weight-semibold); text-transform: uppercase; letter-spacing: var(--ahig-tracking-wide); }

    .ahig-kpi { position: relative; width: 100%; flex: 1 1 auto; height: 100%; overflow: hidden; container-type: inline-size; font-variant-numeric: tabular-nums; }
    .k-glow { position: absolute; inset: 0; pointer-events: none; opacity: 0.72; background: linear-gradient(135deg, color-mix(in srgb, var(--ahig-kpi-tone) 14%, transparent), transparent 62%); transition: opacity var(--ahig-duration-base) var(--ahig-ease-out); }
    .ahig-kpi:hover .k-glow { opacity: 1; }

    .k-body { position: relative; z-index: 1; flex: 1 1 auto; gap: var(--ahig-gap-group); padding: var(--ahig-space-5); }
    .k-bw { flex-direction: row; flex-wrap: wrap; align-items: center; justify-content: space-between; min-height: 104px; }
    .k-top { justify-content: space-between; gap: var(--ahig-gap-tight); }

    .k-chip { display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; width: var(--ahig-space-10); height: var(--ahig-space-10); border-radius: var(--ahig-radius-md); background: color-mix(in srgb, var(--ahig-kpi-tone) 16%, transparent); color: var(--ahig-kpi-tone); }
    .k-sm { width: var(--ahig-control-height-regular); height: var(--ahig-control-height-regular); border-radius: var(--ahig-radius-sm); }
    .k-wl { display: flex; align-items: flex-start; gap: var(--ahig-gap-group); min-width: 0; flex: 1 1 220px; }
    .k-wc { align-items: flex-start; gap: var(--ahig-space-1); }
    .k-fmain { flex: 1 1 auto; gap: var(--ahig-space-5); }
    .k-met { flex: 1 1 auto; gap: var(--ahig-space-1); }
    .k-vr { align-items: baseline; gap: var(--ahig-space-1); }

    .k-val { font-size: var(--ahig-font-size-title1); line-height: 1.05; font-weight: var(--ahig-font-weight-bold); letter-spacing: var(--ahig-tracking-tight); }
    .k-lg { font-size: var(--ahig-font-size-display); }
    .k-ip { margin-inline-start: auto; font-size: var(--ahig-font-size-title3); font-weight: var(--ahig-font-weight-bold); color: var(--ahig-kpi-tone); }
    .k-hint { font-size: var(--ahig-font-size-footnote); line-height: var(--ahig-line-height-footnote); }
    .k-bd { gap: var(--ahig-space-2); padding-top: var(--ahig-space-2); }

    .k-sbar { display: flex; gap: 2px; height: 10px; width: 100%; padding: 2px; border-radius: var(--ahig-radius-pill); background: var(--ahig-fill-tertiary); overflow: hidden; }
    .k-sf { height: 100%; min-width: 4px; border-radius: var(--ahig-radius-pill); }
    .k-leg { gap: var(--ahig-space-2) var(--ahig-space-4); padding: 0; list-style: none; }
    .k-li { display: inline-flex; align-items: center; gap: 6px; font-size: var(--ahig-font-size-caption1); }
    .k-dot { width: 8px; height: 8px; border-radius: var(--ahig-radius-circle); flex: 0 0 auto; }

    .k-dw { display: none; position: relative; width: 140px; height: 140px; flex: 0 0 auto; align-items: center; justify-content: center; }
    .k-rg { width: 100%; height: 100%; transform: rotate(-90deg); }
    .k-dt { fill: none; stroke-width: 10; stroke: var(--ahig-fill-tertiary); }
    .k-seg { fill: none; stroke-width: 10; stroke-linecap: round; transition: stroke-dasharray var(--ahig-duration-slow) var(--ahig-ease-out); }
    .k-dm { position: absolute; inset: 0; align-items: center; justify-content: center; pointer-events: none; text-align: center; }
    .k-dp { font-size: var(--ahig-font-size-title2); font-weight: var(--ahig-font-weight-bold); line-height: 1; }
    .k-pw { gap: 6px; margin-top: auto; padding-top: var(--ahig-space-2); }
    .k-act { margin-top: auto; padding-top: var(--ahig-space-3); border-top: 1px solid var(--ahig-separator); }

    @container (min-width: 360px) {
      .k-fmain { flex-direction: row; align-items: center; justify-content: space-between; }
      .k-ip { display: none; }
      .k-dw { display: flex; }
    }
  `,
})
export class AhigKpiTileComponent {
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cardRef = viewChild('cardHost', { read: ElementRef });

  readonly category = input.required<string>();
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly valueSuffix = input<string>('');
  readonly hint = input<string>('');
  readonly icon = input<AhigIconName>('sparkles');
  readonly categoryIcon = input<AhigIconName>('layers');
  readonly tone = input<AhigKpiTone>('accent');
  readonly layout = input<AhigKpiTileLayout>('standard');
  readonly showProgress = input(false, { transform: booleanAttribute });
  readonly progress = input<number>(0);
  readonly progressLabel = input<string>('');
  readonly progressCaption = input<string>('');
  readonly breakdown = input<readonly AhigKpiBreakdownItem[]>([]);
  readonly liveBadge = input<string>('');
  readonly liveBadgeTone = input<AhigBadgeTone>('success');
  readonly actionLabel = input<string>('');

  readonly actionPressed = output<void>();

  protected readonly clampedProgress = computed(() =>
    Math.min(100, Math.max(0, Math.round(Number(this.progress()) || 0))),
  );

  protected readonly activeToneColor = computed(() => this.toneColor(this.tone()));

  protected readonly singleArcDashArray = computed(() => {
    const filled = (this.clampedProgress() / 100) * DOUGHNUT_CIRCUMFERENCE;
    return `${filled} ${DOUGHNUT_CIRCUMFERENCE}`;
  });

  protected readonly doughnutSegments = computed<readonly AhigKpiDoughnutSegment[]>(() => {
    const items = this.breakdown();
    const total = items.reduce((sum, item) => sum + Math.max(0, item.value), 0);
    if (!total || items.length === 0) return [];

    let offset = 0;
    return items.map((item) => {
      const safeVal = Math.max(0, item.value);
      const fraction = safeVal / total;
      const arcLength = fraction * DOUGHNUT_CIRCUMFERENCE;
      const gap = items.length > 1 && fraction < 1 ? 2 : 0;
      const strokeLength = Math.max(0, arcLength - gap);
      const segment: AhigKpiDoughnutSegment = {
        label: item.label,
        value: safeVal,
        color: this.toneColor(item.tone),
        dashArray: `${strokeLength} ${DOUGHNUT_CIRCUMFERENCE - strokeLength}`,
        dashOffset: -offset,
      };
      offset += arcLength;
      return segment;
    });
  });

  private enterAnim?: AhigAnimation;

  constructor() {
    afterNextRender(() => {
      const el = this.cardRef()?.nativeElement as HTMLElement | undefined;
      if (!el) return;
      // Entrada sutil sem ocultar conteúdo SSR (opacity: 1).
      this.enterAnim = this.gsapPresets.from(
        el,
        { y: 8, opacity: 1 },
        { spring: 'micro', duration: 0.24 },
      );
    });

    this.destroyRef.onDestroy(() => this.enterAnim?.revert());
  }

  protected toneColor(tone: AhigKpiTone | undefined): string {
    return TONE_CSS_COLOR[tone ?? this.tone()] ?? TONE_CSS_COLOR.accent;
  }
}
