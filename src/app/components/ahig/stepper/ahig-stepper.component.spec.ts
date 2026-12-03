import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type AhigStep, AhigStepperComponent } from './ahig-stepper.component';

@Component({
  imports: [AhigStepperComponent],
  template: `
    <ahig-stepper
      [steps]="steps"
      [(active)]="active"
      [orientation]="orientation()"
      ariaLabel="Progresso do cadastro"
      (stepChange)="changes.push($event)"
    />
  `,
})
class StepperHostComponent {
  readonly steps: readonly AhigStep[] = [
    { label: 'Conta', description: 'Dados básicos' },
    { label: 'Perfil', description: 'Preferências' },
    { label: 'Revisão' },
    { label: 'Publicar', disabled: true },
  ];
  readonly active = signal(0);
  readonly orientation = signal<'horizontal' | 'vertical'>('horizontal');
  readonly changes: number[] = [];
}

describe('AhigStepperComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StepperHostComponent],
    }).compileComponents();
  });

  async function createFixture() {
    const fixture = TestBed.createComponent(StepperHostComponent);
    await fixture.whenStable();
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('.ahig-stepper__step'),
    ) as HTMLButtonElement[];
    return { fixture, buttons };
  }

  it('should render steps with ARIA, descriptions and roving tabindex', async () => {
    const { fixture, buttons } = await createFixture();
    await fixture.whenStable();

    const list = fixture.nativeElement.querySelector('.ahig-stepper__list') as HTMLElement;
    expect(list.getAttribute('aria-label')).toBe('Progresso do cadastro');
    expect(buttons).toHaveLength(4);
    expect(buttons[0].textContent).toContain('Conta');
    expect(buttons[0].textContent).toContain('Dados básicos');

    expect(buttons[0].getAttribute('aria-current')).toBe('step');
    expect(buttons[1].getAttribute('aria-current')).toBeNull();
    expect(buttons[0].getAttribute('tabindex')).toBe('0');
    expect(buttons[1].getAttribute('tabindex')).toBe('-1');
    expect(buttons[3].disabled).toBe(true);

    fixture.componentInstance.orientation.set('vertical');
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.ahig-stepper--vertical')).toBeTruthy();
  });

  it('should select a step by click and emit stepChange', async () => {
    const { fixture, buttons } = await createFixture();
    await fixture.whenStable();

    buttons[2].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.active()).toBe(2);
    expect(fixture.componentInstance.changes).toEqual([2]);
    expect(buttons[2].getAttribute('aria-current')).toBe('step');
    expect(buttons[2].getAttribute('tabindex')).toBe('0');

    buttons[3].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.active()).toBe(2);
    expect(fixture.componentInstance.changes).toEqual([2]);
  });

  it('should move selection and focus with arrows, Home and End skipping disabled steps', async () => {
    const { fixture, buttons } = await createFixture();
    await fixture.whenStable();

    buttons[0].focus();
    buttons[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();

    expect(fixture.componentInstance.active()).toBe(1);
    expect(document.activeElement).toBe(buttons[1]);

    buttons[1].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.active()).toBe(2);

    // From the last enabled step, ArrowRight wraps to the first, skipping disabled.
    buttons[2].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.active()).toBe(0);

    buttons[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.active()).toBe(2);
    expect(document.activeElement).toBe(buttons[2]);

    buttons[2].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.active()).toBe(0);

    buttons[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.active()).toBe(2);
  });
});
