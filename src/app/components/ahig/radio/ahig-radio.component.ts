import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  InjectionToken,
  booleanAttribute,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

export interface AhigRadioCoordinator {
  isChecked(value: unknown): boolean;
  isGroupDisabled(): boolean;
  getTabIndex(item: AhigRadioComponent): number;
  select(value: unknown): void;
  navigateFrom(item: AhigRadioComponent, key: string): void;
}

export const AHIG_RADIO_COORDINATOR = new InjectionToken<AhigRadioCoordinator>(
  'AHIG_RADIO_COORDINATOR',
);

/**
 * AHIG Radio — botão de rádio acessível coordenado por `ahig-radio-group`.
 */
@Component({
  selector: 'ahig-radio',
  imports: [LiquidGlassDirective, SpotlightBorderDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      #radioBtn
      type="button"
      role="radio"
      class="ahig-radio"
      [class.ahig-radio--checked]="checked()"
      [class.ahig-radio--disabled]="isDisabled()"
      [disabled]="isDisabled()"
      [attr.aria-checked]="checked()"
      [attr.aria-label]="!label() ? (ariaLabel() || null) : null"
      [tabindex]="tabIndex()"
      (click)="onSelect()"
      (keydown)="onKeyDown($event)"
    >
      <span
        class="ahig-radio__circle"
        [class.ahig-radio__circle--checked]="checked()"
        ahigGlass="surface-input"
        [ahigSpotlight]="!isDisabled()"
        [ahigSpotlightRadius]="80"
        aria-hidden="true"
      >
        <span class="ahig-radio__dot"></span>
      </span>

      @if (label() || description()) {
        <span class="ahig-radio__copy">
          @if (label()) {
            <span class="ahig-radio__label">{{ label() }}</span>
          }
          @if (description()) {
            <span class="ahig-radio__desc">{{ description() }}</span>
          }
        </span>
      }
    </button>
  `,
  styles: `
    :host { display: inline-flex; max-width: 100%; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    :host, :host *, :host *::before, :host *::after { box-sizing: border-box; }

    .ahig-radio {
      display: inline-flex; align-items: center; gap: var(--ahig-gap-group);
      min-height: var(--ahig-control-height-regular); padding: 2px 4px;
      border: 0; border-radius: var(--ahig-radius-sm); background: transparent; color: inherit; font: inherit;
      text-align: start; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
    }

    @media (pointer: coarse) { .ahig-radio { min-height: var(--ahig-touch-target); } }
    .ahig-radio:focus-visible { outline: 2px solid var(--ahig-focus-ring); outline-offset: 2px; }
    .ahig-radio--disabled { opacity: var(--ahig-opacity-disabled); cursor: not-allowed; }

    .ahig-radio__circle {
      position: relative; display: inline-flex; align-items: center; justify-content: center;
      width: 22px; height: 22px; flex: 0 0 auto; border-radius: var(--ahig-radius-circle);
      transition: border-color var(--ahig-duration-fast) var(--ahig-ease-out), background-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-radio__circle--checked { border-color: var(--ahig-accent); background-color: var(--ahig-accent); }

    .ahig-radio__dot {
      width: 8px; height: 8px; border-radius: var(--ahig-radius-circle);
      background-color: var(--ahig-label-on-accent);
      transform: scale3d(0, 0, 1);
      transition: transform var(--ahig-duration-base) var(--ahig-ease-spring);
    }

    .ahig-radio__circle--checked .ahig-radio__dot { transform: scale3d(1, 1, 1); }
    .ahig-radio__copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .ahig-radio__label { font-size: var(--ahig-font-size-subhead); font-weight: var(--ahig-font-weight-medium); }
    .ahig-radio__desc { font-size: var(--ahig-font-size-caption1); color: var(--ahig-label-secondary); }
  `,
})
export class AhigRadioComponent {
  private readonly coordinator = inject(AHIG_RADIO_COORDINATOR, { optional: true });
  private readonly btnRef = viewChild.required<ElementRef<HTMLButtonElement>>('radioBtn');

  readonly value = input.required<unknown>();
  readonly label = input<string>('');
  readonly description = input<string>('');
  readonly ariaLabel = input<string | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly isDisabled = computed(
    () => this.disabled() || (this.coordinator?.isGroupDisabled() ?? false),
  );
  protected readonly checked = computed(
    () => this.coordinator?.isChecked(this.value()) ?? false,
  );
  protected readonly tabIndex = computed(() =>
    this.isDisabled() ? -1 : (this.coordinator?.getTabIndex(this) ?? 0),
  );

  focusRadio(): void {
    this.btnRef().nativeElement.focus();
  }

  protected onSelect(): void {
    if (this.isDisabled()) return;
    this.coordinator?.select(this.value());
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowRight' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowLeft' ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.preventDefault();
      this.coordinator?.navigateFrom(this, event.key);
    }
  }
}
