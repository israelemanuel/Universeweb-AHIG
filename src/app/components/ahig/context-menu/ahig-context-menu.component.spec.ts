import { Component } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AhigContextMenuItemComponent } from './ahig-context-menu-item.component';
import { AhigContextMenuComponent } from './ahig-context-menu.component';

@Component({
  imports: [AhigContextMenuComponent, AhigContextMenuItemComponent],
  template: `
    <button id="ctx-origin" type="button">Origem</button>
    <ahig-context-menu #menu ariaLabel="Ações do contexto">
      <ahig-context-menu-item (activated)="edited = true">Editar</ahig-context-menu-item>
      <ahig-context-menu-item [disabled]="true">Duplicar</ahig-context-menu-item>
      <ahig-context-menu-item destructive (activated)="removed = true">Remover</ahig-context-menu-item>
    </ahig-context-menu>
  `,
})
class ContextMenuHostComponent {
  edited = false;
  removed = false;
}

const wait = (ms = 20): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

describe('AhigContextMenu', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContextMenuHostComponent],
    }).compileComponents();
  });

  function menuOf(fixture: ComponentFixture<ContextMenuHostComponent>): AhigContextMenuComponent {
    return fixture.debugElement.query(By.directive(AhigContextMenuComponent))
      .componentInstance as AhigContextMenuComponent;
  }

  it('should open at coordinates with role=menu and focus the first enabled item', async () => {
    const fixture = TestBed.createComponent(ContextMenuHostComponent);
    await fixture.whenStable();

    const origin = fixture.nativeElement.querySelector('#ctx-origin') as HTMLButtonElement;
    origin.focus();

    const menu = menuOf(fixture);
    expect(document.querySelector('[role="menu"]')).toBeNull();

    menu.open(24, 48);
    await fixture.whenStable();
    await wait();

    expect(menu.isOpen()).toBe(true);

    const panel = document.querySelector('.ahig-context-menu[role="menu"]') as HTMLElement;
    expect(panel).toBeTruthy();
    expect(panel.getAttribute('aria-label')).toBe('Ações do contexto');
    expect(panel.getAttribute('aria-orientation')).toBe('vertical');
    expect(panel.id).toBe(menu.menuId);

    const items = [...panel.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    expect(items.length).toBe(3);
    expect(items[1]?.hasAttribute('disabled')).toBe(true);
    expect(document.activeElement?.textContent).toContain('Editar');

    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement?.textContent).toContain('Remover');

    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement?.textContent).toContain('Editar');

    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement?.textContent).toContain('Remover');

    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement?.textContent).toContain('Editar');

    menu.close();
    await fixture.whenStable();
    await wait(250);

    expect(menu.isOpen()).toBe(false);
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(origin);
  });

  it('should activate an item and close the menu on selection', async () => {
    const fixture = TestBed.createComponent(ContextMenuHostComponent);
    await fixture.whenStable();

    const origin = fixture.nativeElement.querySelector('#ctx-origin') as HTMLButtonElement;
    origin.focus();

    const menu = menuOf(fixture);
    menu.open(10, 10);
    await fixture.whenStable();
    await wait();

    const remove = document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')[2];
    remove?.click();
    await fixture.whenStable();
    await wait(250);

    expect(fixture.componentInstance.removed).toBe(true);
    expect(menu.isOpen()).toBe(false);
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(origin);
  });

  it('should close on Escape and return focus to the previously focused element', async () => {
    const fixture = TestBed.createComponent(ContextMenuHostComponent);
    await fixture.whenStable();

    const origin = fixture.nativeElement.querySelector('#ctx-origin') as HTMLButtonElement;
    origin.focus();

    const menu = menuOf(fixture);
    menu.open(12, 16);
    await fixture.whenStable();
    await wait();

    const panel = document.querySelector('[role="menu"]') as HTMLElement;
    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    await wait(250);

    expect(menu.isOpen()).toBe(false);
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(origin);
  });

  it('should close immediately on Tab and on backdrop click', async () => {
    const fixture = TestBed.createComponent(ContextMenuHostComponent);
    await fixture.whenStable();

    const origin = fixture.nativeElement.querySelector('#ctx-origin') as HTMLButtonElement;
    origin.focus();

    const menu = menuOf(fixture);
    menu.open(8, 8);
    await fixture.whenStable();
    await wait();

    const panel = document.querySelector('[role="menu"]') as HTMLElement;
    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    await fixture.whenStable();

    expect(menu.isOpen()).toBe(false);
    expect(document.activeElement).toBe(origin);

    menu.open(8, 8);
    await fixture.whenStable();
    await wait();

    const backdrop = document.querySelector('.cdk-overlay-backdrop') as HTMLElement;
    expect(backdrop).toBeTruthy();
    backdrop.click();
    await fixture.whenStable();
    await wait(250);

    expect(menu.isOpen()).toBe(false);
    expect(document.querySelector('[role="menu"]')).toBeNull();
  });
});
