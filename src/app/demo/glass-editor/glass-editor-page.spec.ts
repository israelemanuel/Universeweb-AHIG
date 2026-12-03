import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GlassPresetOverridesService } from '../../core/glass';
import { GlassEditorPage } from './glass-editor-page';

describe('GlassEditorPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GlassEditorPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render the corresponding real AHIG component in the optical preview for selected presets', async () => {
    const fixture = TestBed.createComponent(GlassEditorPage);
    const component = fixture.componentInstance;
    await fixture.whenStable();

    const stage = fixture.nativeElement.querySelector('.studio__canvas-stage') as HTMLElement;
    expect(stage.querySelector('ahig-card')).toBeTruthy();

    component.loadPreset('button-pill');
    await fixture.whenStable();
    expect(stage.querySelector('ahig-button')).toBeTruthy();
    expect(stage.querySelector('ahig-card')).toBeNull();

    component.loadPreset('control-thumb');
    await fixture.whenStable();
    expect(stage.querySelector('ahig-toggle')).toBeTruthy();
    expect(stage.querySelector('[data-glass-preset="control-thumb"]')).toBeTruthy();

    component.loadPreset('surface-input');
    await fixture.whenStable();
    expect(stage.querySelector('ahig-text-field')).toBeTruthy();

    component.loadPreset('surface-popover');
    await fixture.whenStable();
    expect(stage.querySelector('ahig-popover .ahig-popover')).toBeTruthy();

    component.loadPreset('surface-modal');
    await fixture.whenStable();
    expect(stage.querySelector('ahig-dialog .ahig-dialog')).toBeTruthy();

    component.loadPreset('surface-sheet');
    await fixture.whenStable();
    expect(stage.querySelector('ahig-drawer .ahig-drw__panel')).toBeTruthy();

    component.loadPreset('overlay-control');
    await fixture.whenStable();
    expect(stage.querySelector('ahig-carousel [data-glass-preset="overlay-control"]')).toBeTruthy();

    component.loadPreset('media-control-circle');
    await fixture.whenStable();
    expect(
      stage.querySelector('ahig-media-box [data-glass-preset="media-control-circle"]'),
    ).toBeTruthy();
  });

  it('should reflect live slider edits on the previewed component without persisting global overrides', async () => {
    const fixture = TestBed.createComponent(GlassEditorPage);
    const component = fixture.componentInstance;
    const overrides = TestBed.inject(GlassPresetOverridesService);
    await fixture.whenStable();

    component.loadPreset('button-pill');
    component.blur.set(18);
    await fixture.whenStable();

    const buttonSurface = fixture.nativeElement.querySelector(
      '.studio__canvas-stage ahig-button [data-glass-preset="button-pill"]',
    ) as HTMLElement;

    expect(buttonSurface).toBeTruthy();
    expect(buttonSurface.style.getPropertyValue('--ahig-glass-blur')).toBe('18px');
    expect(buttonSurface.style.getPropertyValue('--ahig-glass-filter')).toBe(
      'url(#ahig-studio-live-filter)',
    );
    expect(overrides.hasOverride('button-pill')).toBe(false);
  });

  it('should preserve preset radius when applying circular presets to the system', async () => {
    const fixture = TestBed.createComponent(GlassEditorPage);
    const component = fixture.componentInstance;
    const overrides = TestBed.inject(GlassPresetOverridesService);
    await fixture.whenStable();

    component.loadPreset('button-icon');
    component.blur.set(10);
    component.applyToSystem();
    await fixture.whenStable();

    expect(overrides.effectivePreset('button-icon').radius).toBe('50%');
    overrides.clearAll();
  });
});
