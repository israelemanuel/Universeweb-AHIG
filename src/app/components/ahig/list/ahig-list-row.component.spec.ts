import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigListRowComponent } from './ahig-list-row.component';
import { AhigListComponent } from './ahig-list.component';

@Component({
  imports: [AhigListComponent, AhigListRowComponent],
  template: `
    <ahig-list ariaLabel="Arquivos" divided dense>
      <ahig-list-row
        ariaLabel="Relatório"
        interactive
        [(selected)]="selected"
        (pressed)="onPressed()"
      >
        <span ahigListLeading>ICO</span>
        <span>Relatório mensal</span>
        <span ahigListTrailing>PDF</span>
      </ahig-list-row>

      <ahig-list-row ariaLabel="Pasta estática">Somente leitura</ahig-list-row>

      <ahig-list-row ariaLabel="Bloqueado" interactive disabled> Indisponível </ahig-list-row>
    </ahig-list>
  `,
})
class ListHostComponent {
  readonly selected = signal(false);
  readonly presses = signal(0);

  onPressed(): void {
    this.presses.update((value) => value + 1);
  }
}

describe('AhigListRowComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigListComponent, AhigListRowComponent, ListHostComponent],
    }).compileComponents();
  });

  it('should render list and row semantics with projected slots', async () => {
    const fixture = TestBed.createComponent(ListHostComponent);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const list = el.querySelector('[role="list"]') as HTMLElement;

    expect(list).toBeTruthy();
    expect(list.getAttribute('aria-label')).toBe('Arquivos');
    expect(list.classList.contains('ahig-list--divided')).toBe(true);
    expect(list.classList.contains('ahig-list--dense')).toBe(true);
    expect(list.getAttribute('data-glass-preset')).toBeNull();
    expect(list.classList.contains('ahig-glass')).toBe(false);

    const rows = Array.from(el.querySelectorAll('[role="listitem"]')) as HTMLElement[];
    expect(rows.length).toBe(3);

    const first = rows[0];
    expect(first.querySelector('.ahig-list-row__leading')?.textContent).toContain('ICO');
    expect(first.querySelector('.ahig-list-row__content')?.textContent).toContain(
      'Relatório mensal',
    );
    expect(first.querySelector('.ahig-list-row__trailing')?.textContent).toContain('PDF');
    expect(first.querySelector('.ahig-list-row__divider')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    // O divisor não aparece antes da primeira linha; nas seguintes, sim.
    expect(
      getComputedStyle(first.querySelector('.ahig-list-row__divider') as HTMLElement).display,
    ).toBe('none');
    expect(
      getComputedStyle(rows[1].querySelector('.ahig-list-row__divider') as HTMLElement).display,
    ).toBe('block');
  });

  it('should expose an interactive row as a toggle button and emit pressed on click', async () => {
    const fixture = TestBed.createComponent(ListHostComponent);
    await fixture.whenStable();

    const host = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;
    const row = el.querySelectorAll('[role="listitem"]')[0] as HTMLElement;
    const surface = row.querySelector('.ahig-list-row__surface') as HTMLElement;

    expect(surface.getAttribute('role')).toBe('button');
    expect(surface.getAttribute('tabindex')).toBe('0');
    expect(surface.getAttribute('aria-label')).toBe('Relatório');
    expect(surface.getAttribute('aria-pressed')).toBe('false');
    expect(row.hasAttribute('aria-label')).toBe(false);
    expect(surface.getAttribute('data-glass-preset')).toBeNull();
    expect(surface.classList.contains('ahig-glass')).toBe(false);

    surface.click();
    await fixture.whenStable();

    expect(host.selected()).toBe(true);
    expect(host.presses()).toBe(1);
    expect(surface.getAttribute('aria-pressed')).toBe('true');
    expect(row.classList.contains('ahig-list-row--selected')).toBe(true);
    expect(surface.classList.contains('ahig-list-row__surface--selected')).toBe(true);
    expect(surface.getAttribute('data-glass-preset')).toBeNull();

    surface.click();
    await fixture.whenStable();

    expect(host.selected()).toBe(false);
    expect(host.presses()).toBe(2);
    expect(surface.getAttribute('aria-pressed')).toBe('false');
  });

  it('should toggle with Enter and Space and prevent the native default', async () => {
    const fixture = TestBed.createComponent(ListHostComponent);
    await fixture.whenStable();

    const host = fixture.componentInstance;
    const row = fixture.nativeElement.querySelectorAll('[role="listitem"]')[0] as HTMLElement;
    const surface = row.querySelector('.ahig-list-row__surface') as HTMLElement;
    surface.focus();

    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    expect(surface.dispatchEvent(enter)).toBe(false);
    await fixture.whenStable();
    expect(host.selected()).toBe(true);
    expect(host.presses()).toBe(1);

    const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    expect(surface.dispatchEvent(space)).toBe(false);
    await fixture.whenStable();
    expect(host.selected()).toBe(false);
    expect(host.presses()).toBe(2);
  });

  it('should keep non-interactive and disabled rows out of the tab order', async () => {
    const fixture = TestBed.createComponent(ListHostComponent);
    await fixture.whenStable();

    const host = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;
    const rows = Array.from(el.querySelectorAll('[role="listitem"]')) as HTMLElement[];

    const staticSurface = rows[1].querySelector('.ahig-list-row__surface') as HTMLElement;
    expect(staticSurface.hasAttribute('role')).toBe(false);
    expect(staticSurface.hasAttribute('tabindex')).toBe(false);
    expect(staticSurface.hasAttribute('aria-pressed')).toBe(false);
    expect(rows[1].getAttribute('aria-label')).toBe('Pasta estática');

    staticSurface.click();
    await fixture.whenStable();
    expect(host.presses()).toBe(0);

    const disabledSurface = rows[2].querySelector('.ahig-list-row__surface') as HTMLElement;
    expect(disabledSurface.getAttribute('role')).toBe('button');
    expect(disabledSurface.hasAttribute('tabindex')).toBe(false);
    expect(disabledSurface.getAttribute('aria-disabled')).toBe('true');

    disabledSurface.click();
    disabledSurface.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(host.presses()).toBe(0);
    expect(host.selected()).toBe(false);
  });
});
