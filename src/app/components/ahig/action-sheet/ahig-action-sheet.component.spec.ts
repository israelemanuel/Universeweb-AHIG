import { Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AhigActionSheetComponent } from './ahig-action-sheet.component';

@Component({
  imports: [AhigActionSheetComponent],
  template: `
    <button id="sheet-open" type="button" (click)="isOpen.set(true)">Abrir</button>
    <ahig-action-sheet
      [(open)]="isOpen"
      [title]="title()"
      [description]="description()"
      ariaLabel="Ações de compartilhamento"
      [dismissible]="dismissible()"
    >
      <button ahigActionSheetActions type="button" id="sheet-action" (click)="chosen = true">
        Copiar link
      </button>
      <button ahigActionSheetActions type="button" id="sheet-action-2">Salvar</button>
    </ahig-action-sheet>
  `,
})
class ActionSheetHostComponent {
  readonly isOpen = signal(false);
  readonly title = signal('Compartilhar');
  readonly description = signal('Escolha um destino');
  readonly dismissible = signal(true);
  chosen = false;
}

const wait = (ms = 20): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

describe('AhigActionSheet', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ActionSheetHostComponent] }).compileComponents();
  });

  function sheetOf(fixture: ComponentFixture<ActionSheetHostComponent>): AhigActionSheetComponent {
    return fixture.debugElement.query(By.directive(AhigActionSheetComponent))
      .componentInstance as AhigActionSheetComponent;
  }

  it('should render a modal dialog with title, description and projected actions', async () => {
    const fixture = TestBed.createComponent(ActionSheetHostComponent);
    await fixture.whenStable();
    await wait();

    expect(document.querySelector('.ahig-action-sheet')).toBeNull();

    fixture.componentInstance.isOpen.set(true);
    await fixture.whenStable();
    await wait(80);

    const dialog = document.querySelector('.ahig-action-sheet[role="dialog"]') as HTMLElement;
    expect(dialog).toBeTruthy();
    expect(dialog.getAttribute('aria-modal')).toBe('true');

    const heading = dialog.querySelector('h2') as HTMLElement;
    expect(heading.textContent).toContain('Compartilhar');
    expect(dialog.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(dialog.hasAttribute('aria-label')).toBe(false);

    const description = dialog.querySelector('p') as HTMLElement;
    expect(description.textContent).toContain('Escolha um destino');
    expect(dialog.getAttribute('aria-describedby')).toBe(description.id);

    const actions = dialog.querySelectorAll('[ahigActionSheetActions]');
    expect(actions.length).toBe(2);
    expect(dialog.querySelector('.ahig-action-sheet__close')).toBeTruthy();
    expect(dialog.querySelectorAll('button').length).toBe(3);

    const action = dialog.querySelector('#sheet-action') as HTMLButtonElement;
    action.click();
    expect(fixture.componentInstance.chosen).toBe(true);

    sheetOf(fixture).close();
    await fixture.whenStable();
    await wait(300);

    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(document.querySelector('.ahig-action-sheet')).toBeNull();
  });

  it('should close on Escape and on backdrop click', async () => {
    const fixture = TestBed.createComponent(ActionSheetHostComponent);
    await fixture.whenStable();

    fixture.componentInstance.isOpen.set(true);
    await fixture.whenStable();
    await wait(80);

    let dialog = document.querySelector('.ahig-action-sheet') as HTMLElement;
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    await wait(300);

    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(document.querySelector('.ahig-action-sheet')).toBeNull();

    fixture.componentInstance.isOpen.set(true);
    await fixture.whenStable();
    await wait(80);

    const backdrop = document.querySelector('.cdk-overlay-backdrop') as HTMLElement;
    expect(backdrop).toBeTruthy();
    backdrop.click();
    await fixture.whenStable();
    await wait(300);

    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(document.querySelector('.ahig-action-sheet')).toBeNull();
  });

  it('should hide the close button and ignore Escape/backdrop when dismissible=false', async () => {
    const fixture = TestBed.createComponent(ActionSheetHostComponent);
    await fixture.whenStable();

    fixture.componentInstance.dismissible.set(false);
    fixture.componentInstance.isOpen.set(true);
    await fixture.whenStable();
    await wait(80);

    const dialog = document.querySelector('.ahig-action-sheet') as HTMLElement;
    expect(dialog.querySelector('.ahig-action-sheet__close')).toBeNull();

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    await wait(150);

    expect(fixture.componentInstance.isOpen()).toBe(true);

    (document.querySelector('.cdk-overlay-backdrop') as HTMLElement).click();
    await fixture.whenStable();
    await wait(150);

    expect(fixture.componentInstance.isOpen()).toBe(true);

    sheetOf(fixture).close();
    await fixture.whenStable();
    await wait(300);

    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(document.querySelector('.ahig-action-sheet')).toBeNull();
  });

  it('should use ariaLabel as fallback when there is no title and close via the close button', async () => {
    const fixture = TestBed.createComponent(ActionSheetHostComponent);
    await fixture.whenStable();

    fixture.componentInstance.title.set('');
    fixture.componentInstance.description.set('');
    fixture.componentInstance.isOpen.set(true);
    await fixture.whenStable();
    await wait(80);

    const dialog = document.querySelector('.ahig-action-sheet') as HTMLElement;
    expect(dialog.getAttribute('aria-label')).toBe('Ações de compartilhamento');
    expect(dialog.hasAttribute('aria-labelledby')).toBe(false);
    expect(dialog.hasAttribute('aria-describedby')).toBe(false);

    const closeButton = dialog.querySelector('.ahig-action-sheet__close') as HTMLButtonElement;
    expect(closeButton.getAttribute('aria-label')).toBe('Fechar');
    closeButton.click();
    await fixture.whenStable();
    await wait(300);

    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(document.querySelector('.ahig-action-sheet')).toBeNull();
  });
});
