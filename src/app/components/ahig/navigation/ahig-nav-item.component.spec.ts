import { TestBed } from '@angular/core/testing';
import { AhigNavItemComponent } from './ahig-nav-item.component';

describe('AhigNavItemComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigNavItemComponent],
    }).compileComponents();
  });

  it('should emit pressed and render active state + badge', async () => {
    const fixture = TestBed.createComponent(AhigNavItemComponent);
    fixture.componentRef.setInput('label', 'Início');
    fixture.componentRef.setInput('icon', 'apple');
    fixture.componentRef.setInput('active', true);
    fixture.componentRef.setInput('badge', 3);
    await fixture.whenStable();

    let clicks = 0;
    fixture.componentInstance.pressed.subscribe(() => {
      clicks += 1;
    });

    const btn = fixture.nativeElement.querySelector('button.ahig-ni') as HTMLButtonElement;
    expect(btn.getAttribute('aria-current')).toBe('page');
    expect(btn.querySelector('.ahig-ni__badge')?.textContent).toContain('3');

    btn.click();
    expect(clicks).toBe(1);
  });
});
