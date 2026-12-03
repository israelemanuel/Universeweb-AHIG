import { DOCUMENT } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AHIG_GLASS_PREVIEW_SCOPE } from './glass-preview-scope';
import { getGlassPreset, type GlassPreset } from './glass-presets';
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

@Component({
  imports: [LiquidGlassDirective],
  providers: [
    {
      provide: AHIG_GLASS_PREVIEW_SCOPE,
      useFactory: () => {
        const host = new GlassPreviewScopeHostState();
        return { preset: host.livePreset, filterUrl: 'url(#ahig-studio-live-filter)' };
      },
    },
  ],
  template: `
    <div id="matching" ahigGlass="button-pill"></div>
    <div id="other" ahigGlass="surface-capsule"></div>
  `,
})
class GlassPreviewScopeHostComponent {}

class GlassPreviewScopeHostState {
  static current = signal<GlassPreset>({
    ...getGlassPreset('button-pill'),
    blur: 14,
  });
  readonly livePreset = GlassPreviewScopeHostState.current;
}

describe('LiquidGlassDirective preview scope', () => {
  it('should override only the matching preset id and react to signal updates', async () => {
    GlassPreviewScopeHostState.current.set({
      ...getGlassPreset('button-pill'),
      blur: 14,
    });

    await TestBed.configureTestingModule({
      imports: [GlassPreviewScopeHostComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(GlassPreviewScopeHostComponent);
    await fixture.whenStable();

    const matching = fixture.nativeElement.querySelector('#matching') as HTMLElement;
    const other = fixture.nativeElement.querySelector('#other') as HTMLElement;

    expect(matching.style.getPropertyValue('--ahig-glass-blur')).toBe('14px');
    expect(matching.style.getPropertyValue('--ahig-glass-filter')).toBe(
      'url(#ahig-studio-live-filter)',
    );
    expect(other.style.getPropertyValue('--ahig-glass-blur')).toBe(
      `${getGlassPreset('surface-capsule').blur}px`,
    );
    expect(other.style.getPropertyValue('--ahig-glass-filter')).toBe(
      'url("#ahig-glass-surface-capsule")',
    );

    GlassPreviewScopeHostState.current.set({
      ...getGlassPreset('button-pill'),
      blur: 22,
    });
    await fixture.whenStable();

    expect(matching.style.getPropertyValue('--ahig-glass-blur')).toBe('22px');
  });
});

@Component({
  imports: [LiquidGlassDirective],
  template: `<div id="safari-probe" ahigGlass="button-pill"></div>`,
})
class SafariProbeHostComponent {}

describe('LiquidGlassDirective cross-browser mode detection', () => {
  it('should force fallback mode on Safari/WebKit even when CSS.supports parses url()', async () => {
    await TestBed.configureTestingModule({
      imports: [SafariProbeHostComponent],
    }).compileComponents();

    const doc = TestBed.inject(DOCUMENT);
    const view = doc.defaultView;
    const originalCss = view?.CSS;
    const originalUa = view?.navigator?.userAgent;

    if (view) {
      Object.defineProperty(view, 'CSS', {
        configurable: true,
        value: {
          supports: (prop: string, value?: string) =>
            prop === 'backdrop-filter' && Boolean(value?.includes('url(')),
        },
      });
      Object.defineProperty(view.navigator, 'userAgent', {
        configurable: true,
        value:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
      });
    }

    try {
      const fixture = TestBed.createComponent(SafariProbeHostComponent);
      await fixture.whenStable();

      const el = fixture.nativeElement.querySelector('#safari-probe') as HTMLElement;
      expect(el.getAttribute('data-glass-mode')).toBe('fallback');
    } finally {
      if (view) {
        Object.defineProperty(view, 'CSS', { configurable: true, value: originalCss });
        Object.defineProperty(view.navigator, 'userAgent', {
          configurable: true,
          value: originalUa,
        });
      }
    }
  });
});
