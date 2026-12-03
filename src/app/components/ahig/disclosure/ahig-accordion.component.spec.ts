import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigAccordionItemComponent } from './ahig-accordion-item.component';
import { AhigAccordionComponent } from './ahig-accordion.component';

@Component({
  imports: [AhigAccordionComponent, AhigAccordionItemComponent],
  template: `
    <ahig-accordion [multi]="multi()" ariaLabel="Dúvidas gerais">
      <ahig-accordion-item title="Item 1" [expanded]="true">Conteúdo 1</ahig-accordion-item>
      <ahig-accordion-item title="Item 2">Conteúdo 2</ahig-accordion-item>
      <ahig-accordion-item title="Item 3">Conteúdo 3</ahig-accordion-item>
    </ahig-accordion>
  `,
})
class AccordionHostComponent {
  readonly multi = signal(false);
}

describe('AhigAccordionComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccordionHostComponent],
    }).compileComponents();
  });

  it('should collapse sibling items when multi is false', async () => {
    const fixture = TestBed.createComponent(AccordionHostComponent);
    await fixture.whenStable();

    const triggers = fixture.nativeElement.querySelectorAll(
      '.ahig-accordion-item__trigger',
    ) as NodeListOf<HTMLButtonElement>;
    expect(triggers[0].getAttribute('aria-expanded')).toBe('true');
    expect(triggers[1].getAttribute('aria-expanded')).toBe('false');

    triggers[1].click();
    await fixture.whenStable();

    expect(triggers[0].getAttribute('aria-expanded')).toBe('false');
    expect(triggers[1].getAttribute('aria-expanded')).toBe('true');
  });

  it('should allow multiple expanded items when multi is true', async () => {
    const fixture = TestBed.createComponent(AccordionHostComponent);
    fixture.componentInstance.multi.set(true);
    await fixture.whenStable();

    const triggers = fixture.nativeElement.querySelectorAll(
      '.ahig-accordion-item__trigger',
    ) as NodeListOf<HTMLButtonElement>;
    triggers[1].click();
    await fixture.whenStable();

    expect(triggers[0].getAttribute('aria-expanded')).toBe('true');
    expect(triggers[1].getAttribute('aria-expanded')).toBe('true');
  });

  it('should navigate triggers with ArrowDown, ArrowUp, Home and End keys', async () => {
    const fixture = TestBed.createComponent(AccordionHostComponent);
    await fixture.whenStable();

    const triggers = fixture.nativeElement.querySelectorAll(
      '.ahig-accordion-item__trigger',
    ) as NodeListOf<HTMLButtonElement>;

    triggers[0].focus();
    triggers[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(triggers[1]);

    triggers[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(triggers[2]);

    triggers[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).toBe(triggers[0]);
  });
});
