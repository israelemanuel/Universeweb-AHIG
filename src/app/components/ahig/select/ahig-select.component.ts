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
  contentChildren,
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
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';
import {
  AHIG_SELECT_COORDINATOR,
  AhigOptionComponent,
  type AhigSelectCoordinator,
} from './ahig-option.component';

let nextSelectId = 0;

const OVERLAY_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 6 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -6 },
];

/**
 * AHIG Select — seletor suspenso em Liquid Glass com `@angular/cdk/overlay`,
 * `ControlValueAccessor`, busca interna opcional e navegação completa por teclado.
 */
@Component({
  selector: 'ahig-select',
  imports: [
    CdkOverlayOrigin,
    CdkConnectedOverlay,
    LiquidGlassDirective,
    SpotlightBorderDirective,
    AhigIconComponent,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AhigSelectComponent),
      multi: true,
    },
    {
      provide: AHIG_SELECT_COORDINATOR,
      useExisting: forwardRef(() => AhigSelectComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-select"
      [class.ahig-select--invalid]="!!error()"
      [class.ahig-select--disabled]="isDisabled()"
    >
      @if (label()) {
        <label class="ahig-select__label" [id]="labelId" [for]="triggerId">
          {{ label() }}
          @if (required()) {
            <span class="ahig-select__req" aria-hidden="true">*</span>
          }
        </label>
      }

      <button
        #triggerBtn
        #origin="cdkOverlayOrigin"
        cdkOverlayOrigin
        type="button"
        class="ahig-select__trigger"
        [class.ahig-select__trigger--open]="isOpen()"
        [id]="triggerId"
        role="combobox"
        aria-haspopup="listbox"
        [attr.aria-expanded]="isOpen()"
        [attr.aria-controls]="isOpen() ? listboxId : null"
        [attr.aria-activedescendant]="isOpen() ? activeOptionId() : null"
        [attr.aria-labelledby]="label() ? labelId : null"
        [attr.aria-label]="!label() ? (ariaLabel() || placeholder()) : null"
        [attr.aria-invalid]="error() ? 'true' : null"
        [attr.aria-describedby]="describedById()"
        [disabled]="isDisabled()"
        ahigGlass="surface-input"
        [ahigSpotlight]="!isDisabled()"
        [ahigSpotlightRadius]="200"
        (click)="toggle()"
        (keydown)="onTriggerKeyDown($event)"
        (blur)="onTriggerBlur()"
      >
        <span class="ahig-select__value">
          @if (resolvedIcon(); as iconName) {
            <ahig-icon class="ahig-select__icon" [name]="iconName" [size]="16" />
          }
          <span class="ahig-select__text" [class.ahig-select__text--placeholder]="!hasSelection()">
            {{ displayLabel() }}
          </span>
        </span>

        <ahig-icon
          class="ahig-select__chevron"
          [class.ahig-select__chevron--open]="isOpen()"
          name="chevron-down"
          [size]="16"
        />
      </button>

      @if (error()) {
        <span class="ahig-select__error" [id]="messageId" role="alert">{{ error() }}</span>
      } @else if (hint()) {
        <span class="ahig-select__hint" [id]="messageId">{{ hint() }}</span>
      }

      <ng-template
        cdkConnectedOverlay
        [cdkConnectedOverlayOrigin]="origin"
        [cdkConnectedOverlayOpen]="isOpen()"
        [cdkConnectedOverlayHasBackdrop]="true"
        cdkConnectedOverlayBackdropClass="cdk-overlay-transparent-backdrop"
        [cdkConnectedOverlayPositions]="positions"
        [cdkConnectedOverlayWidth]="overlayWidth()"
        [cdkConnectedOverlayViewportMargin]="8"
        (backdropClick)="close(true)"
        (detach)="onOverlayDetach()"
      >
        <div
          #panelEl
          class="ahig-select__panel"
          ahigGlass="surface-popover"
          ahigSpotlight
          [ahigSpotlightRadius]="240"
        >
          @if (searchable()) {
            <div class="ahig-select__search">
              <ahig-icon class="ahig-select__search-icon" name="search" [size]="15" />
              <input
                type="search"
                class="ahig-select__search-input"
                [value]="searchQuery()"
                [placeholder]="searchPlaceholder()"
                [attr.aria-label]="searchPlaceholder()"
                (input)="onSearchInput($event)"
                (keydown)="onSearchKeyDown($event)"
              />
            </div>
          }

          <div
            class="ahig-select__list"
            role="listbox"
            [id]="listboxId"
            [attr.aria-labelledby]="label() ? labelId : null"
            [attr.aria-label]="!label() ? (ariaLabel() || placeholder()) : null"
          >
            <ng-content />

            @if (searchable() && visibleOptions().length === 0) {
              <p class="ahig-select__empty">{{ emptyMessage() }}</p>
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

    .ahig-select { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .ahig-select__label { display: inline-flex; gap: 4px; font-size: var(--ahig-font-size-footnote); font-weight: var(--ahig-font-weight-semibold); padding-inline: 2px; }
    .ahig-select__req, .ahig-select__error { color: var(--ahig-destructive); }

    .ahig-select__trigger {
      position: relative; display: flex; align-items: center; justify-content: space-between; gap: var(--ahig-space-2);
      width: 100%; min-height: var(--ahig-control-height-regular); padding: 0 var(--ahig-space-3);
      border-radius: var(--ahig-radius-input); font: inherit; font-size: var(--ahig-font-size-callout);
      color: var(--ahig-label-primary); text-align: start; cursor: pointer; -webkit-tap-highlight-color: transparent;
      transition: border-color var(--ahig-duration-fast) var(--ahig-ease-out), box-shadow var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .ahig-select__trigger { min-height: var(--ahig-touch-target); }
    }

    .ahig-select__trigger:focus-visible,
    .ahig-select__trigger--open {
      outline: none;
      border-color: var(--ahig-accent);
      box-shadow: 0 0 0 3px var(--ahig-focus-ring);
    }

    .ahig-select--invalid .ahig-select__trigger { border-color: var(--ahig-destructive); }
    .ahig-select--disabled { opacity: var(--ahig-opacity-disabled); pointer-events: none; }

    .ahig-select__value { display: flex; align-items: center; gap: var(--ahig-space-2); min-width: 0; flex: 1 1 auto; }
    .ahig-select__icon, .ahig-select__chevron, .ahig-select__search-icon, .ahig-select__hint, .ahig-select__empty { color: var(--ahig-label-secondary); }
    .ahig-select__text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ahig-select__text--placeholder { color: var(--ahig-label-secondary); }
    .ahig-select__chevron { transition: transform var(--ahig-duration-fast) var(--ahig-ease-out); }
    .ahig-select__chevron--open { transform: rotate(180deg); }

    .ahig-select__hint { font-size: var(--ahig-font-size-caption1); padding-inline: 2px; }
    .ahig-select__error { font-size: var(--ahig-font-size-caption1); font-weight: var(--ahig-font-weight-medium); padding-inline: 2px; }

    .ahig-select__panel {
      display: flex; flex-direction: column; width: 100%; max-height: 280px;
      padding: var(--ahig-space-1); border-radius: var(--ahig-radius-lg); overflow: hidden;
    }

    .ahig-select__search {
      display: flex; align-items: center; gap: var(--ahig-space-2);
      padding: var(--ahig-space-2); margin-bottom: var(--ahig-space-1);
      border-bottom: 1px solid var(--ahig-separator);
    }

    .ahig-select__search-input {
      width: 100%; min-width: 0; border: 0; outline: none; background: transparent;
      font: inherit; font-size: var(--ahig-font-size-subhead); color: var(--ahig-label-primary);
    }

    .ahig-select__search-input::placeholder { color: var(--ahig-label-secondary); }
    .ahig-select__list { display: flex; flex-direction: column; gap: 2px; overflow-y: auto; max-height: 230px; }
    .ahig-select__empty { padding: var(--ahig-space-3); text-align: center; font-size: var(--ahig-font-size-footnote); }
  `,
})
export class AhigSelectComponent implements ControlValueAccessor, AhigSelectCoordinator {
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly triggerRef = viewChild<ElementRef<HTMLButtonElement>>('triggerBtn');
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelEl');
  private readonly optionItems = contentChildren(AhigOptionComponent, { descendants: true });

  readonly label = input<string>('');
  readonly ariaLabel = input<string | null>(null);
  readonly placeholder = input<string>('Selecione...');
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly searchable = input(false, { transform: booleanAttribute });
  readonly searchPlaceholder = input<string>('Filtrar opções...');
  readonly emptyMessage = input<string>('Nenhuma opção encontrada');
  readonly selectedText = input<string>('');
  readonly displayWith = input<((value: unknown) => string) | null>(null);
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly value = model<unknown>(null);

  protected readonly positions = OVERLAY_POSITIONS;
  protected readonly isOpen = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly activeOptionId = signal<string | null>(null);
  protected readonly triggerWidth = signal(0);
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly overlayWidth = computed(() =>
    this.triggerWidth() > 0 ? this.triggerWidth() : 'auto',
  );

  private readonly uid = ++nextSelectId;
  protected readonly triggerId = `ahig-select-${this.uid}`;
  protected readonly labelId = `ahig-select-lbl-${this.uid}`;
  protected readonly listboxId = `ahig-select-list-${this.uid}`;
  protected readonly messageId = `ahig-select-msg-${this.uid}`;
  protected readonly describedById = computed(() => (this.error() || this.hint() ? this.messageId : null));

  protected readonly selectedOption = computed(() =>
    this.optionItems().find((opt) => opt.value() === this.value()) ?? null,
  );

  protected readonly visibleOptions = computed(() =>
    this.optionItems().filter((opt) => !opt.disabled() && !opt.isHidden()),
  );

  protected readonly resolvedIcon = computed(() => this.selectedOption()?.icon() ?? null);

  protected readonly hasSelection = computed(() => {
    const val = this.value();
    return val !== null && val !== undefined && val !== '';
  });

  protected readonly displayLabel = computed(() => {
    const val = this.value();
    const resolver = this.displayWith();
    const resolved = resolver ? resolver(val)?.trim() : '';
    if (resolved) return resolved;
    const optLabel = this.selectedOption()?.resolvedLabel();
    if (optLabel) return optLabel;
    if (this.hasSelection() && this.selectedText().trim()) return this.selectedText().trim();
    return this.placeholder();
  });

  private onChange: (value: unknown) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  private panelAnim?: AhigAnimation;

  constructor() {
    this.destroyRef.onDestroy(() => this.panelAnim?.revert());
  }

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

  isOptionSelected(optionValue: unknown): boolean {
    return this.value() === optionValue;
  }

  isOptionActive(optionId: string): boolean {
    return this.activeOptionId() === optionId;
  }

  matchesSearch(label: string, value: unknown): boolean {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) return true;
    return label.toLowerCase().includes(query) || String(value ?? '').toLowerCase().includes(query);
  }

  highlightOption(optionId: string): void {
    this.activeOptionId.set(optionId);
  }

  selectOption(nextValue: unknown, _label: string, _icon: AhigIconName | null): void {
    if (this.isDisabled()) return;
    this.value.set(nextValue);
    this.onChange(nextValue);
    this.close(true);
  }

  open(): void {
    if (this.isDisabled() || this.isOpen()) return;
    this.syncTriggerWidth();
    this.searchQuery.set('');
    this.isOpen.set(true);

    const enabled = this.visibleOptions();
    const current = enabled.find((opt) => opt.value() === this.value()) ?? enabled[0] ?? null;
    this.activeOptionId.set(current?.optionId ?? null);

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
    this.searchQuery.set('');
    this.activeOptionId.set(null);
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

  protected onOverlayDetach(): void {
    this.isOpen.set(false);
    this.searchQuery.set('');
    this.activeOptionId.set(null);
  }

  protected onTriggerBlur(): void {
    if (!this.isOpen()) {
      this.onTouched();
    }
  }

  protected onSearchInput(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.searchQuery.set(query);
    const first = this.visibleOptions()[0];
    this.activeOptionId.set(first?.optionId ?? null);
  }

  protected onSearchKeyDown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === 'Escape') {
      this.handleOpenKeyDown(event);
    }
  }

  protected onTriggerKeyDown(event: KeyboardEvent): void {
    if (this.isDisabled()) return;

    if (!this.isOpen()) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.open();
      }
      return;
    }

    this.handleOpenKeyDown(event);
  }

  private handleOpenKeyDown(event: KeyboardEvent): void {
    const enabled = this.visibleOptions();
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close(true);
      return;
    }

    if (event.key === 'Tab') {
      this.close(false);
      return;
    }

    if (enabled.length === 0) return;

    const currentIdx = Math.max(
      0,
      enabled.findIndex((opt) => opt.optionId === this.activeOptionId()),
    );

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = enabled[(currentIdx + 1) % enabled.length];
      this.activeOptionId.set(next.optionId);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = enabled[(currentIdx - 1 + enabled.length) % enabled.length];
      this.activeOptionId.set(prev.optionId);
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.activeOptionId.set(enabled[0].optionId);
    } else if (event.key === 'End') {
      event.preventDefault();
      this.activeOptionId.set(enabled[enabled.length - 1].optionId);
    } else if (event.key === 'Enter' || (event.key === ' ' && !this.searchable())) {
      event.preventDefault();
      const target = enabled.find((opt) => opt.optionId === this.activeOptionId()) ?? enabled[0];
      target?.choose();
    }
  }

  private syncTriggerWidth(): void {
    if (!this.isBrowser) return;
    const width = this.triggerRef()?.nativeElement.getBoundingClientRect().width ?? 0;
    this.triggerWidth.set(Math.round(width));
  }
}
