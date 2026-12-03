import { TestBed } from '@angular/core/testing';
import { AhigNavigationBarComponent } from './ahig-navigation-bar.component';
import { type AhigNavItem } from './ahig-navigation-bar.component';

describe('AhigNavigationBarComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigNavigationBarComponent],
    }).compileComponents();
  });

  it('should render brand, active nav items and emit itemSelected', async () => {
    const fixture = TestBed.createComponent(AhigNavigationBarComponent);
    const items: AhigNavItem[] = [
      { label: 'Início', value: 'home', icon: 'apple' },
      { label: 'Ajustes', value: 'settings', icon: 'sliders', badge: 2 },
    ];
    fixture.componentRef.setInput('brandTitle', 'AHIG');
    fixture.componentRef.setInput('items', items);
    fixture.componentRef.setInput('activeValue', 'home');
    await fixture.whenStable();

    let picked: AhigNavItem | undefined;
    fixture.componentInstance.itemSelected.subscribe((item) => {
      picked = item;
    });

    const buttons = fixture.nativeElement.querySelectorAll('.ahig-nav__item') as NodeListOf<HTMLButtonElement>;
    expect(buttons[0].getAttribute('aria-current')).toBe('page');
    buttons[1].click();
    await fixture.whenStable();

    expect(picked?.value).toBe('settings');
    expect(fixture.componentInstance.activeValue()).toBe('settings');
  });
});
