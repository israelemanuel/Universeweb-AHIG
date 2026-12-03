import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigDrawerComponent } from './ahig-drawer.component';

@Component({
  imports: [AhigDrawerComponent],
  template: `
    <ahig-drawer title="Filtros" [(open)]="isOpen" position="right">
      <p class="drawer-content">Opções do filtro</p>
      <div ahigDrawerFooter>
        <button type="button" class="apply-btn" (click)="isOpen.set(false)">Aplicar</button>
      </div>
    </ahig-drawer>
  `,
})
class DrawerHostComponent {
  readonly isOpen = signal(false);
}

describe('AhigDrawerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrawerHostComponent],
    }).compileComponents();
  });

  it('should open in CDK overlay with dialog role and close on close button', async () => {
    const fixture = TestBed.createComponent(DrawerHostComponent);
    await fixture.whenStable();

    expect(document.querySelector('[role="dialog"]')).toBeNull();

    fixture.componentInstance.isOpen.set(true);
    await fixture.whenStable();

    const dialog = document.querySelector('.ahig-drw__panel[role="dialog"]') as HTMLElement;
    expect(dialog).toBeTruthy();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.textContent).toContain('Opções do filtro');

    const closeBtn = dialog.querySelector('ahig-button button') as HTMLButtonElement;
    closeBtn.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(document.querySelector('.ahig-drw__panel[role="dialog"]')).toBeNull();
  });
});
