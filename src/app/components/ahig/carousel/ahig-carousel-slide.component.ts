import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

/**
 * Slide de `ahig-carousel`. O carrossel controla índice/estado via métodos
 * internos; o consumidor só projeta conteúdo.
 */
@Component({
  selector: 'ahig-carousel-slide',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    role: 'group',
    'aria-roledescription': 'slide',
    '[attr.aria-label]': 'label()',
    '[attr.aria-hidden]': 'active() ? null : "true"',
    '[attr.inert]': 'active() ? null : ""',
    '[class.ahig-carousel-slide--active]': 'active()',
  },
  styles: `
    :host {
      display: block;
      flex: 0 0 100%;
      min-width: 0;
      scroll-snap-align: center;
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
  `,
})
export class AhigCarouselSlideComponent {
  private readonly indexSignal = signal(0);
  private readonly countSignal = signal(1);
  private readonly activeSignal = signal(true);

  readonly index = this.indexSignal.asReadonly();
  readonly active = this.activeSignal.asReadonly();
  readonly label = computed(() => `${this.indexSignal() + 1} de ${this.countSignal()}`);

  /** Chamados pelo carrossel. */
  setIndex(index: number): void {
    this.indexSignal.set(index);
  }

  setCount(count: number): void {
    this.countSignal.set(Math.max(1, count));
  }

  setActive(active: boolean): void {
    this.activeSignal.set(active);
  }
}
