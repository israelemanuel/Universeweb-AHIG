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
  output,
  signal,
  viewChild,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { GsapPresetsService, type AhigAnimation } from '../../../core/animations/gsap-presets';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigBadgeComponent } from '../badge/ahig-badge.component';
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';

export interface AhigAutocompleteOption<T = unknown> {
  readonly label: string;
  readonly value: T;
  readonly subtitle?: string;
  readonly icon?: AhigIconName;
  readonly badge?: string;
  readonly disabled?: boolean;
}

let nextAutocompleteId = 0;

const AUTOCOMPLETE_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 6 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -6 },
];

/**
 * AHIG Autocomplete — combobox acessível com filtragem local ou reativa (`queryChange`),
 * criação opcional (`allowCreate`), `@angular/cdk/overlay` e Liquid Glass.
 */
@Component({
  selector: 'ahig-autocomplete',
  imports: [
    CdkOverlayOrigin,
    CdkConnectedOverlay,
    LiquidGlassDirective,
    SpotlightBorderDirective,
    AhigBadgeComponent,
    AhigIconComponent,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AhigAutocompleteComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-ac"
      [class.ahig-ac--invalid]="!!error()"
      [class.ahig-ac--disabled]="isDisabled()"
    >
      @if (label()) {
        <label class="ahig-ac__label" [for]="inputId">
          {{ label() }}
          @if (required()) {
            <span class="ahig-ac__req" aria-hidden="true">*</span>
          }
        </label>
      }

      <div
        #triggerShell
        #origin="cdkOverlayOrigin"
        cdkOverlayOrigin
        class="ahig-ac__shell"
        [class.ahig-ac__shell--focused]="focused() || isOpen()"
        ahigGlass="surface-input"
        [ahigSpotlight]="!isDisabled()"
        [ahigSpotlightRadius]="200"
        (click)="focusAndOpen()"
      >
        @if (prefixIcon(); as iconName) {
          <ahig-icon class="ahig-ac__prefix" [name]="iconName" [size]="16" />
        }

        <input
          #inputEl
          type="text"
          class="ahig-ac__input"
          [id]="inputId"
          role="combobox"
          aria-autocomplete="list"
          [attr.aria-expanded]="isOpen()"
          [attr.aria-controls]="isOpen() ? listboxId : null"
          [attr.aria-activedescendant]="isOpen() ? activeDescendantId() : null"
          [attr.aria-label]="!label() ? (ariaLabel() || placeholder()) : null"
          [attr.aria-invalid]="error() ? 'true' : null"
          [attr.aria-describedby]="describedById()"
          [value]="inputText()"
          [placeholder]="placeholder()"
          [disabled]="isDisabled()"
          [required]="required()"
          autocomplete="off"
          (input)="onInput($event)"
          (focus)="onFocus()"
          (blur)="onBlur()"
          (keydown)="onKeyDown($event)"
        />

        <div class="ahig-ac__actions">
          @if (clearable() && inputText() && !isDisabled()) {
            <button
              type="button"
              class="ahig-ac__icon-btn"
              aria-label="Limpar seleção"
              (pointerdown)="$event.preventDefault()"
              (click)="$event.stopPropagation(); clear()"
            >
              <ahig-icon name="close" [size]="14" />
            </button>
          }

          <button
            type="button"
            class="ahig-ac__icon-btn"
            [class.ahig-ac__chevron--open]="isOpen()"
            aria-label="Alternar lista de opções"
            [disabled]="isDisabled()"
            (pointerdown)="$event.preventDefault()"
            (click)="$event.stopPropagation(); toggleOpen()"
          >
            <ahig-icon name="chevron-down" [size]="15" />
          </button>
        </div>
      </div>

      @if (error()) {
        <span class="ahig-ac__error" [id]="messageId" role="alert">{{ error() }}</span>
      } @else if (hint()) {
        <span class="ahig-ac__hint" [id]="messageId">{{ hint() }}</span>
      }

      <ng-template
        cdkConnectedOverlay
        [cdkConnectedOverlayOrigin]="origin"
        [cdkConnectedOverlayOpen]="isOpen()"
        [cdkConnectedOverlayHasBackdrop]="false"
        [cdkConnectedOverlayPositions]="positions"
        [cdkConnectedOverlayWidth]="overlayWidth()"
        [cdkConnectedOverlayViewportMargin]="8"
        (overlayOutsideClick)="onOutsideClick($event)"
        (detach)="onDetach()"
      >
        <div
          #panelEl
          class="ahig-ac__panel"
          ahigGlass="surface-popover"
          ahigSpotlight
          [ahigSpotlightRadius]="240"
        >
          @if (panelHeaderTitle()) {
            <div class="ahig-ac__phead">
              <span>{{ panelHeaderTitle() }} ({{ filteredOptions().length }})</span>
              @if (loading()) {
                <span>Carregando...</span>
              }
            </div>
          }

          <div
            class="ahig-ac__list"
            role="listbox"
            [id]="listboxId"
            [attr.aria-label]="label() || ariaLabel() || placeholder()"
          >
            @if (shouldShowCreate()) {
              <div
                class="ahig-ac__opt ahig-ac__opt--create"
                role="option"
                [id]="createOptionId"
                [class.ahig-ac__opt--active]="activeIndex() === createItemIndex()"
                aria-selected="false"
                (pointerdown)="$event.preventDefault()"
                (mouseenter)="activeIndex.set(createItemIndex())"
                (click)="createFromInput()"
              >
                <span class="ahig-ac__omain">
                  <ahig-icon name="plus" [size]="15" />
                  <span>{{ createLabel() }}: <strong>"{{ trimmedQuery() }}"</strong></span>
                </span>
                <ahig-badge tone="accent" size="sm">Novo</ahig-badge>
              </div>
            }

            @for (option of filteredOptions(); track option.value; let i = $index) {
              <div
                class="ahig-ac__opt"
                role="option"
                [id]="optionDomId(i)"
                [class.ahig-ac__opt--selected]="option.value === value()"
                [class.ahig-ac__opt--active]="activeIndex() === i"
                [class.ahig-ac__opt--disabled]="option.disabled"
                [attr.aria-selected]="option.value === value()"
                [attr.aria-disabled]="option.disabled ? 'true' : null"
                (pointerdown)="$event.preventDefault()"
                (mouseenter)="!option.disabled && activeIndex.set(i)"
                (click)="selectOption(option)"
              >
                <span class="ahig-ac__omain">
                  @if (option.icon) {
                    <ahig-icon class="ahig-ac__oicon" [name]="option.icon" [size]="15" />
                  }
                  <span class="ahig-ac__ocopy">
                    <span class="ahig-ac__otitle">{{ option.label }}</span>
                    @if (option.subtitle) {
                      <span class="ahig-ac__osub">{{ option.subtitle }}</span>
                    }
                  </span>
                </span>
                @if (option.badge) {
                  <ahig-badge tone="neutral" size="sm">{{ option.badge }}</ahig-badge>
                }
              </div>
            }

            @if (filteredOptions().length === 0 && !shouldShowCreate()) {
              <p class="ahig-ac__empty">{{ loading() ? 'Buscando...' : emptyMessage() }}</p>
            }
          </div>
        </div>
      </ng-template>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }
    p { margin: 0; }

    .ahig-ac { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .ahig-ac__label { display: inline-flex; gap: 4px; font-size: var(--ahig-font-size-footnote); font-weight: var(--ahig-font-weight-semibold); padding-inline: 2px; }
    .ahig-ac__req, .ahig-ac__error { color: var(--ahig-destructive); }

    .ahig-ac__shell {
      position: relative; display: flex; align-items: center; gap: var(--ahig-space-2);
      min-height: var(--ahig-control-height-regular); padding-inline: var(--ahig-space-3); border-radius: var(--ahig-radius-input);
      transition: border-color var(--ahig-duration-fast) var(--ahig-ease-out), box-shadow var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .ahig-ac__shell { min-height: var(--ahig-touch-target); }
    }

    .ahig-ac__shell--focused { border-color: var(--ahig-accent); box-shadow: 0 0 0 3px var(--ahig-focus-ring); }
    .ahig-ac--invalid .ahig-ac__shell { border-color: var(--ahig-destructive); }
    .ahig-ac--disabled { opacity: var(--ahig-opacity-disabled); pointer-events: none; }

    .ahig-ac__prefix, .ahig-ac__hint, .ahig-ac__osub, .ahig-ac__oicon, .ahig-ac__empty, .ahig-ac__phead { color: var(--ahig-label-secondary); }

    .ahig-ac__input {
      width: 100%; min-width: 0; border: 0; outline: none; background: transparent;
      font: inherit; font-size: var(--ahig-font-size-callout); color: var(--ahig-label-primary);
    }

    .ahig-ac__input::placeholder { color: var(--ahig-label-secondary); }
    .ahig-ac__actions { display: inline-flex; align-items: center; gap: 2px; flex: 0 0 auto; }

    .ahig-ac__icon-btn {
      display: inline-flex; align-items: center; justify-content: center;
      width: 28px; height: 28px; padding: 0; border: 0; border-radius: var(--ahig-radius-circle);
      background: transparent; color: var(--ahig-label-secondary); cursor: pointer;
      transition: background-color var(--ahig-duration-fast) var(--ahig-ease-out), transform var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-ac__icon-btn:hover { background-color: var(--ahig-fill-tertiary); color: var(--ahig-label-primary); }
    .ahig-ac__chevron--open { transform: rotate(180deg); }

    .ahig-ac__hint { font-size: var(--ahig-font-size-caption1); padding-inline: 2px; }
    .ahig-ac__error { font-size: var(--ahig-font-size-caption1); font-weight: var(--ahig-font-weight-medium); padding-inline: 2px; }

    .ahig-ac__panel { display: flex; flex-direction: column; width: 100%; max-height: 290px; padding: var(--ahig-space-1); border-radius: var(--ahig-radius-lg); overflow: hidden; }
    .ahig-ac__phead { display: flex; justify-content: space-between; gap: var(--ahig-space-2); padding: var(--ahig-space-1) var(--ahig-space-2); font-size: var(--ahig-font-size-caption2); border-bottom: 1px solid var(--ahig-separator); margin-bottom: var(--ahig-space-1); }
    .ahig-ac__list { display: flex; flex-direction: column; gap: 2px; overflow-y: auto; max-height: 245px; }

    .ahig-ac__opt {
      display: flex; align-items: center; justify-content: space-between; gap: var(--ahig-space-2);
      min-height: 40px; padding: var(--ahig-space-2) var(--ahig-space-3); border-radius: var(--ahig-radius-sm);
      cursor: pointer; user-select: none; transition: background-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-ac__opt--active:not(.ahig-ac__opt--disabled),
    .ahig-ac__opt:hover:not(.ahig-ac__opt--disabled) { background-color: var(--ahig-fill-tertiary); }
    .ahig-ac__opt--selected { background-color: var(--ahig-accent-soft); }
    .ahig-ac__opt--disabled { opacity: var(--ahig-opacity-disabled); cursor: not-allowed; }
    .ahig-ac__opt--create { color: var(--ahig-accent); }

    .ahig-ac__omain { display: flex; align-items: center; gap: var(--ahig-space-2); min-width: 0; flex: 1 1 auto; }
    .ahig-ac__ocopy { display: flex; flex-direction: column; min-width: 0; }
    .ahig-ac__otitle { font-size: var(--ahig-font-size-subhead); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ahig-ac__osub { font-size: var(--ahig-font-size-caption1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ahig-ac__empty { padding: var(--ahig-space-3); text-align: center; font-size: var(--ahig-font-size-footnote); }
  `,
})
export class AhigAutocompleteComponent implements ControlValueAccessor {
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly shellRef = viewChild<ElementRef<HTMLElement>>('triggerShell');
  private readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('inputEl');
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelEl');

  readonly label = input<string>('');
  readonly ariaLabel = input<string | null>(null);
  readonly placeholder = input<string>('Digite para buscar...');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly prefixIcon = input<AhigIconName | null>('search');
  readonly options = input<readonly AhigAutocompleteOption[]>([]);
  readonly displayWith = input<((optionOrValue: unknown) => string) | null>(null);
  readonly filterFn = input<((option: AhigAutocompleteOption, query: string) => boolean) | null>(null);
  readonly allowCreate = input(false, { transform: booleanAttribute });
  readonly allowCustom = input(false, { transform: booleanAttribute });
  readonly createLabel = input<string>('Cadastrar novo');
  readonly panelHeaderTitle = input<string>('');
  readonly emptyMessage = input<string>('Nenhuma opção encontrada');
  readonly clearable = input(true, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly value = model<unknown>(null);
  readonly query = model<string>('');
  readonly optionSelected = output<AhigAutocompleteOption>();
  readonly created = output<string>();

  protected readonly positions = AUTOCOMPLETE_POSITIONS;
  protected readonly isOpen = signal(false);
  protected readonly focused = signal(false);
  protected readonly activeIndex = signal(-1);
  protected readonly inputText = signal('');
  protected readonly shellWidth = signal(0);
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly overlayWidth = computed(() => (this.shellWidth() > 0 ? this.shellWidth() : 'auto'));

  private readonly uid = ++nextAutocompleteId;
  protected readonly inputId = `ahig-ac-${this.uid}`;
  protected readonly listboxId = `ahig-ac-list-${this.uid}`;
  protected readonly messageId = `ahig-ac-msg-${this.uid}`;
  protected readonly createOptionId = `ahig-ac-create-${this.uid}`;
  protected readonly describedById = computed(() => (this.error() || this.hint() ? this.messageId : null));
  protected readonly trimmedQuery = computed(() => this.inputText().trim());

  protected readonly filteredOptions = computed(() => {
    const list = this.options();
    const raw = this.trimmedQuery();
    if (!raw) return list;

    const customFilter = this.filterFn();
    if (customFilter) {
      return list.filter((opt) => customFilter(opt, raw));
    }

    const lower = raw.toLowerCase();
    return list.filter(
      (opt) =>
        opt.label.toLowerCase().includes(lower) ||
        String(opt.value ?? '').toLowerCase().includes(lower) ||
        (opt.subtitle?.toLowerCase().includes(lower) ?? false),
    );
  });

  protected readonly shouldShowCreate = computed(() => {
    if (!this.allowCreate() && !this.allowCustom()) return false;
    const term = this.trimmedQuery();
    if (!term) return false;
    const lower = term.toLowerCase();
    return !this.options().some((opt) => opt.label.toLowerCase() === lower);
  });

  protected readonly createItemIndex = computed(() => this.filteredOptions().length);

  protected readonly activeDescendantId = computed(() => {
    const idx = this.activeIndex();
    const list = this.filteredOptions();
    if (idx >= 0 && idx < list.length) return this.optionDomId(idx);
    if (this.shouldShowCreate() && idx === list.length) return this.createOptionId;
    return null;
  });

  private onChange: (value: unknown) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  private panelAnim?: AhigAnimation;

  constructor() {
    effect(() => {
      const currentVal = this.value();
      const opts = this.options();
      if (!this.focused() && !this.isOpen()) {
        this.inputText.set(this.resolveDisplayText(currentVal, opts));
      }
    });

    this.destroyRef.onDestroy(() => this.panelAnim?.revert());
  }

  writeValue(value: unknown): void {
    this.value.set(value);
    this.inputText.set(this.resolveDisplayText(value, this.options()));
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

  protected optionDomId(index: number): string {
    return `ahig-ac-${this.uid}-opt-${index}`;
  }

  open(): void {
    if (this.isDisabled() || this.isOpen()) return;
    this.syncShellWidth();
    this.isOpen.set(true);
    this.activeIndex.set(this.filteredOptions().length > 0 ? 0 : -1);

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

  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.activeIndex.set(-1);
  }

  toggleOpen(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.focusAndOpen();
    }
  }

  focusAndOpen(): void {
    if (this.isDisabled()) return;
    if (this.isBrowser) {
      this.inputRef()?.nativeElement.focus();
    }
    this.open();
  }

  selectOption(option: AhigAutocompleteOption): void {
    if (option.disabled || this.isDisabled()) return;
    const text = this.resolveOptionText(option);
    this.value.set(option.value);
    this.inputText.set(text);
    this.query.set(text);
    this.onChange(option.value);
    this.onTouched();
    this.optionSelected.emit(option);
    this.close();
  }

  createFromInput(): void {
    const term = this.trimmedQuery();
    if (!term || this.isDisabled()) return;
    this.value.set(term);
    this.inputText.set(term);
    this.query.set(term);
    this.onChange(term);
    this.onTouched();
    this.created.emit(term);
    this.close();
  }

  clear(): void {
    if (this.isDisabled()) return;
    this.value.set(null);
    this.inputText.set('');
    this.query.set('');
    this.onChange(null);
    this.onTouched();
    this.activeIndex.set(this.filteredOptions().length > 0 ? 0 : -1);
    if (this.isBrowser) {
      this.inputRef()?.nativeElement.focus();
    }
  }

  protected onFocus(): void {
    this.focused.set(true);
    this.open();
  }

  protected onBlur(): void {
    this.focused.set(false);
    this.onTouched();
    if (this.allowCustom()) {
      const typed = this.trimmedQuery();
      const nextVal = typed || null;
      if (nextVal !== this.value()) {
        this.value.set(nextVal);
        this.onChange(nextVal);
      }
      return;
    }
    this.inputText.set(this.resolveDisplayText(this.value(), this.options()));
  }

  protected onInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.inputText.set(next);
    this.query.set(next);
    if (this.allowCustom()) {
      const customVal = next.trim() || null;
      this.value.set(customVal);
      this.onChange(customVal);
    }
    if (!this.isOpen()) {
      this.open();
    }
    this.activeIndex.set(this.filteredOptions().length > 0 ? 0 : this.shouldShowCreate() ? 0 : -1);
  }

  protected onOutsideClick(event: MouseEvent): void {
    const target = event.target as Node | null;
    const hostEl = this.shellRef()?.nativeElement;
    if (target && hostEl?.contains(target)) return;
    this.close();
  }

  protected onDetach(): void {
    this.close();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const list = this.filteredOptions();
    const hasCreate = this.shouldShowCreate();
    const total = list.length + (hasCreate ? 1 : 0);

    if (event.key === 'Escape') {
      if (this.isOpen()) {
        event.preventDefault();
        this.close();
      }
      return;
    }

    if (event.key === 'Tab') {
      this.close();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.open();
        return;
      }
      if (total > 0) {
        this.activeIndex.set(this.nextEnabledIndex(this.activeIndex(), 1, list, total));
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.open();
        return;
      }
      if (total > 0) {
        this.activeIndex.set(this.nextEnabledIndex(this.activeIndex(), -1, list, total));
      }
      return;
    }

    if (event.key === 'Enter' && this.isOpen()) {
      const idx = this.activeIndex();
      if (idx >= 0 && idx < list.length && !list[idx]?.disabled) {
        event.preventDefault();
        this.selectOption(list[idx]);
      } else if (hasCreate && (idx === list.length || list.length === 0)) {
        event.preventDefault();
        this.createFromInput();
      } else if (list.length > 0 && !list[0].disabled) {
        event.preventDefault();
        this.selectOption(list[0]);
      }
    }
  }

  private nextEnabledIndex(
    current: number,
    delta: 1 | -1,
    list: readonly AhigAutocompleteOption[],
    total: number,
  ): number {
    if (total === 0) return -1;
    let idx = current;
    for (let step = 0; step < total; step++) {
      idx = idx < 0 ? (delta > 0 ? 0 : total - 1) : (idx + delta + total) % total;
      if (idx >= list.length || !list[idx]?.disabled) {
        return idx;
      }
    }
    return -1;
  }

  private resolveOptionText(option: AhigAutocompleteOption): string {
    const fn = this.displayWith();
    return fn ? fn(option) : option.label;
  }

  private resolveDisplayText(val: unknown, list: readonly AhigAutocompleteOption[]): string {
    const match = list.find((opt) => opt.value === val);
    if (match) return this.resolveOptionText(match);
    const fn = this.displayWith();
    if (fn && val !== null && val !== undefined && val !== '') return fn(val);
    if (this.allowCustom() && val !== null && val !== undefined) return String(val);
    return '';
  }

  private syncShellWidth(): void {
    if (!this.isBrowser) return;
    const width = this.shellRef()?.nativeElement.getBoundingClientRect().width ?? 0;
    this.shellWidth.set(Math.round(width));
  }
}
