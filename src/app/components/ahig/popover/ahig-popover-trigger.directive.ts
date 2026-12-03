import { Directive, ElementRef, Renderer2, effect, inject, input } from '@angular/core';
import type { AhigPopoverComponent } from './ahig-popover.component';

/**
 * `[ahigPopoverTriggerFor]` — abre um `ahig-popover` a partir de qualquer elemento.
 *
 * ```html
 * <button [ahigPopoverTriggerFor]="popover">Filtros</button>
 * <ahig-popover #popover>…</ahig-popover>
 * ```
 *
 * O host recebe `aria-haspopup="dialog"`, `aria-expanded` e `aria-controls`.
 * Clique, Enter/Espaço e ArrowDown alternam o painel.
 */
@Directive({
  selector: '[ahigPopoverTriggerFor]',
  host: {
    '[attr.aria-haspopup]': '"dialog"',
    '[attr.aria-expanded]': 'popover().isOpen()',
    '[attr.aria-controls]': 'popover().popoverId',
    '(click)': 'onClick($event)',
    '(keydown)': 'onKeydown($event)',
  },
})
export class AhigPopoverTriggerDirective {
  readonly popover = input.required<AhigPopoverComponent>({ alias: 'ahigPopoverTriggerFor' });

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);

  constructor() {
    // Em hosts de componente (ex.: <ahig-button>) o ARIA também precisa
    // aparecer no controle focável interno.
    effect(() => {
      const popover = this.popover();
      const focusable = this.focusable();
      this.renderer.setAttribute(focusable, 'aria-haspopup', 'dialog');
      this.renderer.setAttribute(focusable, 'aria-expanded', String(popover.isOpen()));
      this.renderer.setAttribute(focusable, 'aria-controls', popover.popoverId);
    });
  }

  protected onClick(event: MouseEvent): void {
    if (this.isDisabled()) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.popover().toggle(this.elementRef.nativeElement);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }

    const key = event.key;
    if (key !== 'Enter' && key !== ' ' && key !== 'ArrowDown') {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const popover = this.popover();
    if (popover.isOpen()) {
      if (key === 'Enter' || key === ' ') {
        popover.close(true);
      }
      return;
    }

    popover.open(this.elementRef.nativeElement);
  }

  private focusable(): HTMLElement {
    const element = this.elementRef.nativeElement;
    return element.matches('button, a[href], input, [tabindex]')
      ? element
      : (element.querySelector<HTMLElement>('button, a[href], input, [tabindex]') ?? element);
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
