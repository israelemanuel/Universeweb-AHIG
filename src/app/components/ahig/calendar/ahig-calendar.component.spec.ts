import { TestBed } from '@angular/core/testing';
import { AhigCalendarComponent } from './ahig-calendar.component';

describe('AhigCalendarComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigCalendarComponent],
    }).compileComponents();
  });

  it('should render localized month grid and select a day on click', async () => {
    const fixture = TestBed.createComponent(AhigCalendarComponent);
    fixture.componentRef.setInput('anchorDate', '2026-05-01');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.cal__title')?.textContent?.toLowerCase()).toContain('maio');

    const day15 = el.querySelector('[data-day-key="2026-05-15"]') as HTMLButtonElement;
    day15.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.selectedDay()).toBe('2026-05-15');
    expect(day15.classList.contains('cal__cell--sel')).toBe(true);
  });

  it('should disable days outside minDate/maxDate and navigate with arrow keys', async () => {
    const fixture = TestBed.createComponent(AhigCalendarComponent);
    fixture.componentRef.setInput('anchorDate', '2026-05-01');
    fixture.componentRef.setInput('minDate', '2026-05-10');
    fixture.componentRef.setInput('maxDate', '2026-05-20');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const day05 = el.querySelector('[data-day-key="2026-05-05"]') as HTMLButtonElement;
    const day12 = el.querySelector('[data-day-key="2026-05-12"]') as HTMLButtonElement;
    expect(day05.disabled).toBe(true);
    expect(day12.disabled).toBe(false);

    day12.focus();
    day12.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await fixture.whenStable();

    const day13 = el.querySelector('[data-day-key="2026-05-13"]') as HTMLButtonElement;
    expect(day13.tabIndex).toBe(0);
  });
});
