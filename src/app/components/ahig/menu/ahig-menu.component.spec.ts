import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AhigMenuComponent } from './ahig-menu.component';
import { AhigMenuItemComponent } from './ahig-menu-item.component';
import { AhigMenuTriggerDirective } from './ahig-menu-trigger.directive';

@Component({
  imports: [AhigMenuComponent, AhigMenuItemComponent, AhigMenuTriggerDirective],
  template: `
    <button id="menu-trigger" type="button" [ahigMenuTriggerFor]="menu">Ações</button>
    <ahig-menu #menu ariaLabel="Ações do item">
      <ahig-menu-item>Editar</ahig-menu-item>
      <ahig-menu-item [disabled]="true">Excluir</ahig-menu-item>
      <ahig-menu-item>Compartilhar</ahig-menu-item>
    </ahig-menu>
  `,
})
class MenuHostComponent {}

describe('AhigMenu', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MenuHostComponent] }).compileComponents();
  });

  it('should expose trigger ARIA and open a menu with menuitems', async () => {
    const fixture = TestBed.createComponent(MenuHostComponent);
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector('#menu-trigger') as HTMLButtonElement;
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    await fixture.whenStable();

    const menu = fixture.debugElement.query(By.directive(AhigMenuComponent))
      .componentInstance as AhigMenuComponent;
    expect(menu.isOpen()).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    const panel = document.querySelector('[role="menu"]') as HTMLElement;
    const items = Array.from(document.querySelectorAll('[role="menuitem"]')) as HTMLElement[];
    expect(panel?.getAttribute('aria-label')).toBe('Ações do item');
    expect(items.length).toBe(3);
    expect(items[0]?.textContent).toContain('Editar');
    expect(items[1]?.hasAttribute('disabled')).toBe(true);

    menu.close(false);
    await fixture.whenStable();
    expect(menu.isOpen()).toBe(false);
  });

  it('should close on Escape and return focus to the trigger', async () => {
    const fixture = TestBed.createComponent(MenuHostComponent);
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector('#menu-trigger') as HTMLButtonElement;
    trigger.focus();
    trigger.click();
    await fixture.whenStable();

    const panel = document.querySelector('[role="menu"]') as HTMLElement;
    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 250));

    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});
