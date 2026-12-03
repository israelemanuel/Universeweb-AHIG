import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';

let nextFieldId = 0;

@Component({
  selector: 'ahig-text-field',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, AhigIconComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AhigTextFieldComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ahig-field" [class.ahig-field--invalid]="!!error()" [class.ahig-field--disabled]="isDisabled()">
      @if (label()) {
        <label class="ahig-field__label" [attr.for]="inputId">
          {{ label() }}
          @if (required()) {
            <span class="ahig-field__required" aria-hidden="true">*</span>
          }
        </label>
      }

      <div
        class="ahig-field__shell"
        [class.ahig-field__shell--focused]="focused()"
        ahigGlass="surface-input"
        [ahigSpotlight]="!isDisabled()"
        [ahigSpotlightRadius]="220"
      >
        @if (leadingIcon(); as iconName) {
          <span class="ahig-field__leading" aria-hidden="true">
            <ahig-icon [name]="iconName" [size]="17" />
          </span>
        }

        <input
          class="ahig-field__input"
          [id]="inputId"
          [type]="resolvedType()"
          [value]="value()"
          [placeholder]="placeholder()"
          [attr.autocomplete]="autocomplete()"
          [disabled]="isDisabled()"
          [required]="required()"
          [attr.aria-invalid]="!!error() || null"
          [attr.aria-describedby]="hint() || error() ? messageId : null"
          (input)="onInput($event)"
          (focus)="onFocus()"
          (blur)="onBlur()"
        />

        @if (clearable() && value() && !isDisabled()) {
          <button
            type="button"
            class="ahig-field__action"
            aria-label="Limpar campo"
            (click)="clearValue()"
          >
            <ahig-icon name="close" [size]="14" />
          </button>
        }

        @if (type() === 'password') {
          <button
            type="button"
            class="ahig-field__action"
            [attr.aria-label]="showPassword() ? 'Ocultar senha' : 'Mostrar senha'"
            (click)="togglePassword()"
          >
            <ahig-icon [name]="showPassword() ? 'eye-off' : 'eye'" [size]="17" />
          </button>
        }
      </div>

      @if (error() || hint()) {
        <p
          [id]="messageId"
          class="ahig-field__message"
          [class.ahig-field__message--error]="!!error()"
          [attr.role]="error() ? 'alert' : null"
        >
          {{ error() || hint() }}
        </p>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      width: 100%;
      min-width: 0;
    }

    .ahig-field {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-gap-tight);
      width: 100%;
      min-width: 0;
    }

    .ahig-field__label {
      font-size: var(--ahig-font-size-footnote);
      font-weight: var(--ahig-font-weight-semibold);
      color: var(--ahig-label-secondary);
      padding-inline: var(--ahig-space-1);
      display: flex;
      align-items: center;
      gap: var(--ahig-space-1);
    }

    .ahig-field__required {
      color: var(--ahig-destructive);
    }

    .ahig-field__shell {
      display: flex;
      align-items: center;
      gap: var(--ahig-space-2);
      min-height: var(--ahig-control-height-regular);
      padding-inline: var(--ahig-space-3);
      border-radius: var(--ahig-radius-input);
      transition:
        border-color var(--ahig-duration-fast) var(--ahig-ease-out),
        box-shadow var(--ahig-duration-fast) var(--ahig-ease-out),
        background-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .ahig-field__shell {
        min-height: var(--ahig-touch-target);
      }
    }

    .ahig-field__shell--focused {
      border-color: var(--ahig-accent);
      box-shadow:
        0 0 0 3px var(--ahig-accent-soft),
        var(--ahig-glass-shadow);
    }

    .ahig-field--invalid .ahig-field__shell {
      border-color: var(--ahig-destructive);
    }

    .ahig-field--invalid .ahig-field__shell--focused {
      box-shadow:
        0 0 0 3px var(--ahig-destructive-soft),
        var(--ahig-glass-shadow);
    }

    .ahig-field--disabled {
      opacity: var(--ahig-opacity-disabled);
    }

    .ahig-field__leading {
      color: var(--ahig-label-secondary);
      display: inline-flex;
      flex: 0 0 auto;
    }

    .ahig-field__input {
      flex: 1 1 auto;
      min-width: 0;
      width: 100%;
      border: 0;
      background: transparent;
      padding-block: var(--ahig-space-2);
      font-size: var(--ahig-font-size-subhead);
      line-height: var(--ahig-line-height-subhead);
      color: var(--ahig-label-primary);
      outline: none;
    }

    .ahig-field__input::placeholder {
      color: var(--ahig-label-tertiary);
    }

    .ahig-field__action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border: 0;
      border-radius: var(--ahig-radius-circle);
      background: transparent;
      color: var(--ahig-label-secondary);
      flex: 0 0 auto;
      transition:
        background-color var(--ahig-duration-instant) var(--ahig-ease-out),
        color var(--ahig-duration-instant) var(--ahig-ease-out);
    }

    .ahig-field__action:hover {
      background-color: var(--ahig-fill-tertiary);
      color: var(--ahig-label-primary);
    }

    .ahig-field__message {
      font-size: var(--ahig-font-size-caption1);
      line-height: var(--ahig-line-height-caption1);
      color: var(--ahig-label-secondary);
      padding-inline: var(--ahig-space-1);
    }

    .ahig-field__message--error {
      color: var(--ahig-destructive);
      font-weight: var(--ahig-font-weight-medium);
    }
  `,
})
export class AhigTextFieldComponent implements ControlValueAccessor {
  readonly inputId = `ahig-field-${++nextFieldId}`;
  readonly messageId = `${this.inputId}-msg`;

  readonly label = input<string>('');
  readonly placeholder = input<string>('');
  readonly type = input<'text' | 'email' | 'password' | 'search' | 'number'>('text');
  readonly autocomplete = input<string>('off');
  readonly leadingIcon = input<AhigIconName | null>(null);
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly value = model<string>('');

  protected readonly focused = signal(false);
  protected readonly showPassword = signal(false);
  private readonly formDisabled = signal(false);

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  protected isDisabled(): boolean {
    return this.disabled() || this.formDisabled();
  }

  protected resolvedType(): string {
    if (this.type() === 'password') {
      return this.showPassword() ? 'text' : 'password';
    }
    return this.type();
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

  protected onInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.value.set(next);
    this.onChange(next);
  }

  protected onFocus(): void {
    this.focused.set(true);
  }

  protected onBlur(): void {
    this.focused.set(false);
    this.onTouched();
  }

  protected togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  protected clearValue(): void {
    this.value.set('');
    this.onChange('');
  }
}
