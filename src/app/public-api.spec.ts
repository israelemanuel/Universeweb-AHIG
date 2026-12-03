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
    expect(publicApi.AhigCardComponent).toBeTruthy();
    expect(publicApi.AhigEmptyStateComponent).toBeTruthy();
    expect(publicApi.AhigMenuComponent).toBeTruthy();
    expect(publicApi.AhigMenuItemComponent).toBeTruthy();
    expect(publicApi.AhigSplitButtonComponent).toBeTruthy();
    expect(publicApi.AhigConfirmDialogComponent).toBeTruthy();
    expect(publicApi.AhigToastComponent).toBeTruthy();
    expect(publicApi.AhigChipComponent).toBeTruthy();
    expect(publicApi.AhigChipGroupComponent).toBeTruthy();
    expect(publicApi.AhigCarouselComponent).toBeTruthy();
    expect(publicApi.AhigCarouselSlideComponent).toBeTruthy();
    expect(publicApi.AhigLightboxComponent).toBeTruthy();
    expect(publicApi.AhigMediaBoxComponent).toBeTruthy();
    expect(publicApi.AhigCounterComponent).toBeTruthy();
    expect(publicApi.AhigToolbarComponent).toBeTruthy();
    expect(publicApi.AhigListComponent).toBeTruthy();
    expect(publicApi.AhigListRowComponent).toBeTruthy();
    expect(publicApi.AhigPopoverComponent).toBeTruthy();
    expect(publicApi.AhigContextMenuComponent).toBeTruthy();
    expect(publicApi.AhigContextMenuItemComponent).toBeTruthy();
    expect(publicApi.AhigActionSheetComponent).toBeTruthy();
    expect(publicApi.AhigSearchFieldComponent).toBeTruthy();
    expect(publicApi.AhigStepperComponent).toBeTruthy();
    expect(publicApi.AhigColorWellComponent).toBeTruthy();
    expect(publicApi.AhigMotionLevelComponent).toBeTruthy();
    expect(publicApi.AhigGlassLevelComponent).toBeTruthy();
    expect(publicApi.AhigAccordionComponent).toBeTruthy();
    expect(publicApi.AhigAccordionItemComponent).toBeTruthy();
    expect(publicApi.AhigKpiTileComponent).toBeTruthy();
    expect(publicApi.AhigTextareaComponent).toBeTruthy();
    expect(publicApi.AhigCheckboxComponent).toBeTruthy();
    expect(publicApi.AhigRadioComponent).toBeTruthy();
    expect(publicApi.AhigRadioGroupComponent).toBeTruthy();
    expect(publicApi.AhigSelectComponent).toBeTruthy();
    expect(publicApi.AhigOptionComponent).toBeTruthy();
    expect(publicApi.AhigAutocompleteComponent).toBeTruthy();
    expect(publicApi.AhigCalendarComponent).toBeTruthy();
    expect(publicApi.AhigDatePickerComponent).toBeTruthy();
    expect(publicApi.AhigMaskDirective).toBeTruthy();
    expect(typeof publicApi.formatPhone).toBe('function');
    expect(publicApi.AhigNavigationBarComponent).toBeTruthy();
    expect(publicApi.AhigNavBarComponent).toBeTruthy();
    expect(publicApi.AhigNavItemComponent).toBeTruthy();
    expect(publicApi.AhigNavItemIconDirective).toBeTruthy();
    expect(publicApi.AhigSidebarComponent).toBeTruthy();
    expect(publicApi.AhigShellComponent).toBeTruthy();
    expect(publicApi.AhigPageHeaderComponent).toBeTruthy();
    expect(publicApi.AhigContainerComponent).toBeTruthy();
    expect(publicApi.AhigTabsComponent).toBeTruthy();
    expect(publicApi.AhigTabComponent).toBeTruthy();
    expect(publicApi.AhigDrawerComponent).toBeTruthy();
  });

  it('should export glass directives, services and presets', () => {
    expect(publicApi.LiquidGlassDirective).toBeTruthy();
    expect(publicApi.SpotlightBorderDirective).toBeTruthy();
    expect(publicApi.ElasticGlassDirective).toBeTruthy();
    expect(publicApi.GlassFilterRegistryComponent).toBeTruthy();
    expect(publicApi.GlassPreferencesService).toBeTruthy();
    expect(publicApi.GlassSpotlightService).toBeTruthy();
    expect(publicApi.DisplacementMapService).toBeTruthy();
    expect(publicApi.GLASS_PRESETS.length).toBe(15);
    expect(publicApi.GlassPresetOverridesService).toBeTruthy();
  });

  it('should export motion, dialog and router APIs', () => {
    expect(publicApi.GsapPresetsService).toBeTruthy();
    expect(publicApi.AhigDialogService).toBeTruthy();
    expect(publicApi.AhigConfirmDialogService).toBeTruthy();
    expect(publicApi.AhigToastService).toBeTruthy();
    expect(publicApi.AhigMenuTriggerDirective).toBeTruthy();
    expect(publicApi.AhigScrollHideDirective).toBeTruthy();
    expect(publicApi.AhigRevealDirective).toBeTruthy();
    expect(publicApi.AhigTextAnimateDirective).toBeTruthy();
    expect(publicApi.AhigPopoverTriggerDirective).toBeTruthy();
    expect(publicApi.AhigViewTransitionService).toBeTruthy();
    expect(publicApi.LiquidLensOverlayComponent).toBeTruthy();
    expect(typeof publicApi.trackViewTransitionDirection).toBe('function');
  });
});
