import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { AhigOptionComponent } from './ahig-option.component';
import { AhigSelectComponent } from './ahig-select.component';

@Component({
  imports: [ReactiveFormsModule, AhigSelectComponent, AhigOptionComponent],
  template: `
    <ahig-select
      label="Ambiente"
      searchable
      [formControl]="envCtrl"
    >
      <ahig-option value="dev" label="Desenvolvimento" />
      <ahig-option value="stg" label="Homologação" />
      <ahig-option value="prd" label="Produção" [disabled]="disableProd()" />
    </ahig-select>
  `,
})
class SelectHostComponent {
  readonly envCtrl = new FormControl('dev');
  readonly disableProd = signal(true);
}

describe('AhigSelectComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectHostComponent],
    }).compileComponents();
  });

  it('should sync ControlValueAccessor label and navigate with keyboard', async () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLButtonElement;
    expect(trigger.textContent).toContain('Desenvolvimento');

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await fixture.whenStable();

    expect(fixture.componentInstance.envCtrl.value).toBe('stg');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('should close on Escape and support searchable filtering', async () => {
    const fixture = TestBed.createComponent(SelectHostComponent);
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLButtonElement;
    trigger.click();
    await fixture.whenStable();

    const search = document.querySelector('.ahig-select__search-input') as HTMLInputElement;
    search.value = 'Homo';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const hiddenOptions = document.querySelectorAll('ahig-option[hidden]');
    expect(hiddenOptions.length).toBe(2);

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});
