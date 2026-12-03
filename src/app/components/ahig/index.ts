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
