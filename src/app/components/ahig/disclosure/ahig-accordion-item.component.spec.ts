import { TestBed } from '@angular/core/testing';
import { AhigAccordionItemComponent } from './ahig-accordion-item.component';

describe('AhigAccordionItemComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigAccordionItemComponent],
    }).compileComponents();
  });

  it('should toggle expanded state and emit toggled', async () => {
    const fixture = TestBed.createComponent(AhigAccordionItemComponent);
    fixture.componentRef.setInput('title', 'Pergunta frequente');
    await fixture.whenStable();

    const emitted: boolean[] = [];
    fixture.componentInstance.toggled.subscribe((val) => emitted.push(val));

    const trigger = fixture.nativeElement.querySelector(
      '.ahig-accordion-item__trigger',
    ) as HTMLButtonElement;
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.expanded()).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(emitted).toEqual([true]);
  });

  it('should not toggle when disabled', async () => {
    const fixture = TestBed.createComponent(AhigAccordionItemComponent);
    fixture.componentRef.setInput('title', 'Bloqueado');
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();

    fixture.componentInstance.toggle();
    expect(fixture.componentInstance.expanded()).toBe(false);
  });
});
