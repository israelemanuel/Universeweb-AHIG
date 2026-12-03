import { TestBed } from '@angular/core/testing';
import {
  AHIG_MOTION_LEVELS,
  GLASS_PREFERENCES_CONFIG,
  GlassPreferencesService,
} from './glass-preferences.service';

describe('GlassPreferencesService motion degree', () => {
  let service: GlassPreferencesService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: GLASS_PREFERENCES_CONFIG,
          useValue: { persist: false },
        },
      ],
    });
    service = TestBed.inject(GlassPreferencesService);
  });

  it('should expose three motion presets', () => {
    expect(AHIG_MOTION_LEVELS.map((level) => level.value)).toEqual([0, 1, 2]);
  });

  it('should expose and update the glass level and override reduceTransparency', () => {
    expect(service.glassLevel()).toBe(1);
    service.setGlassLevel(0);
    expect(service.glassLevel()).toBe(0);
    expect(service.reduceTransparency()).toBe(true);
    service.setGlassLevel(2);
    expect(service.glassLevel()).toBe(2);
    expect(service.reduceTransparency()).toBe(false);
  });

  it('should disable everything at 0 and only cards at 1', () => {
    service.setMotionLevel(0);
    expect(service.motionLevel()).toBe(0);
    expect(service.reduceMotion()).toBe(true);
    expect(service.motionAllowed('control')).toBe(false);
    expect(service.motionAllowed('card')).toBe(false);

    service.setMotionLevel(1);
    expect(service.reduceMotion()).toBe(false);
    expect(service.motionAllowed('control')).toBe(true);
    expect(service.motionAllowed('text')).toBe(true);
    expect(service.motionAllowed('card')).toBe(false);
    expect(service.motionAllowed('other')).toBe(false);

    service.setMotionLevel(2);
    expect(service.motionAllowed('card')).toBe(true);
  });
});
