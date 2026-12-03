import { CdkConnectedOverlay, CdkOverlayOrigin, type ConnectedPosition } from '@angular/cdk/overlay';
import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  PLATFORM_ID,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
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
import { AhigButtonComponent } from '../button/ahig-button.component';
import { AhigIconComponent } from '../icon/ahig-icon.component';
import { AhigCalendarComponent } from './ahig-calendar.component';
import { formatDisplayDate, pad2, parseLocalDate, toDayKey } from './calendar-date.util';

let nextDatePickerId = 0;

const DATE_PICKER_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 6 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -6 },
];

/**
 * AHIG Date Picker — seletor de data e hora opcional em Liquid Glass,
 * compõe `ahig-calendar` via `@angular/cdk/overlay` e implementa `ControlValueAccessor`.
 */
@Component({
  selector: 'ahig-date-picker',
  imports: [
    CdkOverlayOrigin,
    CdkConnectedOverlay,
    LiquidGlassDirective,
    SpotlightBorderDirective,
    AhigButtonComponent,
    AhigIconComponent,
    AhigCalendarComponent,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AhigDatePickerComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="dp"
      [class.dp--invalid]="!!error()"
      [class.dp--disabled]="isDisabled()"
    >
      @if (label()) {
        <label class="dp__label" [for]="triggerId">
          {{ label() }}
          @if (required()) {
            <span class="dp__req" aria-hidden="true">*</span>
          }
        </label>
      }

      <div
        #origin="cdkOverlayOrigin"
        cdkOverlayOrigin
        class="dp__shell"
        [class.dp__shell--open]="isOpen()"
        ahigGlass="surface-input"
        [ahigSpotlight]="!isDisabled()"
        [ahigSpotlightRadius]="200"
      >
        <button
          #triggerBtn
          type="button"
          class="dp__trigger"
          [id]="triggerId"
          aria-haspopup="dialog"
          [attr.aria-expanded]="isOpen()"
          [attr.aria-controls]="isOpen() ? popoverId : null"
          [attr.aria-label]="!label() ? (ariaLabel() || placeholder()) : null"
          [attr.aria-invalid]="error() ? 'true' : null"
          [attr.aria-describedby]="describedById()"
          [disabled]="isDisabled()"
          (click)="toggle()"
          (keydown)="onTriggerKeyDown($event)"
        >
          <ahig-icon class="dp__icon" name="calendar" [size]="16" />
          <span class="dp__text" [class.dp__text--placeholder]="!displayValue()">
            {{ displayValue() || placeholder() }}
          </span>
        </button>

        @if (clearable() && value() && !isDisabled()) {
          <button
            type="button"
            class="dp__clear"
            aria-label="Limpar data"
            (click)="clear()"
          >
            <ahig-icon name="close" [size]="14" />
          </button>
        }
      </div>

      @if (error()) {
        <span class="dp__error" [id]="messageId" role="alert">{{ error() }}</span>
      } @else if (hint()) {
        <span class="dp__hint" [id]="messageId">{{ hint() }}</span>
      }

      <ng-template
        cdkConnectedOverlay
        [cdkConnectedOverlayOrigin]="origin"
        [cdkConnectedOverlayOpen]="isOpen()"
        [cdkConnectedOverlayHasBackdrop]="true"
        cdkConnectedOverlayBackdropClass="cdk-overlay-transparent-backdrop"
        [cdkConnectedOverlayPositions]="positions"
        [cdkConnectedOverlayViewportMargin]="8"
        (backdropClick)="close(true)"
        (detach)="onDetach()"
      >
        <div
          #panelEl
          class="dp__panel"
          [id]="popoverId"
          role="dialog"
          [attr.aria-label]="label() || 'Selecionar data'"
          ahigGlass="surface-popover"
          ahigSpotlight
          [ahigSpotlightRadius]="260"
          (keydown.escape)="close(true)"
        >
          <ahig-calendar
            compact
            [locale]="locale()"
            [minDate]="minDate()"
            [maxDate]="maxDate()"
            [selectedDay]="draftDay()"
            [(anchorDate)]="anchorDay"
            (selectedDayChange)="onCalendarDayPicked($event)"
          />

          @if (enableTime()) {
            <div class="dp__time">
              <span class="dp__tlabel">Hora</span>
              <div class="dp__tinputs">
                <input
                  type="number"
                  class="dp__tfield"
                  aria-label="Hora"
                  min="0"
                  max="23"
                  [value]="draftHour()"
                  (input)="setHour($event)"
                />
                <span>:</span>
                <input
                  type="number"
                  class="dp__tfield"
                  aria-label="Minutos"
                  min="0"
                  max="59"
                  [value]="draftMinute()"
                  (input)="setMinute($event)"
                />
              </div>
            </div>
          }

          <footer class="dp__foot">
            <ahig-button variant="plain" size="compact" (pressed)="pickToday()">Hoje</ahig-button>
            @if (enableTime()) {
              <ahig-button variant="prominent" size="compact" (pressed)="confirm()">Confirmar</ahig-button>
            }
          </footer>
        </div>
      </ng-template>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }

    .dp { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .dp__label { display: inline-flex; gap: 4px; font-size: var(--ahig-font-size-footnote); font-weight: var(--ahig-font-weight-semibold); padding-inline: 2px; }
    .dp__req, .dp__error { color: var(--ahig-destructive); }

    .dp__shell {
      position: relative; display: flex; align-items: center; gap: var(--ahig-space-1);
      min-height: var(--ahig-control-height-regular); padding-inline: var(--ahig-space-3) var(--ahig-space-2);
      border-radius: var(--ahig-radius-input); transition: border-color var(--ahig-duration-fast) var(--ahig-ease-out), box-shadow var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .dp__shell { min-height: var(--ahig-touch-target); }
    }

    .dp__shell--open { border-color: var(--ahig-accent); box-shadow: 0 0 0 3px var(--ahig-focus-ring); }
    .dp--invalid .dp__shell { border-color: var(--ahig-destructive); }
    .dp--disabled { opacity: var(--ahig-opacity-disabled); pointer-events: none; }

    .dp__trigger {
      display: flex; align-items: center; gap: var(--ahig-space-2); flex: 1 1 auto; min-width: 0;
      padding: 6px 0; border: 0; background: transparent; color: inherit; font: inherit;
      font-size: var(--ahig-font-size-callout); text-align: start; cursor: pointer;
    }

    .dp__trigger:focus-visible { outline: none; }
    .dp__icon, .dp__text--placeholder, .dp__hint, .dp__tlabel { color: var(--ahig-label-secondary); }
    .dp__text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    .dp__clear {
      display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto;
      width: 28px; height: 28px; padding: 0; border: 0; border-radius: var(--ahig-radius-circle);
      background: transparent; color: var(--ahig-label-secondary); cursor: pointer;
    }

    .dp__clear:hover { background-color: var(--ahig-fill-tertiary); color: var(--ahig-label-primary); }
    .dp__hint { font-size: var(--ahig-font-size-caption1); padding-inline: 2px; }
    .dp__error { font-size: var(--ahig-font-size-caption1); font-weight: var(--ahig-font-weight-medium); padding-inline: 2px; }

    .dp__panel { display: flex; flex-direction: column; gap: var(--ahig-space-3); width: min(320px, 92vw); padding: var(--ahig-space-3); border-radius: var(--ahig-radius-xl); }
    .dp__time { display: flex; align-items: center; justify-content: space-between; gap: var(--ahig-space-2); padding-top: var(--ahig-space-2); border-top: 1px solid var(--ahig-separator); }
    .dp__tlabel { font-size: var(--ahig-font-size-footnote); font-weight: var(--ahig-font-weight-medium); }
    .dp__tinputs { display: inline-flex; align-items: center; gap: 4px; }

    .dp__tfield {
      width: 52px; padding: 4px 6px; border: 1px solid var(--ahig-separator); border-radius: var(--ahig-radius-xs);
      background: var(--ahig-fill-quaternary); color: var(--ahig-label-primary); font: inherit;
      font-size: var(--ahig-font-size-subhead); text-align: center; font-variant-numeric: tabular-nums;
    }

    .dp__foot { display: flex; align-items: center; justify-content: space-between; gap: var(--ahig-space-2); padding-top: var(--ahig-space-2); border-top: 1px solid var(--ahig-separator); }
  `,
})
export class AhigDatePickerComponent implements ControlValueAccessor {
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly triggerRef = viewChild<ElementRef<HTMLButtonElement>>('triggerBtn');
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelEl');

  readonly label = input<string>('');
  readonly ariaLabel = input<string | null>(null);
  readonly placeholder = input<string>('Selecione a data...');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly locale = input<string>('pt-BR');
  readonly minDate = input<string | null>(null);
  readonly maxDate = input<string | null>(null);
  readonly enableTime = input(false, { transform: booleanAttribute });
  readonly clearable = input(true, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly value = model<string | null>(null);

  protected readonly positions = DATE_PICKER_POSITIONS;
  protected readonly isOpen = signal(false);
  protected readonly draftDay = signal<string | null>(null);
  protected readonly anchorDay = signal<string>(toDayKey(new Date()));
  protected readonly draftHour = signal(12);
  protected readonly draftMinute = signal(0);
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  private readonly uid = ++nextDatePickerId;
  protected readonly triggerId = `ahig-dp-${this.uid}`;
  protected readonly popoverId = `ahig-dp-pop-${this.uid}`;
  protected readonly messageId = `ahig-dp-msg-${this.uid}`;
  protected readonly describedById = computed(() => (this.error() || this.hint() ? this.messageId : null));

  protected readonly displayValue = computed(() => {
    const parsed = parseLocalDate(this.value());
    return parsed ? formatDisplayDate(parsed, this.locale(), this.enableTime()) : '';
  });

  private onChange: (value: string | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  private panelAnim?: AhigAnimation;

  constructor() {
    effect(() => {
      const parsed = parseLocalDate(this.value());
      if (parsed) {
        const dayKey = toDayKey(parsed);
        this.draftDay.set(dayKey);
        this.anchorDay.set(dayKey);
        this.draftHour.set(parsed.getHours());
        this.draftMinute.set(parsed.getMinutes());
      } else {
        this.draftDay.set(null);
      }
    });

    this.destroyRef.onDestroy(() => this.panelAnim?.revert());
  }

  writeValue(value: string | null): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  open(): void {
    if (this.isDisabled() || this.isOpen()) return;
    const parsed = parseLocalDate(this.value());
    const targetDay = parsed ? toDayKey(parsed) : toDayKey(new Date());
    this.draftDay.set(parsed ? targetDay : null);
    this.anchorDay.set(targetDay);
    this.isOpen.set(true);

    if (this.isBrowser) {
      afterNextRender(
        () => {
          const panel = this.panelRef()?.nativeElement;
          if (!panel || !this.isOpen()) return;
          this.panelAnim?.kill();
          this.panelAnim = this.gsapPresets.from(
            panel,
            { y: -6, scale: 0.98, opacity: 1 },
            { spring: 'micro', duration: 0.18 },
          );
        },
        { injector: this.injector },
      );
    }
  }

  close(restoreFocus = false): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.onTouched();
    if (restoreFocus && this.isBrowser) {
      this.triggerRef()?.nativeElement.focus();
    }
  }

  toggle(): void {
    if (this.isOpen()) {
      this.close(false);
    } else {
      this.open();
    }
  }

  clear(): void {
    if (this.isDisabled()) return;
    this.draftDay.set(null);
    this.commitValue(null);
    this.close(false);
  }

  protected onCalendarDayPicked(dayKey: string | null): void {
    if (!dayKey) return;
    this.draftDay.set(dayKey);
    if (!this.enableTime()) {
      this.commitValue(dayKey);
      this.close(true);
    }
  }

  protected pickToday(): void {
    const now = new Date();
    const today = toDayKey(now);
    this.draftDay.set(today);
    this.anchorDay.set(today);
    if (this.enableTime()) {
      this.draftHour.set(now.getHours());
      this.draftMinute.set(now.getMinutes());
      this.commitValue(`${today}T${pad2(now.getHours())}:${pad2(now.getMinutes())}`);
    } else {
      this.commitValue(today);
    }
    this.close(true);
  }

  protected confirm(): void {
    const day = this.draftDay() ?? toDayKey(new Date());
    const formatted = this.enableTime()
      ? `${day}T${pad2(this.draftHour())}:${pad2(this.draftMinute())}`
      : day;
    this.commitValue(formatted);
    this.close(true);
  }

  protected setHour(event: Event): void {
    const num = Math.min(23, Math.max(0, Number.parseInt((event.target as HTMLInputElement).value, 10) || 0));
    this.draftHour.set(num);
  }

  protected setMinute(event: Event): void {
    const num = Math.min(59, Math.max(0, Number.parseInt((event.target as HTMLInputElement).value, 10) || 0));
    this.draftMinute.set(num);
  }

  protected onTriggerKeyDown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' && !this.isOpen()) {
      event.preventDefault();
      this.open();
    } else if (event.key === 'Escape' && this.isOpen()) {
      event.preventDefault();
      this.close(true);
    }
  }

  protected onDetach(): void {
    this.isOpen.set(false);
  }

  private commitValue(next: string | null): void {
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }
}
