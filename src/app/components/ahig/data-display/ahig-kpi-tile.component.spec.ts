import { TestBed } from '@angular/core/testing';
import { AhigKpiTileComponent } from './ahig-kpi-tile.component';

describe('AhigKpiTileComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigKpiTileComponent],
    }).compileComponents();
  });

  it('should render standard layout with category, label, value and clamped progress', async () => {
    const fixture = TestBed.createComponent(AhigKpiTileComponent);
    fixture.componentRef.setInput('category', 'Vendas');
    fixture.componentRef.setInput('label', 'Receita mensal');
    fixture.componentRef.setInput('value', 'R$ 14.850');
    fixture.componentRef.setInput('showProgress', true);
    fixture.componentRef.setInput('progress', 140);
    fixture.componentRef.setInput('progressLabel', 'Meta');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.ahig-kpi__value')?.textContent).toContain('R$ 14.850');
    expect(el.querySelector('.ahig-kpi__label')?.textContent).toContain('Receita mensal');

    const bar = el.querySelector('[role="progressbar"]') as HTMLElement;
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
  });

  it('should render feature layout with doughnut segments and emit actionPressed', async () => {
    const fixture = TestBed.createComponent(AhigKpiTileComponent);
    fixture.componentRef.setInput('layout', 'feature');
    fixture.componentRef.setInput('category', 'Operação');
    fixture.componentRef.setInput('label', 'Pedidos concluídos');
    fixture.componentRef.setInput('value', 128);
    fixture.componentRef.setInput('showProgress', true);
    fixture.componentRef.setInput('progress', 82);
    fixture.componentRef.setInput('liveBadge', 'Ao vivo');
    fixture.componentRef.setInput('actionLabel', 'Ver detalhes');
    fixture.componentRef.setInput('breakdown', [
      { label: 'Entregues', value: 82, tone: 'success' },
      { label: 'Pendentes', value: 18, tone: 'warning' },
    ]);
    await fixture.whenStable();

    let clicked = 0;
    fixture.componentInstance.actionPressed.subscribe(() => {
      clicked += 1;
    });

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.ahig-kpi__doughnut-seg').length).toBe(2);
    expect(el.querySelector('.ahig-kpi__doughnut-pct')?.textContent).toContain('82%');

    const btn = el.querySelector('ahig-button button') as HTMLButtonElement;
    btn.click();
    expect(clicked).toBe(1);
  });

  it('should render wide layout with suffix and hint', async () => {
    const fixture = TestBed.createComponent(AhigKpiTileComponent);
    fixture.componentRef.setInput('layout', 'wide');
    fixture.componentRef.setInput('category', 'Performance');
    fixture.componentRef.setInput('label', 'Tempo médio');
    fixture.componentRef.setInput('value', 17);
    fixture.componentRef.setInput('valueSuffix', 'ms');
    fixture.componentRef.setInput('hint', 'Compositor GPU');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.ahig-kpi--wide')).toBeTruthy();
    expect(el.querySelector('.ahig-kpi__suffix')?.textContent).toContain('ms');
    expect(el.querySelector('.ahig-kpi__hint')?.textContent).toContain('Compositor GPU');
  });
});
