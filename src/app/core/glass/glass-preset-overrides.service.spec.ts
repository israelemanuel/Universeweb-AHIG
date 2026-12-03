import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import {
  GLASS_PRESET_OVERRIDES_STORAGE_KEY,
  GlassPresetOverridesService,
} from './glass-preset-overrides.service';
import { getGlassPreset } from './glass-presets';

describe('GlassPresetOverridesService', () => {
  let service: GlassPresetOverridesService;
  let storage: Storage | null;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    const doc = TestBed.inject(DOCUMENT);
    storage = doc.defaultView?.localStorage ?? null;
    storage?.removeItem(GLASS_PRESET_OVERRIDES_STORAGE_KEY);
    service = TestBed.inject(GlassPresetOverridesService);
  });

  afterEach(() => storage?.removeItem(GLASS_PRESET_OVERRIDES_STORAGE_KEY));

  it('should apply and persist a calibrated preset', () => {
    const map = {
      dataUrl: 'data:image/png;base64,AAAA',
      width: 128,
      height: 128,
    };

    service.apply(
      {
        ...getGlassPreset('surface-card'),
        blur: 20,
        tintOpacity: 0.6,
        displacementScale: 60,
      },
      map,
    );

    const effective = service.effectivePreset('surface-card');
    expect(effective.blur).toBe(20);
    expect(effective.tintOpacity).toBe(0.6);
    expect(effective.displacementScale).toBe(60);
    expect(effective.map?.dataUrl).toBe(map.dataUrl);
    expect(service.hasOverride('surface-card')).toBe(true);

    const persisted = JSON.parse(
      storage?.getItem(GLASS_PRESET_OVERRIDES_STORAGE_KEY) ?? '{}',
    ) as Record<string, { blur: number }>;
    expect(persisted['surface-card']?.blur).toBe(20);
  });

  it('should clear an override back to the base preset', () => {
    service.apply({ ...getGlassPreset('button-pill'), blur: 2 });
    expect(service.effectivePreset('button-pill').blur).toBe(2);
    service.clear('button-pill');
    expect(service.effectivePreset('button-pill').blur).toBe(
      getGlassPreset('button-pill').blur,
    );
    expect(service.hasOverride('button-pill')).toBe(false);
  });
});
