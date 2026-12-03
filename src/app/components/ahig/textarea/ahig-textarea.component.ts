import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

export type AhigTextareaResize = 'none' | 'vertical' | 'horizontal' | 'both';

let nextTextareaId = 0;

/**
 * AHIG Textarea — campo de texto multi-linhas com Liquid Glass,
 * `ControlValueAccessor`, contador de caracteres e suporte a auto-resize CSS.
 */
@Component({
  selector: 'ahig-textarea',
  imports: [LiquidGlassDirective, SpotlightBorderDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AhigTextareaComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-textarea"
      [class.ahig-textarea--invalid]="!!error()"
      [class.ahig-textarea--disabled]="isDisabled()"
    >
      @if (label()) {
        <label class="ahig-textarea__label" [attr.for]="textareaId">
          {{ label() }}
          @if (required()) {
            <span class="ahig-textarea__req" aria-hidden="true">*</span>
          }
        </label>
      }

      <div
        class="ahig-textarea__shell"
        [class.ahig-textarea__shell--focused]="focused()"
        ahigGlass="surface-input"
        [ahigSpotlight]="!isDisabled()"
        [ahigSpotlightRadius]="220"
      >
        <textarea
          class="ahig-textarea__control"
          [class.ahig-textarea__control--auto]="autoResize()"
          [id]="textareaId"
          [rows]="rows()"
          [value]="value()"
          [placeholder]="placeholder()"
          [disabled]="isDisabled()"
          [required]="required()"
          [attr.maxlength]="maxLength()"
          [style.resize]="autoResize() ? 'none' : resize()"
          [attr.aria-label]="!label() ? (ariaLabel() || placeholder() || null) : null"
          [attr.aria-invalid]="error() ? 'true' : null"
          [attr.aria-describedby]="describedById()"
          (input)="onInput($event)"
          (focus)="focused.set(true)"
          (blur)="onBlur()"
        ></textarea>
      </div>

      <div class="ahig-textarea__meta">
        @if (error()) {
          <span class="ahig-textarea__error" [id]="messageId" role="alert">{{ error() }}</span>
        } @else if (hint()) {
          <span class="ahig-textarea__hint" [id]="messageId">{{ hint() }}</span>
        }

        @if (showCharacterCount()) {
          <span class="ahig-textarea__count">
            {{ characterCount() }}@if (maxLength(); as max) { / {{ max }} }
          </span>
        }
      </div>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    :host, :host *, :host *::before, :host *::after { box-sizing: border-box; }

    .ahig-textarea { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .ahig-textarea__label { display: inline-flex; gap: 4px; font-size: var(--ahig-font-size-footnote); font-weight: var(--ahig-font-weight-semibold); color: var(--ahig-label-primary); padding-inline: 2px; }
    .ahig-textarea__req, .ahig-textarea__error { color: var(--ahig-destructive); }

    .ahig-textarea__shell {
      position: relative; display: flex; border-radius: var(--ahig-radius-input); padding: var(--ahig-space-3);
      transition: border-color var(--ahig-duration-fast) var(--ahig-ease-out), box-shadow var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-textarea__shell--focused { border-color: var(--ahig-accent); box-shadow: 0 0 0 3px var(--ahig-focus-ring); }
    .ahig-textarea--invalid .ahig-textarea__shell { border-color: var(--ahig-destructive); }
    .ahig-textarea--disabled { opacity: var(--ahig-opacity-disabled); pointer-events: none; }

    .ahig-textarea__control {
      position: relative; z-index: 2; width: 100%; min-width: 0; border: 0; outline: none; background: transparent;
      color: var(--ahig-label-primary); font: inherit; font-size: var(--ahig-font-size-callout); line-height: var(--ahig-line-height-callout);
    }

    .ahig-textarea__control--auto { field-sizing: content; max-height: 300px; }
    .ahig-textarea__control::placeholder { color: var(--ahig-label-secondary); }
    .ahig-textarea__meta { display: flex; align-items: center; justify-content: space-between; gap: var(--ahig-space-2); padding-inline: 2px; }
    .ahig-textarea__hint, .ahig-textarea__count { font-size: var(--ahig-font-size-caption1); color: var(--ahig-label-secondary); }
    .ahig-textarea__error { font-size: var(--ahig-font-size-caption1); font-weight: var(--ahig-font-weight-medium); }
    .ahig-textarea__count { margin-inline-start: auto; font-variant-numeric: tabular-nums; }
  `,
})
export class AhigTextareaComponent implements ControlValueAccessor {
  readonly label = input<string>('');
  readonly ariaLabel = input<string | null>(null);
  readonly placeholder = input<string>('');
  readonly rows = input<number>(4);
  readonly resize = input<AhigTextareaResize>('vertical');
  readonly maxLength = input<number | null>(null);
  readonly showCharacterCount = input(false, { transform: booleanAttribute });
  readonly autoResize = input(false, { transform: booleanAttribute });
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly value = model<string>('');

  protected readonly focused = signal(false);
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly characterCount = computed(() => this.value().length);

  private readonly uid = ++nextTextareaId;
  protected readonly textareaId = `ahig-textarea-${this.uid}`;
  protected readonly messageId = `ahig-textarea-msg-${this.uid}`;
  protected readonly describedById = computed(() => (this.error() || this.hint() ? this.messageId : null));

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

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
    const next = (event.target as HTMLTextAreaElement).value;
    this.value.set(next);
    this.onChange(next);
  }

  protected onBlur(): void {
    this.focused.set(false);
    this.onTouched();
  }
}
