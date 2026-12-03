import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigCarouselComponent } from './ahig-carousel.component';
import { AhigCarouselSlideComponent } from './ahig-carousel-slide.component';

@Component({
  imports: [AhigCarouselComponent, AhigCarouselSlideComponent],
  template: `
    <ahig-carousel ariaLabel="Galeria" [autoplay]="autoplay()">
      <ahig-carousel-slide><div class="slide">Slide A</div></ahig-carousel-slide>
      <ahig-carousel-slide><div class="slide">Slide B</div></ahig-carousel-slide>
      <ahig-carousel-slide><div class="slide">Slide C</div></ahig-carousel-slide>
    </ahig-carousel>
  `,
})
class CarouselHostComponent {
  readonly autoplay = signal(0);
}

describe('AhigCarousel', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CarouselHostComponent] }).compileComponents();
  });

  it('should expose carousel semantics and move with arrows/dots', async () => {
    const fixture = TestBed.createComponent(CarouselHostComponent);
    await fixture.whenStable();

    const region = fixture.nativeElement.querySelector('[role="region"]') as HTMLElement;
    expect(region.getAttribute('aria-roledescription')).toBe('carousel');
    expect(region.getAttribute('aria-label')).toBe('Galeria');

    const slides = Array.from(
      fixture.nativeElement.querySelectorAll('ahig-carousel-slide') as NodeListOf<HTMLElement>,
    );
    expect(slides.length).toBe(3);
    expect(slides[0].getAttribute('aria-hidden')).toBeNull();
    expect(slides[1].getAttribute('aria-hidden')).toBe('true');
    expect(slides[1].hasAttribute('inert')).toBe(true);

    const next = fixture.nativeElement.querySelector(
      '.ahig-carousel__nav--next',
    ) as HTMLButtonElement;
    next.click();
    await fixture.whenStable();

    expect(slides[1].getAttribute('aria-hidden')).toBeNull();
    expect(slides[0].getAttribute('aria-hidden')).toBe('true');
    expect(region.textContent).toContain('Slide 2 de 3');
  });

  it('should show a visible pause control for autoplay above 5s', async () => {
    const fixture = TestBed.createComponent(CarouselHostComponent);
    fixture.componentInstance.autoplay.set(7000);
    await fixture.whenStable();

    const pause = fixture.nativeElement.querySelector('.ahig-carousel__pause') as HTMLButtonElement;
    expect(pause).toBeTruthy();
    expect(pause.textContent).toContain('Pausar');
    expect(pause.getAttribute('aria-label')).toContain('Pausar');

    pause.click();
    await fixture.whenStable();
    expect(pause.textContent).toContain('Reproduzir');
  });
});
