import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { ElasticGlassDirective } from '../../../core/glass/elastic-glass.directive';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

export type AhigButtonVariant = 'glass' | 'tinted' | 'prominent' | 'plain' | 'destructive';
export type AhigButtonSize = 'compact' | 'regular';

@Component({
  selector: 'ahig-button',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, ElasticGlassDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      #btnEl
      [type]="type()"
      class="ahig-button"
      [class.ahig-button--glass]="variant() === 'glass'"
      [class.ahig-button--tinted]="variant() === 'tinted'"
      [class.ahig-button--prominent]="variant() === 'prominent'"
      [class.ahig-button--plain]="variant() === 'plain'"
      [class.ahig-button--destructive]="variant() === 'destructive'"
      [class.ahig-button--icon]="icon()"
      [class.ahig-button--compact]="size() === 'compact'"
      [class.ahig-button--full]="fullWidth()"
      [class.ahig-button--loading]="loading()"
      [class.ahig-button--shape-start]="shape() === 'start'"
      [class.ahig-button--shape-end]="shape() === 'end'"
      [ahigGlass]="preset()"
      [ahigGlassDisabled]="variant() === 'plain'"
      [ahigSpotlight]="variant() !== 'plain' && !disabled()"
      [ahigSpotlightRadius]="icon() ? 110 : 180"
      [ahigElastic]="variant() !== 'plain' && !disabled() ? (icon() ? 0.22 : 0.14) : 0"
      [ahigElasticMaxOffset]="icon() ? 6 : 5"
      [ahigElasticMaxStretch]="0.035"
      [disabled]="disabled() || loading()"
      [attr.aria-busy]="loading() || null"
      [attr.aria-label]="ariaLabel()"
      (pointerdown)="onPointerDown()"
      (pointerup)="onPointerRelease()"
      (pointerleave)="onPointerRelease()"
      (pointercancel)="onPointerRelease()"
      (click)="onClick($event)"
    >
      <span class="ahig-button__content">
        @if (loading()) {
          <span class="ahig-button__spinner" aria-hidden="true"></span>
        }
        <ng-content />
      </span>
    </button>
  `,
  styles: `
    :host {
      display: inline-flex;
      max-width: 100%;
    }

    :host([data-full-width='true']),
    :host(.ahig-button-host--full) {
      display: flex;
      width: 100%;
    }

    .ahig-button {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--ahig-gap-tight);
      min-height: var(--ahig-control-height-regular);
      padding-block: 0;
      padding-inline: var(--ahig-space-4);
      border-radius: var(--ahig-radius-pill);
      font-size: var(--ahig-font-size-subhead);
      font-weight: var(--ahig-font-weight-semibold);
      letter-spacing: var(--ahig-tracking-tight);
      line-height: 1;
      white-space: nowrap;
      overflow: hidden;
      transition:
        background-color var(--ahig-duration-fast) var(--ahig-ease-out),
        border-color var(--ahig-duration-fast) var(--ahig-ease-out),
        color var(--ahig-duration-fast) var(--ahig-ease-out),
        box-shadow var(--ahig-duration-fast) var(--ahig-ease-out),
        opacity var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    // Specular rim light interno (::after é reservado para [ahigSpotlight])
    .ahig-button::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 1;
      background: linear-gradient(
        var(--ahig-glass-rim-angle, 135deg),
        color-mix(in srgb, var(--ahig-glass-highlight) 38%, transparent) 0%,
        transparent 38%,
        transparent 68%,
        color-mix(in srgb, var(--ahig-glass-highlight) 20%, transparent) 100%
      );
      opacity: 0.7;
      transition: opacity var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-button:hover:not(:disabled)::before {
      opacity: 1;
    }

    .ahig-button__content {
      position: relative;
      z-index: 2;
      display: inline-flex;
    }

    .ahig-button--compact {
      min-height: var(--ahig-control-height-compact);
      padding-inline: var(--ahig-space-3);
      font-size: var(--ahig-font-size-footnote);
    }

    .ahig-button--icon {
      width: var(--ahig-control-height-regular);
      min-width: var(--ahig-control-height-regular);
      min-height: var(--ahig-control-height-regular);
      padding: 0;
      border-radius: var(--ahig-radius-circle);
    }

    .ahig-button--icon.ahig-button--compact {
      width: var(--ahig-control-height-compact);
      min-width: var(--ahig-control-height-compact);
      min-height: var(--ahig-control-height-compact);
    }

    .ahig-button--shape-start {
      border-radius: var(--ahig-radius-pill) var(--ahig-radius-xs) var(--ahig-radius-xs) var(--ahig-radius-pill);
    }

    .ahig-button--shape-end {
      border-radius: var(--ahig-radius-xs) var(--ahig-radius-pill) var(--ahig-radius-pill) var(--ahig-radius-xs);
    }

    .ahig-button--full {
      display: flex;
      width: 100%;
    }

    // Mobile (touch): área mínima obrigatória de 44×44px (AHIG)
    @media (pointer: coarse) {
      .ahig-button {
        min-height: var(--ahig-touch-target);
        padding-inline: var(--ahig-space-5);
        font-size: var(--ahig-font-size-callout);
      }

      .ahig-button--icon {
        width: var(--ahig-touch-target);
        min-width: var(--ahig-touch-target);
        min-height: var(--ahig-touch-target);
        padding: 0;
      }
    }

    // Variantes
    .ahig-button--glass {
      color: var(--ahig-label-primary);
    }

    .ahig-button--tinted {
      color: var(--ahig-accent);
      background-color: color-mix(in srgb, var(--ahig-accent) 18%, var(--ahig-glass-tint));
      border-color: color-mix(in srgb, var(--ahig-accent) 34%, var(--ahig-glass-rim-color));
    }

    .ahig-button--prominent {
      color: var(--ahig-label-on-accent);
      background-color: color-mix(in srgb, var(--ahig-accent) 92%, transparent);
      border-color: color-mix(in srgb, var(--ahig-glass-highlight) 50%, var(--ahig-accent));
      box-shadow:
        0 8px 22px -6px color-mix(in srgb, var(--ahig-accent) 55%, transparent),
        var(--ahig-shadow-1);
    }

    .ahig-button--prominent:hover:not(:disabled) {
      background-color: var(--ahig-accent-hover);
    }

    .ahig-button--destructive {
      color: var(--ahig-destructive);
      background-color: color-mix(in srgb, var(--ahig-destructive) 14%, var(--ahig-glass-tint));
      border-color: color-mix(in srgb, var(--ahig-destructive) 36%, transparent);
    }

    .ahig-button--plain {
      border: 1px solid transparent;
      background-color: transparent;
      color: var(--ahig-accent);
      box-shadow: none;
    }

    .ahig-button--plain::before {
      display: none;
    }

    .ahig-button--plain:hover:not(:disabled) {
      background-color: var(--ahig-fill-quaternary);
    }

    .ahig-button:disabled {
      opacity: var(--ahig-opacity-disabled);
      cursor: not-allowed;
    }

    .ahig-button__spinner {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 2px solid color-mix(in srgb, currentColor 28%, transparent);
      border-top-color: currentColor;
      animation: ahig-btn-spin 700ms linear infinite;
    }

    @keyframes ahig-btn-spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
  host: {
    '[class.ahig-button-host--full]': 'fullWidth()',
  },
})
export class AhigButtonComponent {
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly btnRef = viewChild.required<ElementRef<HTMLButtonElement>>('btnEl');

