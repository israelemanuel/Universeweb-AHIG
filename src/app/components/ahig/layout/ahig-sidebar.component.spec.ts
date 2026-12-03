import { TestBed } from '@angular/core/testing';
import { AhigViewTransitionService } from '../../../core/router/view-transition-direction';
import { type AhigNavItem } from '../navigation/ahig-navigation-bar.component';
import { AhigSidebarComponent } from './ahig-sidebar.component';

describe('AhigSidebarComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigSidebarComponent],
    }).compileComponents();
  });

  it('should collapse and emit itemSelected + set view transition origin on click', async () => {
    const fixture = TestBed.createComponent(AhigSidebarComponent);
    const vt = TestBed.inject(AhigViewTransitionService);
    const spy = vi.spyOn(vt, 'setOriginFromElement');

    const items: AhigNavItem[] = [
      { label: 'Dashboard', value: '/dash', icon: 'layers' },
      { label: 'Agenda', value: '/schedule', icon: 'calendar' },
    ];
    fixture.componentRef.setInput('items', items);
    await fixture.whenStable();

    let activatedValue = '';
    fixture.componentInstance.itemSelected.subscribe((item) => {
      activatedValue = item.value;
    });

    const navBtns = fixture.nativeElement.querySelectorAll('.ahig-sb__nav button') as NodeListOf<HTMLButtonElement>;
    navBtns[1].click();
    await fixture.whenStable();

    expect(activatedValue).toBe('/schedule');
    expect(fixture.componentInstance.activeValue()).toBe('/schedule');
    expect(spy).toHaveBeenCalledWith(navBtns[1]);

    const collapseBtn = fixture.nativeElement.querySelector('.ahig-sb__collapse') as HTMLButtonElement;
    collapseBtn.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.collapsed()).toBe(true);
  });
});
