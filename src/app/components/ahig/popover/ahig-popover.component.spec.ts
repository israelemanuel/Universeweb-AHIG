import { Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AhigPopoverComponent } from './ahig-popover.component';
import { AhigPopoverTriggerDirective } from './ahig-popover-trigger.directive';

@Component({
  imports: [AhigPopoverComponent, AhigPopoverTriggerDirective],
  template: `
    <button id="pop-trigger" type="button" [ahigPopoverTriggerFor]="popover">Filtros</button>
    <ahig-popover #popover ariaLabel="Filtros da lista" [closeOnOutsideClick]="closeOnOutside()">
      <p class="popover-text">Conteúdo do popover</p>
      <button id="pop-action" type="button">Aplicar</button>
      <button id="pop-cancel" type="button">Cancelar</button>
    </ahig-popover>
  `,
})
class PopoverHostComponent {
  readonly closeOnOutside = signal(true);
}

const wait = (ms = 20): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

describe('AhigPopover', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PopoverHostComponent] }).compileComponents();
  });

  function popoverOf(fixture: ComponentFixture<PopoverHostComponent>): AhigPopoverComponent {
    return fixture.debugElement.query(By.directive(AhigPopoverComponent))
      .componentInstance as AhigPopoverComponent;
  }

  it('should expose dialog ARIA, open with projected content and return focus on close', async () => {
    const fixture = TestBed.createComponent(PopoverHostComponent);
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector('#pop-trigger') as HTMLButtonElement;
    const popover = popoverOf(fixture);

    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBe(popover.popoverId);
    expect(document.querySelector('.ahig-popover')).toBeNull();

    trigger.click();
    await fixture.whenStable();
    await wait();

    expect(popover.isOpen()).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    const panel = document.querySelector('.ahig-popover[role="dialog"]') as HTMLElement;
    expect(panel).toBeTruthy();
    expect(panel.getAttribute('aria-label')).toBe('Filtros da lista');
    expect(panel.hasAttribute('aria-modal')).toBe(false);
    expect(panel.textContent).toContain('Conteúdo do popover');
    expect(panel.querySelectorAll('button').length).toBe(2);

    popover.close();
    await fixture.whenStable();
    await wait(250);

    expect(popover.isOpen()).toBe(false);
    expect(document.querySelector('.ahig-popover')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('should navigate with arrows/Home/End and cycle Tab inside the panel', async () => {
    const fixture = TestBed.createComponent(PopoverHostComponent);
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector('#pop-trigger') as HTMLButtonElement;
    trigger.click();
    await fixture.whenStable();
    await wait();

    const panel = document.querySelector('.ahig-popover') as HTMLElement;
    const first = document.querySelector('#pop-action') as HTMLButtonElement;
    const second = document.querySelector('#pop-cancel') as HTMLButtonElement;

    first.focus();
    expect(document.activeElement).toBe(first);

    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(second);

    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(first);

    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(second);

    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).toBe(first);

    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
    expect(document.activeElement).toBe(second);

    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(first);

    popoverOf(fixture).close();
    await fixture.whenStable();
    await wait(250);
  });

  it('should close on Escape and return focus to the trigger', async () => {
    const fixture = TestBed.createComponent(PopoverHostComponent);
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector('#pop-trigger') as HTMLButtonElement;
    trigger.click();
    await fixture.whenStable();
    await wait();

    const panel = document.querySelector('.ahig-popover') as HTMLElement;
    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    await wait(250);

    expect(document.querySelector('.ahig-popover')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('should close on backdrop click and respect closeOnOutsideClick=false', async () => {
    const fixture = TestBed.createComponent(PopoverHostComponent);
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector('#pop-trigger') as HTMLButtonElement;
    const popover = popoverOf(fixture);

    trigger.click();
    await fixture.whenStable();
    await wait();

    const backdrop = document.querySelector('.cdk-overlay-backdrop') as HTMLElement;
    expect(backdrop).toBeTruthy();
    backdrop.click();
    await fixture.whenStable();
    await wait(250);

    expect(popover.isOpen()).toBe(false);
    expect(document.querySelector('.ahig-popover')).toBeNull();

    fixture.componentInstance.closeOnOutside.set(false);
    await fixture.whenStable();

    trigger.click();
    await fixture.whenStable();
    await wait();

    (document.querySelector('.cdk-overlay-backdrop') as HTMLElement).click();
    await fixture.whenStable();
    await wait(250);

    expect(popover.isOpen()).toBe(true);

    popover.close(false);
    await fixture.whenStable();
    await wait(250);
  });
});
