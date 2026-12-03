import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigDatePickerComponent } from './ahig-date-picker.component';

@Component({
  imports: [ReactiveFormsModule, AhigDatePickerComponent],
  template: `
    <ahig-date-picker label="Data de entrega" [formControl]="dateCtrl" />
  `,
})
class DatePickerHostComponent {
  readonly dateCtrl = new FormControl<string | null>('2026-05-10');
}

describe('AhigDatePickerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatePickerHostComponent],
    }).compileComponents();
  });

  it('should display formatted date from ControlValueAccessor and pick new day via calendar', async () => {
    const fixture = TestBed.createComponent(DatePickerHostComponent);
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector('.dp__trigger') as HTMLButtonElement;
    expect(trigger.textContent).toContain('10/05/2026');

    trigger.click();
    await fixture.whenStable();

    const day22 = document.querySelector('[data-day-key="2026-05-22"]') as HTMLButtonElement;
    day22.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.dateCtrl.value).toBe('2026-05-22');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('should clear selected date when clear button is clicked', async () => {
    const fixture = TestBed.createComponent(DatePickerHostComponent);
    await fixture.whenStable();

    const clearBtn = fixture.nativeElement.querySelector('.dp__clear') as HTMLButtonElement;
    clearBtn.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.dateCtrl.value).toBeNull();
  });
});
