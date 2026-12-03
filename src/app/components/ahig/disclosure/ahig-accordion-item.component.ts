import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  InjectionToken,
  booleanAttribute,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { AhigIconComponent } from '../icon/ahig-icon.component';

export interface AhigAccordionCoordinator {
  notifyExpanded(item: AhigAccordionItemComponent): void;
  navigateFrom(item: AhigAccordionItemComponent, key: string): void;
}

/** Token interno para evitar dependência circular entre item e grupo. */
export const AHIG_ACCORDION_COORDINATOR = new InjectionToken<AhigAccordionCoordinator>(
  'AHIG_ACCORDION_COORDINATOR',
);

let nextAccordionItemId = 0;

/**
 * AHIG Accordion Item — painel expansível acessível com teclado, ARIA e
 * transição suave sem reflow caro (`grid-template-rows`).
 */
@Component({
  selector: 'ahig-accordion-item',
  imports: [AhigIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-accordion-item"
      [class.ahig-accordion-item--expanded]="expanded()"
      [class.ahig-accordion-item--disabled]="disabled()"
    >
      <button
        #triggerEl
        type="button"
        class="ahig-accordion-item__trigger"
        [id]="triggerId"
        [disabled]="disabled()"
        [attr.aria-expanded]="expanded()"
        [attr.aria-controls]="panelId"
        (click)="toggle()"
        (keydown)="onKeyDown($event)"
      >
        <span class="ahig-accordion-item__title">
          <ng-content select="[ahigAccordionHeader]" />
          @if (title()) {
            <span>{{ title() }}</span>
          }
        </span>

        <span class="ahig-accordion-item__chevron" aria-hidden="true">
          <ahig-icon name="chevron-down" [size]="18" />
        </span>
      </button>

      <div
        class="ahig-accordion-item__panel"
        role="region"
        [id]="panelId"
        [attr.aria-labelledby]="triggerId"
        [attr.inert]="expanded() ? null : ''"
      >
        <div class="ahig-accordion-item__panel-clip">
          <div class="ahig-accordion-item__body">
            <ng-content />
          </div>
        </div>
      </div>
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

    /* Reset local: não depende de Tailwind/preflight do host. */
    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-accordion-item {
      display: flex;
      flex-direction: column;
      border-bottom: 1px solid var(--ahig-separator);
    }

    :host:last-child .ahig-accordion-item {
      border-bottom: 0;
    }

    .ahig-accordion-item__trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-gap-group);
      width: 100%;
      min-height: var(--ahig-touch-target);
      padding-block: var(--ahig-space-3);
      padding-inline: var(--ahig-space-1);
      border: 0;
      border-radius: var(--ahig-radius-sm);
      background: transparent;
      color: var(--ahig-label-primary);
      font: inherit;
      font-size: var(--ahig-font-size-headline);
      line-height: var(--ahig-line-height-headline);
      font-weight: var(--ahig-font-weight-semibold);
      text-align: start;
      cursor: pointer;
      transition: color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-accordion-item__trigger:hover:not(:disabled) {
      color: var(--ahig-accent);
    }

    .ahig-accordion-item__trigger:focus-visible {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    .ahig-accordion-item__trigger:disabled {
      opacity: var(--ahig-opacity-disabled);
      cursor: not-allowed;
    }

    .ahig-accordion-item__title {
      display: inline-flex;
      align-items: center;
      gap: var(--ahig-gap-tight);
      min-width: 0;
      flex: 1 1 auto;
    }

    .ahig-accordion-item__chevron {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      color: var(--ahig-label-secondary);
      transition:
        transform var(--ahig-duration-base) var(--ahig-ease-ios),
        color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .ahig-accordion-item--expanded .ahig-accordion-item__chevron {
      transform: rotate(180deg);
      color: var(--ahig-accent);
    }

    .ahig-accordion-item__panel {
      display: grid;
      grid-template-rows: 0fr;
      opacity: 0;
      visibility: hidden;
      transition:
        grid-template-rows var(--ahig-duration-base) var(--ahig-ease-ios),
        opacity var(--ahig-duration-fast) var(--ahig-ease-out),
        visibility 0s linear var(--ahig-duration-base);
    }

    .ahig-accordion-item--expanded .ahig-accordion-item__panel {
      grid-template-rows: 1fr;
      opacity: 1;
      visibility: visible;
      transition:
        grid-template-rows var(--ahig-duration-base) var(--ahig-ease-ios),
        opacity var(--ahig-duration-base) var(--ahig-ease-out),
        visibility 0s linear 0s;
    }

    .ahig-accordion-item__panel-clip {
      overflow: hidden;
      min-height: 0;
    }

    .ahig-accordion-item__body {
      padding-block: var(--ahig-space-1) var(--ahig-space-4);
      padding-inline: var(--ahig-space-1);
      font-size: var(--ahig-font-size-subhead);
      line-height: var(--ahig-line-height-subhead);
      color: var(--ahig-label-secondary);
    }
  `,
})
export class AhigAccordionItemComponent {
  private readonly coordinator = inject(AHIG_ACCORDION_COORDINATOR, { optional: true });
  private readonly triggerRef = viewChild.required<ElementRef<HTMLButtonElement>>('triggerEl');

  readonly title = input<string>('');
  readonly expanded = model<boolean>(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly toggled = output<boolean>();

  private readonly uid = ++nextAccordionItemId;
  protected readonly triggerId = `ahig-accordion-trigger-${this.uid}`;
  protected readonly panelId = `ahig-accordion-panel-${this.uid}`;

  toggle(): void {
    if (this.disabled()) return;
    const next = !this.expanded();
    this.expanded.set(next);
    this.toggled.emit(next);
    if (next) {
      this.coordinator?.notifyExpanded(this);
    }
  }

  focusTrigger(): void {
    this.triggerRef().nativeElement.focus();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.preventDefault();
      this.coordinator?.navigateFrom(this, event.key);
    }
  }
}
