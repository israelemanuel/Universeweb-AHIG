import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigNavBarComponent, type AhigNavMinimizeBehavior } from './ahig-nav-bar.component';
import { AhigNavItemComponent } from './ahig-nav-item.component';

@Component({
  imports: [AhigNavBarComponent, AhigNavItemComponent],
  template: `
    <div #scroller style="height: 200px; overflow-y: auto"></div>
    <ahig-nav-bar
      orientation="horizontal"
      fullWidth
      searchable
      [minimizeBehavior]="behavior()"
      [scrollTarget]="scroller"
      [(activeValue)]="active"
      [(minimized)]="minimized"
      [(searchQuery)]="query"
    >
      <ahig-nav-item value="home" icon="apple" label="Início" />
      <ahig-nav-item value="agenda" icon="calendar" label="Agenda" [badge]="4" />
      <ahig-nav-item value="settings" icon="sliders" label="Ajustes" />
    </ahig-nav-bar>
  `,
})
class NavBarHostComponent {
  readonly active = signal('home');
  readonly minimized = signal(false);
  readonly query = signal('');
  readonly behavior = signal<AhigNavMinimizeBehavior>('onScrollDown');
}

describe('AhigNavBarComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavBarHostComponent],
    }).compileComponents();
  });

  it('should render persistent sliding indicator and switch active item via click and arrow keys', async () => {
    const fixture = TestBed.createComponent(NavBarHostComponent);
    await fixture.whenStable();

    const nav = fixture.nativeElement.querySelector('nav.ahig-nb') as HTMLElement;
    expect(nav.classList.contains('ahig-nb--h')).toBe(true);
    expect(nav.classList.contains('ahig-nb--full')).toBe(true);
    const pill = nav.querySelector('.ahig-nb__pill') as HTMLElement;
    expect(pill).toBeTruthy();
    expect(pill.classList.contains('ahig-glass')).toBe(false);

    const buttons = Array.from(nav.querySelectorAll('button.ahig-ni')) as HTMLButtonElement[];
    expect(buttons[0].getAttribute('aria-current')).toBe('page');

    buttons[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.active()).toBe('agenda');
    expect(buttons[1].getAttribute('aria-current')).toBe('page');

    buttons[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await fixture.whenStable();
    expect(fixture.componentInstance.active()).toBe('settings');
  });

  it('should minimize on scroll down when configured and expand on click', async () => {
    const fixture = TestBed.createComponent(NavBarHostComponent);
    await fixture.whenStable();

    const scroller = fixture.nativeElement.querySelector('div') as HTMLElement;
    scroller.scrollTop = 120;
    scroller.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();

    expect(fixture.componentInstance.minimized()).toBe(true);
    const hiddenItems = fixture.nativeElement.querySelectorAll('ahig-nav-item[hidden]');
    expect(hiddenItems.length).toBe(2);

    const activeBtn = fixture.nativeElement.querySelector('ahig-nav-item:not([hidden]) button') as HTMLButtonElement;
    activeBtn.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.minimized()).toBe(false);
  });

  it('should toggle detached circular search pill and update searchQuery', async () => {
    const fixture = TestBed.createComponent(NavBarHostComponent);
    await fixture.whenStable();

    const searchBtn = fixture.nativeElement.querySelector('.ahig-nb__sbtn--circle') as HTMLButtonElement;
    searchBtn.click();
    await fixture.whenStable();

    const searchInput = fixture.nativeElement.querySelector('.ahig-nb__sinput') as HTMLInputElement;
    expect(searchInput).toBeTruthy();

    searchInput.value = 'Liquid';
    searchInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(fixture.componentInstance.query()).toBe('Liquid');

    searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(fixture.componentInstance.query()).toBe('');
    expect(fixture.nativeElement.querySelector('.ahig-nb__sbtn--circle')).toBeTruthy();
  });
});
