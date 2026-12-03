import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type AhigMotionLevel } from '../../../core/glass/glass-preferences.service';
import { AhigMotionLevelComponent } from './ahig-motion-level.component';

@Component({
  imports: [AhigMotionLevelComponent],
  template: `<ahig-motion-level [value]="level()" (valueChange)="level.set($event)" />`,
})
class MotionLevelHostComponent {
  readonly level = signal<AhigMotionLevel>(2);
}

describe('AhigMotionLevel', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MotionLevelHostComponent] }).compileComponents();
  });

  it('should open the overlay and select the minimum preset', async () => {
    const fixture = TestBed.createComponent(MotionLevelHostComponent);
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector(
      '.ahig-motion-level__trigger',
    ) as HTMLButtonElement;
    expect(trigger.textContent).toContain('Máximo');

    trigger.click();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 250));

    const options = Array.from(
      document.querySelectorAll('.ahig-motion-level__option'),
    ) as HTMLButtonElement[];
    expect(options.length).toBe(3);
    options[1].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.level()).toBe(1);
  });
});
