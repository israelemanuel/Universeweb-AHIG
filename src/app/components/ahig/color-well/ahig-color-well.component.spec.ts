import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type AhigColorWellColor, AhigColorWellComponent } from './ahig-color-well.component';

@Component({
  imports: [AhigColorWellComponent],
  template: `
    <ahig-color-well
      [colors]="colors"
      [(value)]="value"
      [columns]="3"
      ariaLabel="Cor de destaque"
    />
  `,
})
class ColorWellHostComponent {
  readonly colors: readonly AhigColorWellColor[] = [
    { value: '#ff3b30', label: 'Vermelho' },
    { value: '#ff9500', label: 'Laranja' },
    { value: '#007aff', label: 'Azul' },
    { value: '#34c759', label: 'Verde' },
    { value: '#af52de', label: 'Roxo' },
  ];
  readonly value = signal('#007aff');
}

describe('AhigColorWellComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColorWellHostComponent],
    }).compileComponents();
  });

  async function createFixture() {
    const fixture = TestBed.createComponent(ColorWellHostComponent);
    await fixture.whenStable();
    const group = fixture.nativeElement.querySelector('[role="radiogroup"]') as HTMLElement;
    const radios = Array.from(
      fixture.nativeElement.querySelectorAll('[role="radio"]'),
    ) as HTMLButtonElement[];
    return { fixture, group, radios };
  }

  it('should render a labelled radiogroup with inline color samples and grid columns', async () => {
    const { fixture, group, radios } = await createFixture();
    await fixture.whenStable();

    expect(group.getAttribute('aria-label')).toBe('Cor de destaque');
    expect(group.getAttribute('style')).toContain('repeat(3');
    expect(radios).toHaveLength(5);
    expect(radios[0].textContent).toContain('Vermelho');

    const sample = radios[0].querySelector('.ahig-color-well__swatch') as HTMLElement;
    expect(sample.style.backgroundColor).not.toBe('');

    expect(radios[2].getAttribute('aria-checked')).toBe('true');
    expect(radios[0].getAttribute('aria-checked')).toBe('false');
    expect(radios[2].getAttribute('tabindex')).toBe('0');
    expect(radios[0].getAttribute('tabindex')).toBe('-1');
  });

  it('should select with arrow keys, Home and End while updating the model and focus', async () => {
    const { fixture, radios } = await createFixture();
    await fixture.whenStable();

    radios[2].focus();
    radios[2].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();

    expect(fixture.componentInstance.value()).toBe('#34c759');
    expect(radios[3].getAttribute('aria-checked')).toBe('true');
    expect(document.activeElement).toBe(radios[3]);

    radios[3].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.value()).toBe('#ff9500');
    expect(document.activeElement).toBe(radios[1]);

    radios[1].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.value()).toBe('#ff3b30');

    radios[0].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.value()).toBe('#af52de');

    radios[4].dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.value()).toBe('#ff9500');
  });

  it('should select by click and follow external model updates', async () => {
    const { fixture, radios } = await createFixture();
    await fixture.whenStable();

    radios[0].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.value()).toBe('#ff3b30');
    expect(radios[0].getAttribute('aria-checked')).toBe('true');
    expect(radios[0].getAttribute('tabindex')).toBe('0');

    fixture.componentInstance.value.set('#af52de');
    await fixture.whenStable();

    expect(radios[4].getAttribute('aria-checked')).toBe('true');
    expect(radios[4].getAttribute('tabindex')).toBe('0');
    expect(radios[0].getAttribute('aria-checked')).toBe('false');

    fixture.componentInstance.value.set('');
    await fixture.whenStable();

    expect(radios.every((radio) => radio.getAttribute('aria-checked') === 'false')).toBe(true);
    expect(radios[0].getAttribute('tabindex')).toBe('0');
  });
});
