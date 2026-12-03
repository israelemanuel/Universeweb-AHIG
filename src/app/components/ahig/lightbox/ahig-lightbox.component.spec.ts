import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigLightboxComponent, type AhigLightboxItem } from './ahig-lightbox.component';

const SVG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="10" height="10"%3E%3Crect width="10" height="10" fill="%23333"/%3E%3C/svg%3E';

@Component({
  imports: [AhigLightboxComponent],
  template: `<ahig-lightbox [items]="items" [(open)]="open" />`,
})
class LightboxHostComponent {
  readonly open = signal(false);
  readonly items: readonly AhigLightboxItem[] = [
    { src: SVG, title: 'Primeira', description: 'Descrição 1' },
    { src: SVG, title: 'Segunda', description: 'Descrição 2' },
  ];
}

describe('AhigLightbox', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [LightboxHostComponent] }).compileComponents();
  });

  it('should open a modal, navigate and close with Escape', async () => {
    const fixture = TestBed.createComponent(LightboxHostComponent);
    await fixture.whenStable();
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const dialog = document.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog).toBeTruthy();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.textContent).toContain('Primeira');

    const next = Array.from(dialog.querySelectorAll('button')).find((button) =>
      button.getAttribute('aria-label')?.includes('Próxima'),
    ) as HTMLButtonElement;
    next.click();
    await fixture.whenStable();
    expect(dialog.textContent).toContain('Segunda');

    const thumbs = Array.from(dialog.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];
    expect(thumbs.length).toBe(2);
    thumbs[0].click();
    await fixture.whenStable();
    expect(dialog.textContent).toContain('Primeira');

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 300));

    expect(fixture.componentInstance.open()).toBe(false);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
});
