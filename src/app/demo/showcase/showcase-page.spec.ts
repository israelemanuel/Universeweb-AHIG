import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GlassPreferencesService } from '../../core/glass';
import { ShowcasePage } from './showcase-page';

describe('ShowcasePage backdrop simulation', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShowcasePage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should show the hide-cards toggle only in glassLevel 2 and switch backdrops', async () => {
    const prefs = TestBed.inject(GlassPreferencesService);
    prefs.setGlassLevel(1);

    const fixture = TestBed.createComponent(ShowcasePage);
    const component = fixture.componentInstance;
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const page = root.querySelector('.showcase') as HTMLElement;
    const backdrop = root.querySelector('.showcase__backdrop') as HTMLElement;

    expect(root.querySelector('.showcase__sim-controls')).toBeNull();
    expect(page.classList.contains('showcase--cards-hidden')).toBe(false);

    prefs.setGlassLevel(2);
    await fixture.whenStable();
    expect(root.querySelector('.showcase__sim-controls')).toBeTruthy();

    component.hideBackdropCards.set(true);
    await fixture.whenStable();
    expect(page.classList.contains('showcase--cards-hidden')).toBe(true);
    expect(backdrop.classList.contains('is-mesh')).toBe(true);

    component.setBackdropMode('stripes');
    await fixture.whenStable();
    expect(backdrop.classList.contains('is-stripes')).toBe(true);

    component.setBackdropMode('typography');
    await fixture.whenStable();
    expect(backdrop.classList.contains('is-typography')).toBe(true);
    expect(backdrop.querySelector('.showcase__backdrop-copy')).toBeTruthy();

    prefs.setGlassLevel(1);
    await fixture.whenStable();
    expect(root.querySelector('.showcase__sim-controls')).toBeNull();
    expect(page.classList.contains('showcase--cards-hidden')).toBe(false);
    expect(backdrop.classList.contains('is-typography')).toBe(false);
  });
});
