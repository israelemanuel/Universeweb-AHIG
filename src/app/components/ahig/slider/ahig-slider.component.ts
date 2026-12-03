import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

@Component({
  selector: 'ahig-slider',
  imports: [LiquidGlassDirective, SpotlightBorderDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AhigSliderComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ahig-slider" [class.ahig-slider--disabled]="isDisabled()">
      @if (label() || showValue()) {
        <div class="ahig-slider__header">
          @if (label()) {
            <span class="ahig-slider__label">{{ label() }}</span>
          }
          @if (showValue()) {
            <span class="ahig-slider__value">{{ value() }}{{ unit() }}</span>
          }
        </div>
      }

      <div class="ahig-slider__control">
        <div
          class="ahig-slider__track"
          ahigGlass="surface-capsule"
          [ahigSpotlight]="!isDisabled() && !dragging()"
          [ahigSpotlightRadius]="160"
        >
          <div
            class="ahig-slider__fill"
            [style.transform]="'scaleX(' + ratio() + ')'"
          ></div>
        </div>

        <span
          #thumbEl
          class="ahig-slider__thumb"
          [class.ahig-slider__thumb--dragging]="thumbGlassActive()"
          [style.left.%]="ratio() * 100"
          ahigGlass="control-thumb"
          [ahigGlassDisabled]="!thumbGlassActive()"
          ahigGlassTint="var(--ahig-glass-rim-color)"
          [ahigSpotlight]="!isDisabled() && !thumbGlassActive()"
          [ahigSpotlightRadius]="90"
          aria-hidden="true"
        ></span>

        <input
          class="ahig-slider__input"
          type="range"
          [min]="min()"
          [max]="max()"
          [step]="step()"
          [value]="value()"
          [disabled]="isDisabled()"
          [attr.aria-label]="label() || 'Controle deslizante'"
          (pointerdown)="onDragStart()"
          (pointerup)="onDragEnd()"
          (pointercancel)="onDragEnd()"
          (input)="onInput($event)"
          (blur)="onBlur()"
        />
      </div>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      width: 100%;
      min-width: 0;
    }

    .ahig-slider {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-gap-tight);
      width: 100%;
      min-width: 0;
    }

    .ahig-slider--disabled {
      opacity: var(--ahig-opacity-disabled);
    }

    .ahig-slider__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-space-2);
      font-size: var(--ahig-font-size-footnote);
    }

    .ahig-slider__label {
      font-weight: var(--ahig-font-weight-medium);
      color: var(--ahig-label-primary);
    }

    .ahig-slider__value {
      font-family: var(--ahig-font-mono);
      font-size: var(--ahig-font-size-caption1);
      color: var(--ahig-label-secondary);
      font-variant-numeric: tabular-nums;
    }

    .ahig-slider__control {
      position: relative;
      display: flex;
      align-items: center;
      height: var(--ahig-control-height-regular);
      width: 100%;
      touch-action: pan-y;
    }

    @media (pointer: coarse) {
      .ahig-slider__control {
        height: var(--ahig-touch-target);
      }
    }

    .ahig-slider__track {
      position: relative;
      width: 100%;
      height: 6px;
      border-radius: var(--ahig-radius-pill);
      background-color: var(--ahig-fill-secondary);
      overflow: hidden;
    }

    .ahig-slider__fill {
      position: absolute;
      inset: 0;
      transform-origin: left center;
      border-radius: inherit;
      background-color: var(--ahig-accent);
    }

    .ahig-slider__thumb {
      position: absolute;
      top: 50%;
      width: 26px;
      height: 26px;
      min-width: 26px;
      min-height: 26px;
      margin-left: -13px;
      margin-top: -13px;
      border-radius: var(--ahig-radius-circle);
      background-color: var(--ahig-label-on-accent);
      border: 1px solid color-mix(in srgb, var(--ahig-separator) 65%, transparent);
      box-shadow: var(--ahig-shadow-2);
      pointer-events: none;
      transition: background-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-slider__thumb--dragging {
      background-color: transparent;
      border-color: color-mix(in srgb, var(--ahig-glass-rim-color) 45%, transparent);
      box-shadow:
        inset 0 1px 1px color-mix(in srgb, var(--ahig-glass-highlight) 85%, transparent),
        var(--ahig-shadow-3);
    }

    .ahig-slider__input {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      opacity: 0;
      cursor: pointer;
    }

    .ahig-slider__input:disabled {
      cursor: not-allowed;
    }
  `,
})
export class AhigSliderComponent implements ControlValueAccessor {
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly thumbRef = viewChild.required<ElementRef<HTMLElement>>('thumbEl');

  readonly label = input<string>('');
  readonly unit = input<string>('');
  readonly showValue = input(true, { transform: booleanAttribute });
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly forceGlassThumb = input(false, { transform: booleanAttribute });

  readonly value = model<number>(50);

  protected readonly dragging = signal(false);
  protected readonly thumbGlassActive = computed(() => this.dragging() || this.forceGlassThumb());
  private readonly formDisabled = signal(false);
  private thumbAnim?: AhigAnimation;

  protected readonly ratio = computed(() => {
    const span = this.max() - this.min();
    if (span <= 0) return 0;
    const clamped = Math.min(this.max(), Math.max(this.min(), this.value()));
    return (clamped - this.min()) / span;
  });

  private onChange: (value: number) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    this.destroyRef.onDestroy(() => this.thumbAnim?.revert());
  }

  protected isDisabled(): boolean {
    return this.disabled() || this.formDisabled();
  }

  writeValue(value: number | null): void {
    if (typeof value === 'number' && !Number.isNaN(value)) {
      this.value.set(value);
    }
  }

  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected onDragStart(): void {
    if (this.isDisabled()) return;
    this.dragging.set(true);
    this.thumbAnim?.kill();
    this.thumbAnim = this.gsapPresets.spring(
      this.thumbRef().nativeElement,
      { scale: 1.24 },
      { spring: 'snappy', duration: 0.28 },
    );
  }

  protected onDragEnd(): void {
    if (!this.dragging()) return;
    this.dragging.set(false);
    this.thumbAnim?.kill();
    this.thumbAnim = this.gsapPresets.spring(
      this.thumbRef().nativeElement,
      { scale: 1 },
      { spring: 'snappy', duration: 0.35 },
    );
  }

  protected onInput(event: Event): void {
    const next = Number((event.target as HTMLInputElement).value);
    this.value.set(next);
    this.onChange(next);
  }

  protected onBlur(): void {
    this.onDragEnd();
    this.onTouched();
  }
}
