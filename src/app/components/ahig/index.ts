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
