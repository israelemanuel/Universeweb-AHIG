import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigSplitButtonComponent } from './ahig-split-button.component';
import { AhigMenuItemComponent } from '../menu/ahig-menu-item.component';

@Component({
  imports: [AhigSplitButtonComponent, AhigMenuItemComponent],
  template: `
    <ahig-split-button (mainPressed)="mainPressed.set(mainPressed() + 1)">
      <span ahigSplitMain>Publicar</span>
      <ahig-menu-item ahigSplitMenu>Agendar</ahig-menu-item>
      <ahig-menu-item ahigSplitMenu>Salvar rascunho</ahig-menu-item>
    </ahig-split-button>
  `,
})
class SplitHostComponent {
  readonly mainPressed = signal(0);
}

describe('AhigSplitButton', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SplitHostComponent] }).compileComponents();
  });

  it('should emit the main action and open secondary menu', async () => {
    const fixture = TestBed.createComponent(SplitHostComponent);
    await fixture.whenStable();

    const buttons = fixture.nativeElement.querySelectorAll('button.ahig-button') as NodeListOf<HTMLButtonElement>;
    expect(buttons.length).toBe(2);

    buttons[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.mainPressed()).toBe(1);

    buttons[1].click();
    await fixture.whenStable();

    const items = Array.from(document.querySelectorAll('[role="menuitem"]')) as HTMLElement[];
    expect(items.length).toBe(2);
    expect(items[0]?.textContent).toContain('Agendar');
  });
});
