import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import {
  AhigAutocompleteComponent,
  type AhigAutocompleteOption,
} from './ahig-autocomplete.component';

@Component({
  imports: [ReactiveFormsModule, AhigAutocompleteComponent],
  template: `
    <ahig-autocomplete
      label="Framework"
      allowCreate
      [options]="options"
      [formControl]="ctrl"
      (queryChange)="lastQuery.set($event)"
      (created)="lastCreated.set($event)"
    />
  `,
})
class AutocompleteHostComponent {
  readonly ctrl = new FormControl<string | null>('ng');
  readonly lastQuery = signal('');
  readonly lastCreated = signal('');
  readonly options: readonly AhigAutocompleteOption<string>[] = [
    { label: 'Angular', value: 'ng', subtitle: 'SSR + Signals' },
    { label: 'GSAP', value: 'gsap', subtitle: 'Flip + Spring' },
    { label: 'CDK Overlay', value: 'cdk', disabled: true },
  ];
}

describe('AhigAutocompleteComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AutocompleteHostComponent],
    }).compileComponents();
  });

  it('should filter options, emit queryChange, and select with keyboard', async () => {
    const fixture = TestBed.createComponent(AutocompleteHostComponent);
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input[role="combobox"]') as HTMLInputElement;
    expect(input.value).toBe('Angular');

    input.dispatchEvent(new FocusEvent('focus'));
    input.value = 'GS';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(fixture.componentInstance.lastQuery()).toBe('GS');
    expect(document.querySelectorAll('.ahig-ac__opt').length).toBe(2); // GSAP + create option

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await fixture.whenStable();

    expect(fixture.componentInstance.ctrl.value).toBe('gsap');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('should create new term via allowCreate when no option matches', async () => {
    const fixture = TestBed.createComponent(AutocompleteHostComponent);
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input[role="combobox"]') as HTMLInputElement;
    input.dispatchEvent(new FocusEvent('focus'));
    input.value = 'LiquidGlass';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await fixture.whenStable();

    expect(fixture.componentInstance.lastCreated()).toBe('LiquidGlass');
    expect(fixture.componentInstance.ctrl.value).toBe('LiquidGlass');
  });
});
