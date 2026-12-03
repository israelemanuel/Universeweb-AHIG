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
  output,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigIconComponent } from '../icon/ahig-icon.component';

/**
 * AHIG Checkbox — caixa de seleção com estado indeterminado, foco visível
 * no indicador, alvo touch ≥ 44px, CVA e micro-física via `GsapPresetsService`.
 */
@Component({
  selector: 'ahig-checkbox',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, AhigIconComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AhigCheckboxComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="ahig-checkbox" [class.ahig-checkbox--disabled]="isDisabled()">
      <span class="ahig-checkbox__control">
        <input
          type="checkbox"
          class="ahig-checkbox__native"
          [checked]="checked()"
          [indeterminate]="indeterminate()"
          [disabled]="isDisabled()"
          [required]="required()"
          [attr.aria-label]="!label() ? (ariaLabel() || null) : null"
          (change)="onNativeChange($event)"
          (blur)="onBlur()"
        />
        <span
          #boxEl
          class="ahig-checkbox__box"
          [class.ahig-checkbox__box--active]="checked() || indeterminate()"
          ahigGlass="surface-input"
          [ahigSpotlight]="!isDisabled()"
          [ahigSpotlightRadius]="90"
          aria-hidden="true"
        >
          @if (indeterminate()) {
            <ahig-icon name="minus" [size]="14" />
          } @else if (checked()) {
            <ahig-icon name="check" [size]="14" />
          }
        </span>
      </span>

      @if (label() || description()) {
        <span class="ahig-checkbox__copy">
          @if (label()) {
            <span class="ahig-checkbox__label">{{ label() }}</span>
          }
          @if (description()) {
            <span class="ahig-checkbox__desc">{{ description() }}</span>
          }
        </span>
      }
    </label>
  `,
  styles: `
    :host { display: inline-flex; max-width: 100%; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    :host, :host *, :host *::before, :host *::after { box-sizing: border-box; }

    .ahig-checkbox {
      display: inline-flex; align-items: center; gap: var(--ahig-gap-group);
      min-height: var(--ahig-control-height-regular); cursor: pointer; user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    @media (pointer: coarse) {
      .ahig-checkbox { min-height: var(--ahig-touch-target); min-width: var(--ahig-touch-target); }
    }

    .ahig-checkbox--disabled { opacity: var(--ahig-opacity-disabled); cursor: not-allowed; }

    .ahig-checkbox__control {
      position: relative; display: inline-flex; align-items: center; justify-content: center;
      width: 22px; height: 22px; flex: 0 0 auto;
    }

    .ahig-checkbox__native {
      position: absolute; inset: 0; margin: 0; opacity: 0; cursor: inherit;
    }

    .ahig-checkbox__box {
      position: relative; display: inline-flex; align-items: center; justify-content: center;
      width: 22px; height: 22px; border-radius: var(--ahig-radius-xs);
      color: var(--ahig-label-on-accent);
      transition: background-color var(--ahig-duration-fast) var(--ahig-ease-out), border-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-checkbox__box--active {
      background-color: var(--ahig-accent);
      border-color: var(--ahig-accent);
    }

    .ahig-checkbox__native:focus-visible + .ahig-checkbox__box {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    .ahig-checkbox__copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .ahig-checkbox__label { font-size: var(--ahig-font-size-subhead); font-weight: var(--ahig-font-weight-medium); }
    .ahig-checkbox__desc { font-size: var(--ahig-font-size-caption1); color: var(--ahig-label-secondary); }
  `,
})
export class AhigCheckboxComponent implements ControlValueAccessor {
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly boxRef = viewChild<ElementRef<HTMLElement>>('boxEl');

  readonly label = input<string>('');
  readonly description = input<string>('');
  readonly ariaLabel = input<string | null>(null);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly checked = model<boolean>(false);
  readonly indeterminate = model<boolean>(false);
  readonly changed = output<boolean>();

  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  private onChange: (value: boolean) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  private anim?: AhigAnimation;

  constructor() {
    this.destroyRef.onDestroy(() => this.anim?.revert());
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

  protected onNativeChange(event: Event): void {
    if (this.isDisabled()) return;
    const next = (event.target as HTMLInputElement).checked;
    this.indeterminate.set(false);
    this.checked.set(next);
    this.onChange(next);
    this.onTouched();
    this.changed.emit(next);
    this.pulseBox();
  }

  protected onBlur(): void {
    this.onTouched();
  }

  private pulseBox(): void {
    const box = this.boxRef()?.nativeElement;
    if (!box) return;
    this.anim?.kill();
    this.anim = this.gsapPresets.from(
      box,
      { scale: 0.84 },
      { spring: 'snappy', duration: 0.36 },
    );
  }
}
