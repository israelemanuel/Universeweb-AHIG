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
  selector: 'ahig-toggle',
  imports: [LiquidGlassDirective, SpotlightBorderDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AhigToggleComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="ahig-toggle" [class.ahig-toggle--disabled]="isDisabled()">
      @if (label() || description()) {
        <span class="ahig-toggle__copy">
          @if (label()) {
            <span class="ahig-toggle__label">{{ label() }}</span>
          }
          @if (description()) {
            <span class="ahig-toggle__desc">{{ description() }}</span>
          }
        </span>
      }

      <button
        type="button"
        role="switch"
        class="ahig-toggle__track"
        [class.ahig-toggle__track--checked]="checked()"
        [attr.aria-checked]="checked()"
        [attr.aria-label]="ariaLabel() || label() || 'Alternar opção'"
        [disabled]="isDisabled()"
        [ahigSpotlight]="!isDisabled()"
        [ahigSpotlightRadius]="120"
        (pointerdown)="onPress()"
        (pointerup)="onRelease()"
        (pointerleave)="onRelease()"
        (pointercancel)="onRelease()"
        (click)="toggle()"
      >
        <span class="ahig-toggle__thumb-pos">
          <span
            #thumbEl
            class="ahig-toggle__thumb"
            [class.ahig-toggle__thumb--pressing]="thumbGlassActive()"
            ahigGlass="control-thumb"
            [ahigGlassDisabled]="!thumbGlassActive()"
            ahigGlassTint="var(--ahig-glass-rim-color)"
            [ahigSpotlight]="!isDisabled() && !thumbGlassActive()"
            [ahigSpotlightRadius]="90"
          ></span>
        </span>
      </button>
    </label>
  `,
  styles: `
    :host {
      display: inline-flex;
      max-width: 100%;
    }

    .ahig-toggle {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-gap-group);
      width: 100%;
      min-height: var(--ahig-control-height-regular);
      cursor: pointer;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    @media (pointer: coarse) {
      .ahig-toggle {
        min-height: var(--ahig-touch-target);
      }
    }

    .ahig-toggle--disabled {
      opacity: var(--ahig-opacity-disabled);
      cursor: not-allowed;
    }

    .ahig-toggle__copy {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .ahig-toggle__label {
      font-size: var(--ahig-font-size-subhead);
      font-weight: var(--ahig-font-weight-medium);
      color: var(--ahig-label-primary);
    }

    .ahig-toggle__desc {
      font-size: var(--ahig-font-size-caption1);
      color: var(--ahig-label-secondary);
    }

    .ahig-toggle__track {
      position: relative;
      display: inline-flex;
      align-items: center;
      flex: 0 0 auto;
      width: 52px;
      height: 30px;
      padding: 2px;
      border-radius: var(--ahig-radius-pill);
      border: 1px solid color-mix(in srgb, var(--ahig-glass-rim-color) 35%, var(--ahig-separator));
      background-color: var(--ahig-fill-primary);
      transition:
        background-color var(--ahig-duration-fast) var(--ahig-ease-ios),
        border-color var(--ahig-duration-fast) var(--ahig-ease-ios);
    }

    .ahig-toggle__track--checked {
      background-color: var(--ahig-success);
      border-color: color-mix(in srgb, var(--ahig-glass-highlight) 45%, var(--ahig-success));
    }

    .ahig-toggle__thumb-pos {
      display: inline-flex;
      transform: translate3d(0, 0, 0);
      transition: transform var(--ahig-duration-base) var(--ahig-ease-spring);
    }

    .ahig-toggle__track--checked .ahig-toggle__thumb-pos {
      transform: translate3d(22px, 0, 0);
    }

    .ahig-toggle__thumb {
      display: block;
      width: 24px;
      height: 24px;
      min-width: 24px;
      min-height: 24px;
      border-radius: var(--ahig-radius-circle);
      background-color: var(--ahig-label-on-accent);
      box-shadow: var(--ahig-shadow-2);
      transition: background-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-toggle__thumb--pressing {
      background-color: transparent;
      box-shadow:
        inset 0 1px 1px color-mix(in srgb, var(--ahig-glass-highlight) 80%, transparent),
        var(--ahig-shadow-3);
    }
  `,
})
export class AhigToggleComponent implements ControlValueAccessor {
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly thumbRef = viewChild.required<ElementRef<HTMLElement>>('thumbEl');

  readonly label = input<string>('');
  readonly description = input<string>('');
  readonly ariaLabel = input<string | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly forceGlassThumb = input(false, { transform: booleanAttribute });

  readonly checked = model<boolean>(false);

  protected readonly pressing = signal(false);
  protected readonly thumbGlassActive = computed(() => this.pressing() || this.forceGlassThumb());
  private readonly formDisabled = signal(false);
  private thumbAnim?: AhigAnimation;

  private onChange: (value: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    this.destroyRef.onDestroy(() => this.thumbAnim?.revert());
  }

  protected isDisabled(): boolean {
    return this.disabled() || this.formDisabled();
  }

  writeValue(value: boolean | null): void {
    this.checked.set(Boolean(value));
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected onPress(): void {
    if (this.isDisabled()) return;
    this.pressing.set(true);
    const thumb = this.thumbRef().nativeElement;
    this.thumbAnim?.kill();
    this.thumbAnim = this.gsapPresets.to(
      thumb,
      { scaleX: 1.24, scaleY: 1.08 },
      { spring: 'micro', duration: 0.14 },
    );
  }

  protected onRelease(): void {
    if (this.pressing()) {
      this.pressing.set(false);
    }
    const thumb = this.thumbRef().nativeElement;
    this.thumbAnim?.kill();
    this.thumbAnim = this.gsapPresets.spring(
      thumb,
      { scaleX: 1, scaleY: 1 },
      { spring: 'snappy', duration: 0.42 },
    );
  }

  protected toggle(): void {
    if (this.isDisabled()) return;
    const next = !this.checked();
    this.checked.set(next);
    this.onChange(next);
    this.onTouched();
  }
}
