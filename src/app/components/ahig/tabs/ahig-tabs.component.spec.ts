import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigTabComponent } from './ahig-tab.component';
import { AhigTabsComponent } from './ahig-tabs.component';

@Component({
  imports: [AhigTabsComponent, AhigTabComponent],
  template: `
    <ahig-tabs [(activeTab)]="tab">
      <ahig-tab value="overview">Visão</ahig-tab>
      <ahig-tab value="metrics">Métricas</ahig-tab>
      <ahig-tab value="logs" disabled>Logs</ahig-tab>
    </ahig-tabs>
  `,
})
class TabsHostComponent {
  readonly tab = signal('overview');
}

describe('AhigTabComponent & AhigTabsComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabsHostComponent],
    }).compileComponents();
  });

  it('should switch active tab on click and arrow key navigation skipping disabled tabs', async () => {
    const fixture = TestBed.createComponent(TabsHostComponent);
    await fixture.whenStable();

    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('[role="tab"]'),
    ) as HTMLButtonElement[];
    expect(buttons[0].getAttribute('aria-selected')).toBe('true');

    const indicator = fixture.nativeElement.querySelector('.ahig-tab__indicator') as HTMLElement;
    expect(indicator).toBeTruthy();
    expect(indicator.classList.contains('ahig-glass')).toBe(false);

    buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await fixture.whenStable();

    expect(fixture.componentInstance.tab()).toBe('metrics');
    expect(buttons[1].getAttribute('aria-selected')).toBe('true');

    // Wraps around skipping disabled 'logs' tab
    buttons[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await fixture.whenStable();
    expect(fixture.componentInstance.tab()).toBe('overview');
  });
});
