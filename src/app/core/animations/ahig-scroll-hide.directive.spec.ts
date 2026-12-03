import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigScrollHideDirective } from './ahig-scroll-hide.directive';

@Component({
  imports: [AhigScrollHideDirective],
  template: `
    <div id="scroll-host" style="height: 120px; overflow: auto">
      <header [ahigScrollHide]="true" ahigScrollHideContainer="#scroll-host">Barra</header>
      <div style="height: 600px">Conteúdo</div>
    </div>
  `,
})
class ScrollHideHostComponent {}

describe('AhigScrollHide', () => {
  it('should hide on scroll down and reveal on scroll up', async () => {
    await TestBed.configureTestingModule({ imports: [ScrollHideHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ScrollHideHostComponent);
    await fixture.whenStable();

    const host = fixture.nativeElement.querySelector('#scroll-host') as HTMLElement;
    const header = fixture.nativeElement.querySelector('header') as HTMLElement;

    host.scrollTop = 200;
    host.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();

    expect(header.classList).toContain('ahig-scroll-hide--hidden');
    expect(header.hasAttribute('inert')).toBe(true);
    expect(header.style.transform).toContain('-100%');

    host.scrollTop = 50;
    host.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();

    expect(header.classList).not.toContain('ahig-scroll-hide--hidden');
    expect(header.hasAttribute('inert')).toBe(false);
  });
});
