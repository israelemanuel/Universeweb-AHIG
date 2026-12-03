import { InjectionToken, type Signal } from '@angular/core';
import type { GlassPreset } from './glass-presets';

/**
 * Escopo local de preview ao vivo (usado pelo `/studio/glass-editor`).
 *
 * Quando provido na árvore do palco de preview, `[ahigGlass]` intercepta
 * apenas o preset cujo `id` corresponde a `preset().id`, mantendo eventuais
 * superfícies irmãs ou externas (ex.: trilha de slider, card de mídia) com os
 * presets reais do sistema.
 */
export interface GlassPreviewScope {
  readonly preset: Signal<GlassPreset>;
  readonly filterUrl: string;
}

export const AHIG_GLASS_PREVIEW_SCOPE = new InjectionToken<GlassPreviewScope>(
  'AHIG_GLASS_PREVIEW_SCOPE',
);
