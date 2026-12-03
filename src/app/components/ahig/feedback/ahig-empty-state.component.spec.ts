import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { GlassPreferencesService } from '../../../core/glass/glass-preferences.service';
import { AhigEmptyStateComponent } from './ahig-empty-state.component';

@Component({
  imports: [AhigEmptyStateComponent],
  template: `
    <ahig-empty-state
      title="Nenhum item encontrado"
      description="Crie um registro ou limpe os filtros atuais."
      icon="inbox"
    >
      <button type="button">Criar item</button>
    </ahig-empty-state>
  `,
})
class EmptyStateHostComponent {}

describe('AhigEmptyStateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigEmptyStateComponent, EmptyStateHostComponent],
    }).compileComponents();
  });

  it('should render title, description, icon and projected actions', async () => {
    const fixture = TestBed.createComponent(EmptyStateHostComponent);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const section = el.querySelector('.ahig-empty-state') as HTMLElement;
    expect(section).toBeTruthy();
    expect(section.getAttribute('aria-label')).toBe('Nenhum item encontrado');
    expect(el.querySelector('.ahig-empty-state__title')?.textContent).toContain(
      'Nenhum item encontrado',
    );
    expect(el.querySelector('.ahig-empty-state__description')?.textContent).toContain(
      'Crie um registro',
    );
    expect(el.querySelector('ahig-icon')).toBeTruthy();
    expect(el.querySelector('.ahig-empty-state__actions button')?.textContent).toContain(
      'Criar item',
    );
  });

  it('should support compact mode and reduceMotion without hiding content', async () => {
    const prefs = TestBed.inject(GlassPreferencesService);
    prefs.setReduceMotion(true);

    const fixture = TestBed.createComponent(AhigEmptyStateComponent);
    fixture.componentRef.setInput('title', 'Lista vazia');
    fixture.componentRef.setInput('compact', true);
    fixture.componentRef.setInput('ariaLabel', 'Estado vazio da busca');
    await fixture.whenStable();

    const section = fixture.nativeElement.querySelector('.ahig-empty-state') as HTMLElement;
    expect(section.classList.contains('ahig-empty-state--compact')).toBe(true);
    expect(section.getAttribute('aria-label')).toBe('Estado vazio da busca');

    prefs.setReduceMotion(null);
    await fixture.whenStable();
    document.documentElement.removeAttribute('data-reduce-motion');
  });
});