  readonly variant = input<AhigButtonVariant>('glass');
  readonly size = input<AhigButtonSize>('regular');
  /** Forma do botão; `start`/`end` são usados para compor split buttons. */
  readonly shape = input<'pill' | 'start' | 'end'>('pill');
  readonly icon = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly ariaLabel = input<string | null>(null);

  readonly pressed = output<MouseEvent>();

  protected readonly preset = computed(() => (this.icon() ? 'button-icon' : 'button-pill'));

  private pressAnim?: AhigAnimation;

  constructor() {
    this.destroyRef.onDestroy(() => this.pressAnim?.revert());
  }

  get nativeElement(): HTMLElement {
    return this.btnRef().nativeElement;
  }

  protected onPointerDown(): void {
    if (this.disabled() || this.loading()) return;
    const el = this.hostRef.nativeElement;
    this.pressAnim?.kill();
    this.pressAnim = this.gsapPresets.to(
      el,
      { scale: this.icon() ? 0.91 : 0.96 },
      { spring: 'micro', duration: 0.12 },
    );
  }

  protected onPointerRelease(): void {
    const el = this.hostRef.nativeElement;
    if (this.disabled()) return;
    this.pressAnim?.kill();
    this.pressAnim = this.gsapPresets.spring(el, { scale: 1 }, { spring: 'snappy', duration: 0.42 });
  }

  protected onClick(event: MouseEvent): void {
    if (!this.disabled() && !this.loading()) {
      this.pressed.emit(event);
    }
  }
}
