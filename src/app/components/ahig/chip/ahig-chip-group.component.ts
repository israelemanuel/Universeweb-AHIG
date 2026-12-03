import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { AhigChipComponent } from './ahig-chip.component';
import type { AhigChipSelectionMode } from './chip.types';

export type AhigChipValue = string | string[] | null;

/**
 * AHIG Chip Group — agrupa chips com seleção `single`/`multiple`/`none`,
 * roving tabindex, navegação por setas/Home/End e `ControlValueAccessor`.
 *
 * ```html
 * <ahig-chip-group selectionMode="multiple" [(value)]="filters">
 *   <ahig-chip value="angular">Angular</ahig-chip>
 *   <ahig-chip value="ssr">SSR</ahig-chip>
 * </ahig-chip-group>
 * ```
 */
@Component({
  selector: 'ahig-chip-group',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AhigChipGroupComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-chip-group"
      [class.ahig-chip-group--scroll]="scrollable()"
      [class.ahig-chip-group--wrap]="wrap()"
      [class.ahig-chip-group--disabled]="isDisabled()"
      [attr.role]="selectionMode() === 'single' ? 'radiogroup' : 'group'"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-disabled]="isDisabled() ? 'true' : null"
      (click)="onHostClick($event)"
      (keydown)="onHostKeydown($event)"
    >
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: block;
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

    .ahig-chip-group {
      display: flex;
      align-items: center;
      gap: var(--ahig-gap-tight);
      min-width: 0;
      max-width: 100%;
    }

    .ahig-chip-group--wrap {
      flex-wrap: wrap;
    }

    .ahig-chip-group--scroll {
      flex-wrap: nowrap;
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
      padding-block: 2px;
    }

    .ahig-chip-group--scroll::-webkit-scrollbar {
      display: none;
    }

    .ahig-chip-group--scroll > * {
      flex: 0 0 auto;
    }

    .ahig-chip-group--disabled {
      opacity: var(--ahig-opacity-disabled);
    }
  `,
})
export class AhigChipGroupComponent implements ControlValueAccessor {
  private readonly document = inject(DOCUMENT);
  private readonly chips = contentChildren(AhigChipComponent);
  private readonly formDisabled = signal(false);
  private readonly activeIndex = signal(0);

  readonly selectionMode = input<AhigChipSelectionMode>('single');
  readonly ariaLabel = input<string>('Filtros');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly scrollable = input(false, { transform: booleanAttribute });
  readonly wrap = input(false, { transform: booleanAttribute });

  /** `string` em `single`; `string[]` em `multiple`; `null` em `none`. */
  readonly value = model<AhigChipValue>(null);
  readonly removed = output<string>();

  private onChange: (value: AhigChipValue) => void = () => {};
  private onTouched: () => void = () => {};

  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  constructor() {
    effect(() => {
      // Dependências: chips, modo e valor.
      this.syncChips();
    });

    afterNextRender(() => this.syncChips());
  }

  writeValue(value: AhigChipValue): void {
    this.value.set(this.normalizeValue(value));
  }

  registerOnChange(fn: (value: AhigChipValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  private normalizeValue(value: AhigChipValue): AhigChipValue {
    if (this.selectionMode() === 'multiple') {
      return Array.isArray(value) ? value : [];
    }
    if (this.selectionMode() === 'none') {
      return null;
    }
    return typeof value === 'string' ? value : null;
  }

  private isSelected(chip: AhigChipComponent): boolean {
    const value = this.value();
    if (this.selectionMode() === 'multiple') {
      return Array.isArray(value) && value.includes(chip.value());
    }
    return this.selectionMode() === 'single' && value === chip.value();
  }

  private syncChips(): void {
    const chips = this.chips();
    if (chips.length === 0) {
      return;
    }

    const mode = this.selectionMode();
    const enabled = chips.filter((chip) => !chip.disabled());
    const active = enabled[this.activeIndex() % Math.max(1, enabled.length)] ?? enabled[0];

    for (const chip of chips) {
      chip.setGrouped(mode);
      chip.syncSelected(this.isSelected(chip));
      chip.setTabIndex(chip === active && !this.isDisabled() ? 0 : -1);
    }
  }

  protected onHostClick(event: MouseEvent): void {
    if (this.isDisabled()) {
      return;
    }

    const target = event.target as HTMLElement | null;
    const chipElement = target?.closest('ahig-chip') as HTMLElement | null;
    if (!chipElement) {
      return;
    }

    const chip = this.chips().find((item) => item.nativeElement === chipElement);
    if (!chip || chip.disabled()) {
      return;
    }

    if (target?.closest('[data-ahig-chip-remove]')) {
      this.removed.emit(chip.value());
      this.removeFromValue(chip.value());
      return;
    }

    this.selectChip(chip);
  }

  protected onHostKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }

    const key = event.key;
    if (
      key !== 'ArrowRight' &&
      key !== 'ArrowLeft' &&
      key !== 'ArrowDown' &&
      key !== 'ArrowUp' &&
      key !== 'Home' &&
      key !== 'End'
    ) {
      return;
    }

    const chips = this.chips().filter((chip) => !chip.disabled());
    if (chips.length === 0) {
      return;
    }

    const current = chips.findIndex((chip) => chip.nativeElement.contains(this.document.activeElement));
    let next = current < 0 ? 0 : current;

    if (key === 'ArrowRight' || key === 'ArrowDown') next = (next + 1) % chips.length;
    else if (key === 'ArrowLeft' || key === 'ArrowUp') next = (next - 1 + chips.length) % chips.length;
    else if (key === 'Home') next = 0;
    else if (key === 'End') next = chips.length - 1;

    event.preventDefault();
    this.activeIndex.set(next);
    chips.forEach((chip, index) => chip.setTabIndex(index === next ? 0 : -1));
    chips[next]?.focus();

    if (this.selectionMode() === 'single') {
      this.selectChip(chips[next]);
    }
  }

  private selectChip(chip: AhigChipComponent): void {
    const mode = this.selectionMode();
    if (mode === 'none') {
      this.onTouched();
      return;
    }

    if (mode === 'single') {
      const next = chip.value();
      this.value.set(next);
      this.onChange(next);
    } else {
      const current = Array.isArray(this.value()) ? [...this.value() as string[]] : [];
      const index = current.indexOf(chip.value());
      if (index >= 0) {
        current.splice(index, 1);
      } else {
        current.push(chip.value());
      }
      this.value.set(current);
      this.onChange(current);
    }

    this.onTouched();
    this.syncChips();
  }

  private removeFromValue(value: string): void {
    if (this.selectionMode() === 'multiple' && Array.isArray(this.value())) {
      const next = (this.value() as string[]).filter((item) => item !== value);
      this.value.set(next);
      this.onChange(next);
    } else if (this.selectionMode() === 'single' && this.value() === value) {
      this.value.set(null);
      this.onChange(null);
    }

    this.syncChips();
  }
}
