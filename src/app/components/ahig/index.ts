/**
 * AHIG UI — barrel público de componentes.
 *
 * REGRA: todo componente em `components/ahig/<categoria>/ahig-*.component.ts`
 * deve ser exportado aqui. O `src/app/public-api.ts` reexporta este barrel; a
 * demo e o consumidor final importam a partir dele (nunca de caminho profundo).
 *
 * Componentes internos/auxiliares (helpers, subcomponentes de um componente)
 * não entram neste arquivo.
 */
export * from './badge/ahig-badge.component';
export * from './button/ahig-button.component';
export * from './dialog/ahig-dialog-double.component';
export * from './dialog/ahig-dialog.component';
export * from './dialog/ahig-dialog.service';
export * from './icon/ahig-icon.component';
export * from './progress/ahig-progress.component';
export * from './segmented-control/ahig-segmented-control.component';
export * from './slider/ahig-slider.component';
export * from './text-field/ahig-text-field.component';
export * from './toggle/ahig-toggle.component';
export * from './card/ahig-card.component';
export * from './feedback/ahig-empty-state.component';
export * from './disclosure/ahig-accordion-item.component';
export * from './disclosure/ahig-accordion.component';
export * from './data-display/ahig-kpi-tile.component';
export * from './textarea/ahig-textarea.component';
export * from './checkbox/ahig-checkbox.component';
export * from './radio/ahig-radio.component';
export * from './radio/ahig-radio-group.component';
export * from './select/ahig-option.component';
export * from './select/ahig-select.component';
export * from './autocomplete/ahig-autocomplete.component';
export * from './calendar/ahig-calendar.component';
export * from './calendar/ahig-date-picker.component';
export * from './input/mask.util';
export * from './input/ahig-mask.directive';
export * from './layout/ahig-container.component';
export * from './layout/ahig-page-header.component';
export * from './tabs/ahig-tab.component';
export * from './tabs/ahig-tabs.component';
export * from './drawer/ahig-drawer.component';
export * from './navigation/ahig-navigation-bar.component';
export * from './layout/ahig-sidebar.component';
export * from './layout/ahig-shell.component';
export * from './navigation/ahig-nav-item.component';
export * from './navigation/ahig-nav-bar.component';
export * from './button/ahig-split-button.component';
export * from './menu/ahig-menu.component';
export * from './menu/ahig-menu-item.component';
export * from './menu/ahig-menu-trigger.directive';
export * from './dialog/ahig-confirm-dialog.component';
export * from './dialog/ahig-confirm-dialog.service';
export * from './toast/ahig-toast.component';
export * from './toast/ahig-toast.service';
export * from './chip/ahig-chip.component';
export * from './chip/ahig-chip-group.component';
export * from './chip/chip.types';
export * from './carousel/ahig-carousel.component';
export * from './carousel/ahig-carousel-slide.component';
export * from './lightbox/ahig-lightbox.component';
export * from './media/ahig-media-box.component';
export * from './counter/ahig-counter.component';
export * from './toolbar/ahig-toolbar.component';
export * from './list/ahig-list.component';
export * from './list/ahig-list-row.component';
export * from './popover/ahig-popover.component';
export * from './popover/ahig-popover-trigger.directive';
export * from './context-menu/ahig-context-menu-item.component';
export * from './search-field/ahig-search-field.component';
export * from './stepper/ahig-stepper.component';
export * from './color-well/ahig-color-well.component';
export * from './context-menu/ahig-context-menu.component';
export * from './action-sheet/ahig-action-sheet.component';
export * from './motion-level/ahig-motion-level.component';
export * from './glass-level/ahig-glass-level.component';
