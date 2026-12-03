import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { AhigSearchFieldComponent } from './ahig-search-field.component';

@Component({
  imports: [ReactiveFormsModule, AhigSearchFieldComponent],
  template: `
    <ahig-search-field
      [formControl]="ctrl"
      placeholder="Buscar componentes"
      ariaLabel="Buscar componentes"
      (cleared)="clearedCount = clearedCount + 1"
    />
  `,
})
class SearchFieldHostComponent {
  readonly ctrl = new FormControl('angular', { nonNullable: true });
  clearedCount = 0;
}

@Component({
  imports: [AhigSearchFieldComponent],
  template: `
    <ahig-search-field
      [(value)]="value"
      [disabled]="disabled()"
      placeholder="Buscar componentes"
      ariaLabel="Buscar componentes"
    />
  `,
})
class SearchFieldDisabledHostComponent {
  readonly value = signal('termo');
  readonly disabled = signal(true);
}

describe('AhigSearchFieldComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchFieldHostComponent],
    }).compileComponents();
  });

  function createFixture() {
    const fixture = TestBed.createComponent(SearchFieldHostComponent);
    const input = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;
    return { fixture, input };
  }

  it('should render a labelled search input and sync the form control', async () => {
    const { fixture, input } = createFixture();
    await fixture.whenStable();

    expect(input).toBeTruthy();
    expect(input.getAttribute('aria-label')).toBe('Buscar componentes');
    expect(input.placeholder).toBe('Buscar componentes');
    expect(input.value).toBe('angular');

    input.value = 'ssr';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();

    expect(fixture.componentInstance.ctrl.value).toBe('ssr');

    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(fixture.componentInstance.ctrl.touched).toBe(true);
  });

  it('should clear with the accessible button and emit cleared', async () => {
    const { fixture, input } = createFixture();
    await fixture.whenStable();

    const clearButton = fixture.nativeElement.querySelector(
      '.ahig-search-field__clear',
    ) as HTMLButtonElement;
    expect(clearButton).toBeTruthy();
    expect(clearButton.getAttribute('aria-label')).toBe('Limpar busca');

    clearButton.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.ctrl.value).toBe('');
    expect(fixture.componentInstance.clearedCount).toBe(1);
    expect(input.value).toBe('');
    expect(fixture.nativeElement.querySelector('.ahig-search-field__clear')).toBeNull();
  });

  it('should clear on Escape only when there is a value', async () => {
    const { fixture, input } = createFixture();
    await fixture.whenStable();

    fixture.componentInstance.ctrl.setValue('');
    await fixture.whenStable();

    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.ctrl.value).toBe('');
    expect(fixture.componentInstance.clearedCount).toBe(0);

    fixture.componentInstance.ctrl.setValue('stepper');
    await fixture.whenStable();

    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();

    expect(fixture.componentInstance.ctrl.value).toBe('');
    expect(fixture.componentInstance.clearedCount).toBe(1);
  });

  it('should respect the disabled input', async () => {
    const fixture = TestBed.createComponent(SearchFieldDisabledHostComponent);
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(fixture.nativeElement.querySelector('.ahig-search-field__clear')).toBeNull();

    fixture.componentInstance.disabled.set(false);
    await fixture.whenStable();

    expect(input.disabled).toBe(false);
    expect(fixture.nativeElement.querySelector('.ahig-search-field__clear')).toBeTruthy();
  });

  it('should respect the form disabled state', async () => {
    const { fixture, input } = createFixture();
    await fixture.whenStable();

    fixture.componentInstance.ctrl.disable();
    await fixture.whenStable();

    expect(input.disabled).toBe(true);
    expect(fixture.nativeElement.querySelector('.ahig-search-field__clear')).toBeNull();
  });
});
