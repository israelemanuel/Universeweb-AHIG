import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigToolbarComponent } from './ahig-toolbar.component';

@Component({
  imports: [AhigToolbarComponent],
  template: `
    <ahig-toolbar ariaLabel="Ações do editor" size="compact" [wrap]="false" variant="tinted">
      <span ahigToolbarStart>Início</span>
      <button type="button">Negrito</button>
      <button type="button">Itálico</button>
      <span ahigToolbarEnd>Fim</span>
    </ahig-toolbar>
  `,
})
class ToolbarHostComponent {}

describe('AhigToolbarComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigToolbarComponent, ToolbarHostComponent],
    }).compileComponents();
  });

  it('should render a toolbar with glass defaults and no accessible name by default', async () => {
    const fixture = TestBed.createComponent(AhigToolbarComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement.querySelector('.ahig-toolbar') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.getAttribute('role')).toBe('toolbar');
    expect(root.getAttribute('aria-label')).toBeNull();
    expect(root.classList.contains('ahig-toolbar--regular')).toBe(true);
    expect(root.classList.contains('ahig-toolbar--compact')).toBe(false);
    expect(root.classList.contains('ahig-toolbar--nowrap')).toBe(false);
    expect(root.getAttribute('data-glass-preset')).toBe('surface-bar');
    expect(root.getAttribute('data-glass-disabled')).toBeNull();

    // Slots vazios não reservam espaço na barra.
    const start = fixture.nativeElement.querySelector('.ahig-toolbar__start') as HTMLElement;
    const end = fixture.nativeElement.querySelector('.ahig-toolbar__end') as HTMLElement;
    expect(getComputedStyle(start).display).toBe('none');
    expect(getComputedStyle(end).display).toBe('none');
  });

  it('should expose inputs, presets and the three projected slots', async () => {
    const fixture = TestBed.createComponent(ToolbarHostComponent);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const root = el.querySelector('.ahig-toolbar') as HTMLElement;

    expect(root.getAttribute('role')).toBe('toolbar');
    expect(root.getAttribute('aria-label')).toBe('Ações do editor');
    expect(root.classList.contains('ahig-toolbar--compact')).toBe(true);
    expect(root.classList.contains('ahig-toolbar--tinted')).toBe(true);
    expect(root.classList.contains('ahig-toolbar--nowrap')).toBe(true);
    expect(root.getAttribute('data-glass-preset')).toBe('surface-capsule');

    expect(el.querySelector('.ahig-toolbar__start')?.textContent).toContain('Início');
    const content = el.querySelector('.ahig-toolbar__content') as HTMLElement;
    expect(content.querySelectorAll('button').length).toBe(2);
    expect(el.querySelector('.ahig-toolbar__end')?.textContent).toContain('Fim');
  });

  it('should disable the glass material for the plain variant', async () => {
    const fixture = TestBed.createComponent(AhigToolbarComponent);
    fixture.componentRef.setInput('variant', 'plain');
    fixture.componentRef.setInput('ariaLabel', 'Barra simples');
    await fixture.whenStable();

    const root = fixture.nativeElement.querySelector('.ahig-toolbar') as HTMLElement;
    expect(root.classList.contains('ahig-toolbar--plain')).toBe(true);
    expect(root.getAttribute('data-glass-disabled')).toBe('true');
    expect(root.getAttribute('aria-label')).toBe('Barra simples');
  });

  it('should keep the natural document tab order (no toolbar-level tab stop)', async () => {
    const fixture = TestBed.createComponent(ToolbarHostComponent);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const root = el.querySelector('.ahig-toolbar') as HTMLElement;
    const buttons = Array.from(el.querySelectorAll('button')) as HTMLButtonElement[];

    expect(root.hasAttribute('tabindex')).toBe(false);
    expect(buttons.length).toBe(2);
    expect(buttons.every((button) => button.tabIndex === 0)).toBe(true);
    expect(buttons.every((button) => button.type === 'button')).toBe(true);
  });
});
