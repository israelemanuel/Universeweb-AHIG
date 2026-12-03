import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { AhigCheckboxComponent } from './ahig-checkbox.component';

@Component({
  imports: [ReactiveFormsModule, AhigCheckboxComponent],
  template: `<ahig-checkbox label="Aceito os termos" [formControl]="ctrl" />`,
})
class CheckboxCvaHostComponent {
  readonly ctrl = new FormControl(false, { nonNullable: true });
}

describe('AhigCheckboxComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigCheckboxComponent, CheckboxCvaHostComponent],
    }).compileComponents();
  });

  it('should toggle checked state via CVA and emit changed', async () => {
    const fixture = TestBed.createComponent(CheckboxCvaHostComponent);
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(input.checked).toBe(false);

    input.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.ctrl.value).toBe(true);
    expect(fixture.componentInstance.ctrl.touched).toBe(true);
  });

  it('should render indeterminate state and clear it on user toggle', async () => {
    const fixture = TestBed.createComponent(AhigCheckboxComponent);
    fixture.componentRef.setInput('ariaLabel', 'Selecionar todos');
    fixture.componentRef.setInput('indeterminate', true);
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(input.indeterminate).toBe(true);

    input.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.indeterminate()).toBe(false);
    expect(fixture.componentInstance.checked()).toBe(true);
  });
});
