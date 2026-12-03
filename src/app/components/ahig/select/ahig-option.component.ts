import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { AhigBadgeComponent } from '../badge/ahig-badge.component';
import { AhigIconComponent, type AhigIconName } from '../icon/ahig-icon.component';

export interface AhigSelectCoordinator {
  isOptionSelected(value: unknown): boolean;
  isOptionActive(optionId: string): boolean;
  matchesSearch(label: string, value: unknown): boolean;
  selectOption(value: unknown, label: string, icon: AhigIconName | null): void;
  highlightOption(optionId: string): void;
}

export const AHIG_SELECT_COORDINATOR = new InjectionToken<AhigSelectCoordinator>(
  'AHIG_SELECT_COORDINATOR',
);

let nextOptionId = 0;

/**
 * AHIG Option — item de seleção acessível coordenado por `ahig-select`.
 */
@Component({
  selector: 'ahig-option',
  imports: [AhigBadgeComponent, AhigIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.hidden]': 'isHidden() ? "" : null',
  },
  template: `
    <div
      class="ahig-option"
      role="option"
      [id]="optionId"
      [class.ahig-option--selected]="selected()"
      [class.ahig-option--active]="active()"
      [class.ahig-option--disabled]="disabled()"
      [attr.aria-selected]="selected()"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      (pointerdown)="$event.preventDefault()"
      (mouseenter)="onMouseEnter()"
      (click)="choose()"
    >
      <span class="ahig-option__main">
        @if (icon(); as iconName) {
          <ahig-icon class="ahig-option__icon" [name]="iconName" [size]="16" />
        }
        <span class="ahig-option__label">
          @if (label()) {
            {{ label() }}
          } @else {
            <ng-content />
          }
        </span>
        @if (badge()) {
          <ahig-badge tone="warning" size="sm">{{ badge() }}</ahig-badge>
        }
      </span>

      @if (selected() && !hideCheck()) {
        <ahig-icon class="ahig-option__check" name="check" [size]="15" />
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }

    .ahig-option {
      display: flex; align-items: center; justify-content: space-between; gap: var(--ahig-gap-tight);
      min-height: 40px; padding: var(--ahig-space-2) var(--ahig-space-3); border-radius: var(--ahig-radius-sm);
      font-size: var(--ahig-font-size-subhead); cursor: pointer; user-select: none;
      transition: background-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .ahig-option { min-height: var(--ahig-touch-target); }
    }

    .ahig-option--active:not(.ahig-option--disabled),
    .ahig-option:hover:not(.ahig-option--disabled) {
      background-color: var(--ahig-fill-tertiary);
    }

    .ahig-option--selected {
      background-color: var(--ahig-accent-soft);
      font-weight: var(--ahig-font-weight-semibold);
    }

    .ahig-option--disabled {
      opacity: var(--ahig-opacity-disabled);
      cursor: not-allowed;
    }

    .ahig-option__main { display: flex; align-items: center; gap: var(--ahig-space-2); min-width: 0; flex: 1 1 auto; }
    .ahig-option__icon { color: var(--ahig-label-secondary); }
    .ahig-option__label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ahig-option__check { color: var(--ahig-accent); }
  `,
})
export class AhigOptionComponent {
  private readonly coordinator = inject(AHIG_SELECT_COORDINATOR, { optional: true });

  readonly optionId = `ahig-option-${++nextOptionId}`;

  readonly value = input.required<unknown>();
  readonly label = input<string>('');
  readonly icon = input<AhigIconName | null>(null);
  readonly badge = input<string>('');
  readonly hideCheck = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly resolvedLabel = computed(() => this.label().trim() || String(this.value() ?? ''));
  protected readonly selected = computed(
    () => this.coordinator?.isOptionSelected(this.value()) ?? false,
  );
  protected readonly active = computed(
    () => this.coordinator?.isOptionActive(this.optionId) ?? false,
  );
  readonly isHidden = computed(
    () => !(this.coordinator?.matchesSearch(this.resolvedLabel(), this.value()) ?? true),
  );

  choose(): void {
    if (this.disabled()) return;
    this.coordinator?.selectOption(this.value(), this.resolvedLabel(), this.icon());
  }

  protected onMouseEnter(): void {
    if (!this.disabled()) {
      this.coordinator?.highlightOption(this.optionId);
    }
  }
}
