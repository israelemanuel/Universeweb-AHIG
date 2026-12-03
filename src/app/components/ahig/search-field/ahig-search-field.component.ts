import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigIconComponent } from '../icon/ahig-icon.component';

/**
 * AHIG Search Field — campo de busca com `model<string>` + `ControlValueAccessor`.
 *
 * Contrato público:
 *  - `placeholder`/`ariaLabel`: textos do consumidor; `ariaLabel` sempre nomeia o input;
 *  - `clearLabel`: nome acessível do botão de limpar;
 *  - `disabled`: soma-se ao estado desabilitado do formulário;
 *  - `Esc` limpa o valor quando há conteúdo;
 *  - vidro: preset `surface-input`; alvo de toque ≥ 44px em `pointer: coarse`.
 */
@Component({
  selector: 'ahig-search-field',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, AhigIconComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AhigSearchFieldComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ahig-search-field" [class.ahig-search-field--disabled]="isDisabled()">
      <div
        class="ahig-search-field__shell"
        ahigGlass="surface-input"
        [ahigSpotlight]="!isDisabled()"
        [ahigSpotlightRadius]="220"
      >
        <span class="ahig-search-field__icon" aria-hidden="true">
          <ahig-icon name="search" [size]="17" />
        </span>

        <input
          #searchInput
          class="ahig-search-field__input"
          type="search"
          autocomplete="off"
          [value]="value()"
          [placeholder]="placeholder()"
          [disabled]="isDisabled()"
          [attr.aria-label]="ariaLabel() || null"
          (input)="onInput($event)"
          (keydown)="onKeyDown($event)"
          (blur)="onBlur()"
        />

        @if (value() && !isDisabled()) {
          <button
            type="button"
            class="ahig-search-field__clear"
            [attr.aria-label]="clearLabel()"
            (click)="clear()"
          >
            <ahig-icon name="close" [size]="14" />
          </button>
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
      font-family: var(--ahig-font-sans);
      color: var(--ahig-label-primary);
    }

    :host([hidden]) {
      display: none;
    }

    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-search-field {
      display: flex;
      width: 100%;
      min-width: 0;
    }

    .ahig-search-field__shell {
      display: flex;
      align-items: center;
      gap: var(--ahig-space-2);
      width: 100%;
      min-width: 0;
      min-height: var(--ahig-control-height-regular);
      padding-inline: var(--ahig-space-3);
      border-radius: var(--ahig-radius-input);
      transition:
        border-color var(--ahig-duration-fast) var(--ahig-ease-out),
        box-shadow var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .ahig-search-field__shell {
        min-height: var(--ahig-touch-target);
      }
    }

    .ahig-search-field__shell:focus-within {
      border-color: var(--ahig-accent);
      box-shadow:
        0 0 0 3px var(--ahig-accent-soft),
        var(--ahig-glass-shadow);
    }

    .ahig-search-field--disabled {
      opacity: var(--ahig-opacity-disabled);
    }

    .ahig-search-field__icon {
      display: inline-flex;
      flex: 0 0 auto;
      color: var(--ahig-label-secondary);
    }

    .ahig-search-field__input {
      flex: 1 1 auto;
      min-width: 0;
      width: 100%;
      border: 0;
      background: transparent;
      padding-block: var(--ahig-space-2);
      font: inherit;
      font-family: var(--ahig-font-sans);
      font-size: var(--ahig-font-size-subhead);
      line-height: var(--ahig-line-height-subhead);
      color: var(--ahig-label-primary);
      outline: none;
    }

    .ahig-search-field__input::placeholder {
      color: var(--ahig-label-tertiary);
    }

    .ahig-search-field__input::-webkit-search-decoration,
    .ahig-search-field__input::-webkit-search-cancel-button {
      -webkit-appearance: none;
      appearance: none;
    }

    .ahig-search-field__clear {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      width: 28px;
      height: 28px;
      padding: 0;
      border: 0;
      border-radius: var(--ahig-radius-circle);
      background: transparent;
      color: var(--ahig-label-secondary);
      cursor: pointer;
      transition:
        background-color var(--ahig-duration-instant) var(--ahig-ease-out),
        color var(--ahig-duration-instant) var(--ahig-ease-out);
    }

    .ahig-search-field__clear:hover {
      background-color: var(--ahig-fill-tertiary);
      color: var(--ahig-label-primary);
    }

    .ahig-search-field__clear:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    @media (pointer: coarse) {
      .ahig-search-field__clear {
        width: var(--ahig-touch-target);
        height: var(--ahig-touch-target);
        min-width: var(--ahig-touch-target);
      }
    }
  `,
})
export class AhigSearchFieldComponent implements ControlValueAccessor {
  private readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly placeholder = input<string>('');
  readonly ariaLabel = input<string>('Buscar');
  readonly clearLabel = input<string>('Limpar busca');
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly value = model<string>('');

  /** Emitido quando o usuário limpa o campo (botão ou `Esc`). */
  readonly cleared = output<void>();

  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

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
    const next = (event.target as HTMLInputElement).value;
    this.applyValue(next);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !this.value() || this.isDisabled()) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.clear();
  }

  protected onBlur(): void {
    this.onTouched();
  }

  protected clear(): void {
    if (this.isDisabled() || !this.value()) {
      return;
    }

    this.applyValue('');
    this.cleared.emit();
    this.inputRef()?.nativeElement.focus();
  }

  private applyValue(next: string): void {
    this.value.set(next);
    this.onChange(next);
  }
}
