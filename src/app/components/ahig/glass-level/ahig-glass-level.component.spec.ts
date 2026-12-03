import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type AhigGlassLevel } from '../../../core/glass/glass-preferences.service';
import { AhigGlassLevelComponent } from './ahig-glass-level.component';

@Component({
  imports: [AhigGlassLevelComponent],
  template: `<ahig-glass-level [value]="level()" (valueChange)="level.set($event)" />`,
})
class GlassLevelHostComponent {
  readonly level = signal<AhigGlassLevel>(2);
}

describe('AhigGlassLevel', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [GlassLevelHostComponent] }).compileComponents();
  });

  it('should open the overlay and select the selective preset', async () => {
    const fixture = TestBed.createComponent(GlassLevelHostComponent);
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector(
      '.ahig-glass-level__trigger',
    ) as HTMLButtonElement;
    expect(trigger.textContent).toContain('Completo');

    trigger.click();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 250));

    const options = Array.from(
      document.querySelectorAll('.ahig-glass-level__option'),
    ) as HTMLButtonElement[];
    expect(options.length).toBe(3);
    options[1].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.level()).toBe(1);
  });
});
