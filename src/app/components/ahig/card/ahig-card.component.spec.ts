import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigCardComponent } from './ahig-card.component';

@Component({
  imports: [AhigCardComponent],
  template: `
    <ahig-card variant="tinted" padding="compact" ariaLabel="Resumo de métricas">
      <div ahigCardHeader>Cabeçalho</div>
      <p>Corpo principal</p>
      <div ahigCardFooter>Rodapé</div>
    </ahig-card>
  `,
})
class CardSlotsHostComponent {}

describe('AhigCardComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigCardComponent, CardSlotsHostComponent],
    }).compileComponents();
  });

  it('should create with default glass variant and regular padding', async () => {
    const fixture = TestBed.createComponent(AhigCardComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement.querySelector('.ahig-card') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.classList.contains('ahig-card--glass')).toBe(true);
    expect(root.classList.contains('ahig-card--pad-regular')).toBe(true);
    expect(root.getAttribute('data-glass-disabled')).toBeNull();
  });

  it('should disable glass material for non-glass variants and expose accessible region', async () => {
    const fixture = TestBed.createComponent(AhigCardComponent);
    fixture.componentRef.setInput('variant', 'elevated');
    fixture.componentRef.setInput('ariaLabel', 'Painel sólido');
    fixture.componentRef.setInput('fullHeight', true);
    await fixture.whenStable();

    const root = fixture.nativeElement.querySelector('.ahig-card') as HTMLElement;
    expect(root.classList.contains('ahig-card--elevated')).toBe(true);
    expect(root.getAttribute('data-glass-disabled')).toBe('true');
    expect(root.getAttribute('role')).toBe('region');
    expect(root.getAttribute('aria-label')).toBe('Painel sólido');
    expect(fixture.nativeElement.getAttribute('data-full-height')).toBe('true');
  });

  it('should project header, content and footer slots', async () => {
    const fixture = TestBed.createComponent(CardSlotsHostComponent);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.ahig-card__header')?.textContent).toContain('Cabeçalho');
    expect(el.querySelector('.ahig-card__content')?.textContent).toContain('Corpo principal');
    expect(el.querySelector('.ahig-card__footer')?.textContent).toContain('Rodapé');
  });
});
