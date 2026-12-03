import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LiquidGlassDirective } from './liquid-glass.directive';

@Component({
  imports: [LiquidGlassDirective],
  template: `
    <div id="glass-root" ahigGlass="surface-card">
      <span id="glass-child" ahigGlass="surface-input"></span>
      <span id="glass-forced-root" ahigGlass="surface-input" ahigGlassDepth="root"></span>
    </div>
  `,
})
class GlassDepthHostComponent {}

describe('LiquidGlassDirective depth', () => {
  it('should mark nested glass without filtering and allow explicit root', async () => {
    await TestBed.configureTestingModule({ imports: [GlassDepthHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(GlassDepthHostComponent);
    await fixture.whenStable();

    const root = fixture.nativeElement.querySelector('#glass-root') as HTMLElement;
    const child = fixture.nativeElement.querySelector('#glass-child') as HTMLElement;
    const forced = fixture.nativeElement.querySelector('#glass-forced-root') as HTMLElement;

    expect(root.getAttribute('data-glass-depth')).toBe('root');
    expect(child.getAttribute('data-glass-depth')).toBe('nested');
    expect(forced.getAttribute('data-glass-depth')).toBe('root');
  });
});
