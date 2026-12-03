import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { AhigRadioGroupComponent } from './ahig-radio-group.component';
import { AhigRadioComponent } from './ahig-radio.component';

@Component({
  imports: [ReactiveFormsModule, AhigRadioGroupComponent, AhigRadioComponent],
  template: `
    <ahig-radio-group label="Pagamento" [formControl]="ctrl">
      <ahig-radio value="pix" label="PIX" />
      <ahig-radio value="card" label="Cartão" />
      <ahig-radio value="boleto" label="Boleto" />
    </ahig-radio-group>
  `,
})
class RadioGroupHostComponent {
  readonly ctrl = new FormControl('pix', { nonNullable: true });
}

describe('AhigRadioGroupComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioGroupHostComponent],
    }).compileComponents();
  });

  it('should sync value with CVA and support roving tabindex with arrow keys', async () => {
    const fixture = TestBed.createComponent(RadioGroupHostComponent);
    await fixture.whenStable();

    const radios = fixture.nativeElement.querySelectorAll('[role="radio"]') as NodeListOf<HTMLButtonElement>;
    expect(radios[0].getAttribute('aria-checked')).toBe('true');
    expect(radios[0].getAttribute('tabindex')).toBe('0');
    expect(radios[1].getAttribute('tabindex')).toBe('-1');

    radios[0].focus();
    radios[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await fixture.whenStable();

    expect(fixture.componentInstance.ctrl.value).toBe('card');
    expect(radios[1].getAttribute('aria-checked')).toBe('true');
    expect(document.activeElement).toBe(radios[1]);
  });
});
