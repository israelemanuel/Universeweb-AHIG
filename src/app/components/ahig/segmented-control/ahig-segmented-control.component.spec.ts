import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigSegmentedControlComponent, type AhigSegmentOption } from './ahig-segmented-control.component';

@Component({
  imports: [AhigSegmentedControlComponent],
  template: `<ahig-segmented-control [options]="options" [(value)]="value" ariaLabel="Visão" />`,
})
class SegmentedHostComponent {
  readonly options: readonly AhigSegmentOption[] = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B' },
    { value: 'c', label: 'C' },
  ];
  value = 'a';
}

describe('AhigSegmentedControl', () => {
  it('should use roving tabindex and arrow navigation', async () => {
    await TestBed.configureTestingModule({ imports: [SegmentedHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(SegmentedHostComponent);
    await fixture.whenStable();

    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('[role="radio"]'),
    ) as HTMLButtonElement[];
    expect(buttons[0].getAttribute('tabindex')).toBe('0');
    expect(buttons[1].getAttribute('tabindex')).toBe('-1');

    buttons[0].focus();
    buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await fixture.whenStable();

    expect(fixture.componentInstance.value).toBe('b');
    expect(buttons[1].getAttribute('aria-checked')).toBe('true');
    expect(buttons[1].getAttribute('tabindex')).toBe('0');
  });
});
