import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigOptionComponent } from './ahig-option.component';
import { AhigSelectComponent } from './ahig-select.component';

@Component({
  imports: [AhigSelectComponent, AhigOptionComponent],
  template: `
    <ahig-select label="Plano" [(value)]="plan">
      <ahig-option value="starter" label="Starter" />
      <ahig-option value="pro" label="Pro" badge="Popular" />
    </ahig-select>
  `,
})
class OptionHostComponent {
  readonly plan = signal('pro');
}

describe('AhigOptionComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OptionHostComponent],
    }).compileComponents();
  });

  it('should expose selected state when hosted inside ahig-select', async () => {
    const fixture = TestBed.createComponent(OptionHostComponent);
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLButtonElement;
    trigger.click();
    await fixture.whenStable();

    const options = Array.from(document.querySelectorAll('ahig-option [role="option"]'));
    expect(options.length).toBe(2);
    expect(options[1]?.getAttribute('aria-selected')).toBe('true');

    (options[0] as HTMLElement).click();
    await fixture.whenStable();
    expect(fixture.componentInstance.plan()).toBe('starter');
  });
});
