import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  AHIG_RADIO_COORDINATOR,
  type AhigRadioCoordinator,
  AhigRadioComponent,
} from './ahig-radio.component';

let nextRadioGroupId = 0;

/**
 * AHIG Radio Group — grupo de seleção exclusiva com `ControlValueAccessor`,
 * roving tabindex e navegação por setas.
 */
@Component({
  selector: 'ahig-radio-group',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AhigRadioGroupComponent),
      multi: true,
    },
    {
      provide: AHIG_RADIO_COORDINATOR,
      useExisting: forwardRef(() => AhigRadioGroupComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ahig-radio-group" [class.ahig-radio-group--disabled]="isGroupDisabled()">
      @if (label()) {
        <span class="ahig-radio-group__label" [id]="labelId">{{ label() }}</span>
      }

      <div
        class="ahig-radio-group__list"
        [class.ahig-radio-group__list--horizontal]="orientation() === 'horizontal'"
        role="radiogroup"
        [attr.aria-label]="!label() ? (ariaLabel() || null) : null"
        [attr.aria-labelledby]="label() ? labelId : null"
        [attr.aria-describedby]="error() ? errorId : null"
        [attr.aria-invalid]="error() ? 'true' : null"
      >
        <ng-content />
      </div>

      @if (error()) {
        <span class="ahig-radio-group__error" [id]="errorId" role="alert">{{ error() }}</span>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    :host, :host *, :host *::before, :host *::after { box-sizing: border-box; }

    .ahig-radio-group { display: flex; flex-direction: column; gap: var(--ahig-gap-tight); min-width: 0; }
    .ahig-radio-group__label { font-size: var(--ahig-font-size-footnote); font-weight: var(--ahig-font-weight-semibold); color: var(--ahig-label-primary); }
    .ahig-radio-group__list { display: flex; flex-direction: column; gap: var(--ahig-space-1); }
    .ahig-radio-group__list--horizontal { flex-direction: row; flex-wrap: wrap; gap: var(--ahig-gap-group); }
    .ahig-radio-group__error { font-size: var(--ahig-font-size-caption1); font-weight: var(--ahig-font-weight-medium); color: var(--ahig-destructive); }
  `,
})
export class AhigRadioGroupComponent implements ControlValueAccessor, AhigRadioCoordinator {
  readonly label = input<string>('');
  readonly ariaLabel = input<string | null>(null);
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly error = input<string>('');
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly value = model<unknown>(null);

  private readonly formDisabled = signal(false);
  readonly isGroupDisabled = computed(() => this.disabled() || this.formDisabled());

  private readonly items = contentChildren(AhigRadioComponent);

  private readonly uid = ++nextRadioGroupId;
  protected readonly labelId = `ahig-radio-group-lbl-${this.uid}`;
  protected readonly errorId = `ahig-radio-group-err-${this.uid}`;

  private onChange: (value: unknown) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: unknown): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  isChecked(itemValue: unknown): boolean {
    return this.value() === itemValue;
  }

  getTabIndex(item: AhigRadioComponent): number {
    const enabled = this.items().filter((entry) => !entry.isDisabled());
    if (enabled.length === 0) return -1;
    const selected = enabled.find((entry) => this.isChecked(entry.value()));
    const focusTarget = selected ?? enabled[0];
    return item === focusTarget ? 0 : -1;
  }

  select(next: unknown): void {
    if (this.isGroupDisabled()) return;
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }

  navigateFrom(current: AhigRadioComponent, key: string): void {
    const enabled = this.items().filter((entry) => !entry.isDisabled());
    if (enabled.length === 0) return;

    const index = enabled.indexOf(current);
    let targetIndex = index;

    if (key === 'ArrowDown' || key === 'ArrowRight') {
      targetIndex = (index + 1) % enabled.length;
    } else if (key === 'ArrowUp' || key === 'ArrowLeft') {
      targetIndex = (index - 1 + enabled.length) % enabled.length;
    } else if (key === 'Home') {
      targetIndex = 0;
    } else if (key === 'End') {
      targetIndex = enabled.length - 1;
    }

    const next = enabled[targetIndex];
    if (!next) return;
    this.select(next.value());
    next.focusRadio();
  }
}
