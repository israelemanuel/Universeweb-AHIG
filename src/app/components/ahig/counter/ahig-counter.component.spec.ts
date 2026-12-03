import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigCounterComponent } from './ahig-counter.component';

@Component({
  imports: [AhigCounterComponent],
  template: `<ahig-counter [value]="value()" suffix="%" />`,
})
class CounterHostComponent {
  readonly value = signal(1234);
}

describe('AhigCounter', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CounterHostComponent] }).compileComponents();
  });

  it('should format the value and update the rolling digits', async () => {
    const fixture = TestBed.createComponent(CounterHostComponent);
    await fixture.whenStable();

    const counter = fixture.nativeElement.querySelector('.ahig-counter') as HTMLElement;
    expect(counter.getAttribute('aria-label')).toBe('1.234%');
    const strips = Array.from(counter.querySelectorAll('.ahig-counter__strip')) as HTMLElement[];
    expect(strips.length).toBeGreaterThan(0);
    expect(strips[0].style.transform).toContain('translate3d');

    fixture.componentInstance.value.set(42);
    await fixture.whenStable();
    expect(counter.getAttribute('aria-label')).toBe('42%');
  });
});
