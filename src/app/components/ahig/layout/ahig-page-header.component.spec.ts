import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigPageHeaderComponent } from './ahig-page-header.component';

@Component({
  imports: [AhigPageHeaderComponent],
  template: `
    <ahig-page-header
      eyebrow="Sistema"
      title="Visão Geral"
      subtitle="Métricas em tempo real"
    >
      <button type="button" class="cta">Nova ação</button>
    </ahig-page-header>
  `,
})
class PageHeaderHostComponent {}

describe('AhigPageHeaderComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageHeaderHostComponent],
    }).compileComponents();
  });

  it('should render eyebrow, title, subtitle and projected actions', async () => {
    const fixture = TestBed.createComponent(PageHeaderHostComponent);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.ahig-ph__eyebrow')?.textContent).toContain('Sistema');
    expect(el.querySelector('h1')?.textContent).toContain('Visão Geral');
    expect(el.querySelector('.ahig-ph__subtitle')?.textContent).toContain('Métricas em tempo real');
    expect(el.querySelector('.cta')).toBeTruthy();
  });
});
