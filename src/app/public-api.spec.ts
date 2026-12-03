import * as publicApi from './public-api';

/**
 * Contrato de API pública: se um símbolo sumir do barrel, o consumidor quebra.
 * Este teste é o guarda-corpo mínimo da biblioteca.
 */
describe('AHIG public API', () => {
  it('should export the core component set', () => {
    expect(publicApi.AhigButtonComponent).toBeTruthy();
    expect(publicApi.AhigBadgeComponent).toBeTruthy();
    expect(publicApi.AhigIconComponent).toBeTruthy();
    expect(publicApi.AhigProgressComponent).toBeTruthy();
    expect(publicApi.AhigToggleComponent).toBeTruthy();
    expect(publicApi.AhigSliderComponent).toBeTruthy();
    expect(publicApi.AhigSegmentedControlComponent).toBeTruthy();
    expect(publicApi.AhigTextFieldComponent).toBeTruthy();
    expect(publicApi.AhigDialogComponent).toBeTruthy();
    expect(publicApi.AhigDialogDoubleComponent).toBeTruthy();
  });

  it('should export glass directives, services and presets', () => {
    expect(publicApi.LiquidGlassDirective).toBeTruthy();
    expect(publicApi.SpotlightBorderDirective).toBeTruthy();
    expect(publicApi.ElasticGlassDirective).toBeTruthy();
    expect(publicApi.GlassFilterRegistryComponent).toBeTruthy();
    expect(publicApi.GlassPreferencesService).toBeTruthy();
    expect(publicApi.GlassSpotlightService).toBeTruthy();
    expect(publicApi.DisplacementMapService).toBeTruthy();
    expect(publicApi.GLASS_PRESETS.length).toBe(12);
  });

  it('should export motion, dialog and router APIs', () => {
    expect(publicApi.GsapPresetsService).toBeTruthy();
    expect(publicApi.AhigDialogService).toBeTruthy();
    expect(publicApi.AhigViewTransitionService).toBeTruthy();
    expect(publicApi.LiquidLensOverlayComponent).toBeTruthy();
    expect(typeof publicApi.trackViewTransitionDirection).toBe('function');
  });
});
