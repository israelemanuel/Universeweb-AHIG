import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigRadioGroupComponent } from './ahig-radio-group.component';
import { AhigRadioComponent } from './ahig-radio.component';

@Component({
  imports: [AhigRadioGroupComponent, AhigRadioComponent],
  template: `
    <ahig-radio-group ariaLabel="Opções">
      <ahig-radio value="a" label="Opção A" />
    </ahig-radio-group>
  `,
})
class SingleRadioHostComponent {}

describe('AhigRadioComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SingleRadioHostComponent],
    }).compileComponents();
  });

  it('should create and select option on click', async () => {
    const fixture = TestBed.createComponent(SingleRadioHostComponent);
    await fixture.whenStable();

    const btn = fixture.nativeElement.querySelector('[role="radio"]') as HTMLButtonElement;
    expect(btn.getAttribute('aria-checked')).toBe('false');

    btn.click();
    await fixture.whenStable();

    expect(btn.getAttribute('aria-checked')).toBe('true');
  });
});
