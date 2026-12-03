import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { AhigMaskDirective } from './ahig-mask.directive';

@Component({
  imports: [ReactiveFormsModule, AhigMaskDirective],
  template: `
    <input class="phone" ahigMask="phone" [formControl]="phoneCtrl" />
    <input class="cep" ahigMask="cep" [formControl]="cepCtrl" />
    <input class="doc" ahigMask="cpf_cnpj" [formControl]="docCtrl" />
  `,
})
class MaskHostComponent {
  readonly phoneCtrl = new FormControl('');
  readonly cepCtrl = new FormControl('');
  readonly docCtrl = new FormControl('');
}

describe('AhigMaskDirective', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MaskHostComponent],
    }).compileComponents();
  });

  it('should format phone, cep and cpf_cnpj values and sync reactive form controls', async () => {
    const fixture = TestBed.createComponent(MaskHostComponent);
    await fixture.whenStable();

    const phone = fixture.nativeElement.querySelector('.phone') as HTMLInputElement;
    phone.value = '11987654321';
    phone.dispatchEvent(new Event('input'));

    const cep = fixture.nativeElement.querySelector('.cep') as HTMLInputElement;
    cep.value = '01310100';
    cep.dispatchEvent(new Event('input'));

    const doc = fixture.nativeElement.querySelector('.doc') as HTMLInputElement;
    doc.value = '12345678901';
    doc.dispatchEvent(new Event('input'));

    await fixture.whenStable();

    expect(phone.value).toBe('(11) 98765-4321');
    expect(fixture.componentInstance.phoneCtrl.value).toBe('(11) 98765-4321');
    expect(cep.value).toBe('01310-100');
    expect(doc.value).toBe('123.456.789-01');
  });
});
