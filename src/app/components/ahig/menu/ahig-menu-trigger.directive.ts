import { Directive, ElementRef, Renderer2, effect, inject, input } from '@angular/core';
import type { AhigMenuComponent } from './ahig-menu.component';

/**
 * `[ahigMenuTriggerFor]` — abre um `ahig-menu` a partir de qualquer elemento.
 *
 * Uso:
 * ```html
 * <button [ahigMenuTriggerFor]="menu">Ações</button>
 * <ahig-menu #menu>…</ahig-menu>
 * ```
 *
 * O host recebe `aria-haspopup="menu"`, `aria-expanded` e `aria-controls`.
 * Enter/Espaço/ArrowDown abrem com foco no primeiro item; ArrowUp abre no último.
 */
@Directive({
  selector: '[ahigMenuTriggerFor]',
  host: {
    '[attr.aria-haspopup]': '"menu"',
    '[attr.aria-expanded]': 'menu().isOpen()',
    '[attr.aria-controls]': 'menu().menuId',
    '(click)': 'onClick($event)',
    '(keydown)': 'onKeydown($event)',
  },
})
export class AhigMenuTriggerDirective {
  readonly menu = input.required<AhigMenuComponent>({ alias: 'ahigMenuTriggerFor' });

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);

  constructor() {
    // Em hosts de componente (ex.: <ahig-button>) o ARIA também precisa
    // aparecer no controle focável interno.
    effect(() => {
      const menu = this.menu();
      const focusable = this.focusable();
      this.renderer.setAttribute(focusable, 'aria-haspopup', 'menu');
      this.renderer.setAttribute(focusable, 'aria-expanded', String(menu.isOpen()));
      this.renderer.setAttribute(focusable, 'aria-controls', menu.menuId);
    });
  }

  protected onClick(event: MouseEvent): void {
    if (this.isDisabled()) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.menu().toggle(this.elementRef.nativeElement);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }

    const key = event.key;
    if (key !== 'Enter' && key !== ' ' && key !== 'ArrowDown' && key !== 'ArrowUp') {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const menu = this.menu();
    if (menu.isOpen()) {
      if (key === 'Enter' || key === ' ') {
        menu.close(true);
      }
      return;
    }

    menu.open(this.elementRef.nativeElement, key === 'ArrowUp');
  }

  private focusable(): HTMLElement {
    const element = this.elementRef.nativeElement;
    return element.matches('button, a[href], input, [tabindex]')
      ? element
      : (element.querySelector<HTMLElement>('button, a[href], [tabindex]') ?? element);
  }

  private isDisabled(): boolean {
    const element = this.elementRef.nativeElement;
    const inner = element.matches('button, input')
      ? (element as HTMLButtonElement)
      : (element.querySelector('button, input') as HTMLButtonElement | null);

    return (
      inner?.disabled === true ||
      element.getAttribute('aria-disabled') === 'true' ||
      inner?.getAttribute('aria-disabled') === 'true'
    );
  }
}
