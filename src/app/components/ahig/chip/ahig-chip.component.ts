import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';
import type { AhigChipSelectionMode, AhigChipSize, AhigChipVariant } from './chip.types';

let nextChipId = 0;

/**
 * AHIG Chip — filtro/ação compacta com estado selecionável.
 *
 * Normalmente usado dentro de `ahig-chip-group` (que controla seleção,
 * roving tabindex e CVA). Também funciona isolado com `[(selected)]`.
 */
@Component({
  selector: 'ahig-chip',
  imports: [AhigIconComponent, LiquidGlassDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ahig-chip"
      [class.ahig-chip--sm]="size() === 'sm'"
      [class.ahig-chip--lg]="size() === 'lg'"
      [class.ahig-chip--accent]="variant() === 'accent'"
      [class.ahig-chip--neutral]="variant() === 'neutral'"
      [class.ahig-chip--outline]="variant() === 'outline'"
      [class.ahig-chip--selected]="selected()"
      [class.ahig-chip--disabled]="disabled()"
      ahigGlass="button-pill"
      [ahigGlassDisabled]="variant() === 'outline'"
    >
      <button
        #main
        type="button"
        class="ahig-chip__main"
        [id]="chipId"
        [attr.role]="role()"
        [attr.aria-checked]="role() === 'radio' || role() === 'checkbox' ? selected() : null"
        [attr.aria-pressed]="role() === 'button' ? selected() : null"
        [attr.aria-label]="ariaLabel() || null"
        [attr.tabindex]="tabIndex()"
        [disabled]="disabled()"
        (click)="onSelect($event)"
      >
        @if (icon(); as iconName) {
          <ahig-icon class="ahig-chip__icon" [name]="iconName" [size]="14" />
        }

        <span class="ahig-chip__label">
          @if (label()) {
            {{ label() }}
          } @else {
            <ng-content />
          }
        </span>

        @if (count() !== null && count() !== undefined) {
          <span class="ahig-chip__count">{{ count() }}</span>
        }
      </button>

      @if (removable()) {
        <button
          type="button"
          class="ahig-chip__remove"
          data-ahig-chip-remove=""
          [attr.aria-label]="removeLabel()"
          [disabled]="disabled()"
          (click)="onRemove($event)"
        >
          <ahig-icon name="close" [size]="12" />
        </button>
      }
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
      max-width: 100%;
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

    .ahig-chip {
      display: inline-flex;
      align-items: center;
      min-width: 0;
      max-width: 100%;
      min-height: var(--ahig-control-height-regular);
      border: 1px solid var(--ahig-glass-rim-color);
      border-radius: var(--ahig-radius-pill);
      background-color: color-mix(in srgb, var(--ahig-glass-tint-color) 46%, transparent);
      color: var(--ahig-label-primary);
      transition:
        background-color var(--ahig-duration-fast) var(--ahig-ease-out),
        border-color var(--ahig-duration-fast) var(--ahig-ease-out),
        color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-chip--selected {
      border-color: color-mix(in srgb, var(--ahig-accent) 52%, transparent);
      background-color: color-mix(in srgb, var(--ahig-accent) 16%, var(--ahig-glass-tint));
      color: var(--ahig-accent);
    }

    .ahig-chip--accent.ahig-chip--selected {
      background-color: color-mix(in srgb, var(--ahig-accent) 92%, transparent);
      color: var(--ahig-label-on-accent);
      border-color: var(--ahig-accent);
    }

    .ahig-chip--neutral {
      background-color: var(--ahig-fill-tertiary);
    }

    .ahig-chip--outline {
      background-color: transparent;
    }

    .ahig-chip--sm {
      min-height: var(--ahig-control-height-compact);
    }

    .ahig-chip--lg {
      min-height: var(--ahig-space-10);
    }

    .ahig-chip--disabled {
      opacity: var(--ahig-opacity-disabled);
      pointer-events: none;
    }

    .ahig-chip__main {
      display: inline-flex;
      align-items: center;
      gap: var(--ahig-space-1);
      min-width: 0;
      max-width: 100%;
      min-height: inherit;
      padding: 0 var(--ahig-space-3);
      border: 0;
      border-radius: inherit;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: var(--ahig-font-size-footnote);
      font-weight: var(--ahig-font-weight-semibold);
      line-height: var(--ahig-line-height-footnote);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      white-space: nowrap;
    }

    .ahig-chip--sm .ahig-chip__main {
      padding-inline: var(--ahig-space-2);
    }

    .ahig-chip__main:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 1px;
    }

    .ahig-chip__label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .ahig-chip__count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: var(--ahig-space-4);
      height: var(--ahig-space-4);
      padding-inline: 4px;
      border-radius: var(--ahig-radius-pill);
      background-color: var(--ahig-fill-secondary);
      font-size: var(--ahig-font-size-caption2);
      font-weight: var(--ahig-font-weight-bold);
      line-height: 1;
    }

    .ahig-chip__remove {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--ahig-space-8);
      height: var(--ahig-space-8);
      margin-inline-end: 2px;
      padding: 0;
      border: 0;
      border-radius: var(--ahig-radius-circle);
      background: transparent;
      color: var(--ahig-label-secondary);
      cursor: pointer;
    }

    .ahig-chip__remove:hover,
    .ahig-chip__remove:focus-visible {
      background-color: var(--ahig-fill-tertiary);
      color: var(--ahig-label-primary);
      outline: none;
    }

    @media (pointer: coarse) {
      .ahig-chip {
        min-height: var(--ahig-touch-target);
      }

      .ahig-chip__main {
        padding-inline: var(--ahig-space-4);
      }

      .ahig-chip__remove {
        width: var(--ahig-touch-target);
        height: var(--ahig-touch-target);
      }
    }
  `,
})
export class AhigChipComponent {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly chipId = `ahig-chip-${++nextChipId}`;

  readonly value = input<string>('');
  readonly label = input<string>('');
  readonly icon = input<AhigIconName | null>(null);
  readonly count = input<number | string | null>(null);
  readonly size = input<AhigChipSize>('md');
  readonly variant = input<AhigChipVariant>('glass');
  readonly removable = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | null>(null);
  readonly removeLabel = input<string>('Remover');

  /** Estado de seleção (controlado pelo grupo ou pelo consumidor). */
  readonly selected = model(false);

  readonly pressed = output<void>();
  readonly removed = output<void>();

  private readonly groupMode = signal<AhigChipSelectionMode | null>(null);
  private readonly tabIndexSignal = signal(0);

  readonly tabIndex = this.tabIndexSignal.asReadonly();

  readonly role = computed<'radio' | 'checkbox' | 'button'>(() => {
    const mode = this.groupMode();
    if (mode === 'single') return 'radio';
    if (mode === 'multiple') return 'checkbox';
    return 'button';
  });

  get nativeElement(): HTMLElement {
    return this.elementRef.nativeElement;
  }

  /** Chamado pelo `ahig-chip-group` no content init. */
  setGrouped(mode: AhigChipSelectionMode): void {
    this.groupMode.set(mode);
  }

  /** Sincroniza a seleção sem emitir `selectedChange` para o consumidor. */
  syncSelected(selected: boolean): void {
    if (this.selected() !== selected) {
      this.selected.set(selected);
    }
  }

  setTabIndex(value: number): void {
    this.tabIndexSignal.set(value);
  }

  focus(): void {
    (this.elementRef.nativeElement.querySelector('button') as HTMLButtonElement | null)?.focus();
  }

  protected onSelect(event: Event): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }

    // Em grupo, o grupo decide a seleção; isolado, o chip alterna o próprio estado.
    if (this.groupMode() === null) {
      this.selected.update((value) => !value);
    }

    this.pressed.emit();
  }

  protected onRemove(event: Event): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }

    this.removed.emit();
  }
}
