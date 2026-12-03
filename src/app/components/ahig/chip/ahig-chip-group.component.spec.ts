import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { AhigChipComponent } from './ahig-chip.component';
import { AhigChipGroupComponent, type AhigChipValue } from './ahig-chip-group.component';

@Component({
  imports: [AhigChipGroupComponent, AhigChipComponent],
  template: `
    <ahig-chip-group selectionMode="single" [(value)]="value" ariaLabel="Filtro">
      <ahig-chip value="angular" label="Angular" />
      <ahig-chip value="ssr" label="SSR" />
    </ahig-chip-group>
  `,
})
class SingleChipHostComponent {
  readonly value = signal<AhigChipValue>(null);
}

@Component({
  imports: [AhigChipGroupComponent, AhigChipComponent, ReactiveFormsModule],
  template: `
    <ahig-chip-group selectionMode="multiple" [formControl]="control" (removed)="removed.set($event)">
      <ahig-chip value="a" label="A" removable />
      <ahig-chip value="b" label="B" />
    </ahig-chip-group>
  `,
})
class MultipleChipHostComponent {
  readonly control = new FormControl<AhigChipValue>(['a']);
  readonly removed = signal<string | null>(null);
}

describe('AhigChipGroup', () => {
  it('should select a single chip and expose radio semantics', async () => {
    await TestBed.configureTestingModule({ imports: [SingleChipHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(SingleChipHostComponent);
    await fixture.whenStable();

    const chips = Array.from(
      fixture.nativeElement.querySelectorAll('[role="radio"]'),
    ) as HTMLButtonElement[];
    expect(chips.length).toBe(2);
    chips[1].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.value()).toBe('ssr');
    expect(chips[1].getAttribute('aria-checked')).toBe('true');

    chips[1].focus();
    chips[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await fixture.whenStable();
    expect(document.activeElement).toBe(chips[0]);
  });

  it('should support multiple selection, CVA and removal', async () => {
    await TestBed.configureTestingModule({ imports: [MultipleChipHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(MultipleChipHostComponent);
    await fixture.whenStable();

    const chips = Array.from(
      fixture.nativeElement.querySelectorAll('[role="checkbox"]'),
    ) as HTMLButtonElement[];
    chips[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.control.value).toEqual(['a', 'b']);

    const remove = chips[0].closest('ahig-chip')?.querySelector('[data-ahig-chip-remove]') as HTMLButtonElement;
    remove.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.removed()).toBe('a');
    expect(fixture.componentInstance.control.value).toEqual(['b']);
  });
});
