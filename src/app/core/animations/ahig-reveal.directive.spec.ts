import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigRevealDirective } from './ahig-reveal.directive';
import { AhigTextAnimateDirective } from './ahig-text-animate.directive';

@Component({
  imports: [AhigRevealDirective, AhigTextAnimateDirective],
  template: `
    <section ahigReveal="fade-up">Conteúdo reveal</section>
    <p ahigTextAnimate="fade">Texto animado</p>
  `,
})
class AnimationHostComponent {}

describe('AHIG reveal directives', () => {
  it('should keep content visible and attach without errors', async () => {
    await TestBed.configureTestingModule({ imports: [AnimationHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(AnimationHostComponent);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Conteúdo reveal');
    expect(fixture.nativeElement.textContent).toContain('Texto animado');
  });
});
