import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChildren,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { ElasticGlassDirective } from '../../../core/glass/elastic-glass.directive';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

export interface AhigSegmentOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

@Component({
  selector: 'ahig-segmented-control',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, ElasticGlassDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AhigSegmentedControlComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-seg"
      role="radiogroup"
      [attr.aria-label]="ariaLabel() || 'Selecionar opção'"
      [class.ahig-seg--disabled]="isDisabled()"
      [class.ahig-seg--full]="fullWidth()"
      ahigGlass="surface-capsule"
      [ahigSpotlight]="!isDisabled()"
      [ahigSpotlightRadius]="200"
      [ahigElastic]="!isDisabled() ? 0.08 : 0"
      [ahigElasticMaxOffset]="4"
      [ahigElasticMaxStretch]="0.02"
      (keydown)="onKeydown($event)"
    >
      @for (opt of options(); track opt.value) {
        <button
          #itemEl
          type="button"
          role="radio"
          class="ahig-seg__item"
          [class.ahig-seg__item--active]="value() === opt.value"
          [attr.aria-checked]="value() === opt.value"
          [attr.tabindex]="tabIndexFor(opt)"
          [disabled]="isDisabled() || opt.disabled"
          (click)="select(opt)"
        >
          @if (value() === opt.value) {
            <span
              #pillEl
              class="ahig-seg__pill"
              ahigSpotlight
              [ahigSpotlightRadius]="140"
              aria-hidden="true"
            ></span>
          }
          <span class="ahig-seg__label">{{ opt.label }}</span>
        </button>
      }
    </div>
  `,
  styles: `
    :host {
      display: inline-flex;
      max-width: 100%;
    }

    :host(.ahig-seg-host--full) {
      display: flex;
      width: 100%;
    }

    .ahig-seg {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
      padding: 4px;
      border-radius: var(--ahig-radius-pill);
      min-height: var(--ahig-control-height-regular);
      max-width: 100%;
    }

    .ahig-seg--full {
      width: 100%;
    }

    .ahig-seg--disabled {
      opacity: var(--ahig-opacity-disabled);
    }

    .ahig-seg__item {
      position: relative;
      display: inline-flex;
      flex: 1 1 auto;
      align-items: center;
      justify-content: center;
      min-height: 28px;
      padding-inline: var(--ahig-space-3);
      padding-block: var(--ahig-space-1);
      border: 0;
      border-radius: var(--ahig-radius-pill);
      background: transparent;
      color: var(--ahig-label-secondary);
      font-size: var(--ahig-font-size-footnote);
      font-weight: var(--ahig-font-weight-semibold);
      white-space: nowrap;
      user-select: none;
      transition: color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .ahig-seg__item {
        min-height: var(--ahig-touch-target);
        padding-inline: var(--ahig-space-4);
      }
    }

    .ahig-seg__item:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 1px;
    }

    .ahig-seg__item:hover:not(:disabled) {
      color: var(--ahig-label-primary);
    }

    .ahig-seg__item--active {
      color: var(--ahig-label-primary);
    }

    .ahig-seg__pill {
      position: absolute;
      inset: 0;
      border-radius: var(--ahig-radius-pill);
      background-color: color-mix(in srgb, var(--ahig-surface-elevated-solid) 92%, transparent);
      border: 1px solid color-mix(in srgb, var(--ahig-glass-rim-color) 42%, transparent);
      box-shadow: var(--ahig-shadow-1);
      z-index: 0;
      pointer-events: none;
    }

    .ahig-seg__label {
      position: relative;
      z-index: 1;
    }
  `,
  host: {
    '[class.ahig-seg-host--full]': 'fullWidth()',
  },
})
export class AhigSegmentedControlComponent implements ControlValueAccessor {
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly pills = viewChildren<ElementRef<HTMLElement>>('pillEl');
  private readonly items = viewChildren<ElementRef<HTMLButtonElement>>('itemEl');

  readonly options = input<readonly AhigSegmentOption[]>([]);
  readonly ariaLabel = input<string | null>(null);
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly value = model<string>('');

  private readonly formDisabled = signal(false);
  private flipAnim?: AhigAnimation;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    this.destroyRef.onDestroy(() => this.flipAnim?.revert());
  }

  protected isDisabled(): boolean {
    return this.disabled() || this.formDisabled();
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  protected select(option: AhigSegmentOption): void {
    if (this.isDisabled() || option.disabled || this.value() === option.value) return;

    const currentPill = this.pills().map((ref) => ref.nativeElement);
    const state = currentPill.length > 0 ? this.gsapPresets.captureFlip(currentPill) : null;

    this.value.set(option.value);
    this.onChange(option.value);
    this.onTouched();

    if (state) {
      afterNextRender(() => {
        const nextPill = this.pills().map((ref) => ref.nativeElement);
        if (nextPill.length > 0) {
          this.flipAnim?.kill();
          this.flipAnim = this.gsapPresets.flipFrom(state, { targets: nextPill }, { spring: 'snappy', duration: 0.34 });
        }
      }, { injector: this.injector });
    }
  }

  protected tabIndexFor(option: AhigSegmentOption): number {
    if (this.isDisabled() || option.disabled) return -1;
    if (this.value() === option.value) return 0;
    const selectedExists = this.options().some((item) => item.value === this.value() && !item.disabled);
    if (selectedExists) return -1;
    const first = this.options().find((item) => !item.disabled);
    return first?.value === option.value ? 0 : -1;
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) return;
    const key = event.key;
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return;

    const enabled = this.options().filter((option) => !option.disabled);
    if (enabled.length === 0) return;

    const index = this.items().findIndex((ref) =>
      ref.nativeElement.contains(this.document.activeElement),
    );
    let next = index < 0 ? 0 : index;
    if (key === 'ArrowRight' || key === 'ArrowDown') next = (next + 1) % enabled.length;
    else if (key === 'ArrowLeft' || key === 'ArrowUp') next = (next - 1 + enabled.length) % enabled.length;
    else if (key === 'Home') next = 0;
    else if (key === 'End') next = enabled.length - 1;

    const option = enabled[next];
    if (!option) return;
    event.preventDefault();
    const targetIndex = this.options().indexOf(option);
    this.items()[targetIndex]?.nativeElement.focus();
    this.select(option);
  }
}

