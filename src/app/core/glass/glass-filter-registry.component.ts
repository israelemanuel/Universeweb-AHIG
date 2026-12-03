/**
 * AHIG — Registro ÚNICO de filtros SVG (Liquid Glass).
 *
 * Montado uma única vez no `App`, na raiz da aplicação, este componente emite
 * um `<svg>` oculto com um `<filter id="ahig-glass-<preset>">` por preset.
 * Isso evita IDs duplicados quando dezenas de componentes compartilham o mesmo
 * preset (README §2).
 *
 * SSR:
 *  - O SVG e os `<filter>` são renderizados no servidor (estrutura estável).
 *  - Cada `<feImage>` começa com um mapa neutro 1×1 px (`rgb(128,128,128)`);
 *    a geração procedural em `<canvas>` roda em `afterNextRender`, no cliente,
 *    e substitui o `href` via signal — sem mismatch de hidratação.
 */

import { afterNextRender, ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  DisplacementMapService,
  NEUTRAL_DISPLACEMENT_MAP_DATA_URL,
} from './displacement-map.service';
import {
  glassFilterId,
  glassObjectBoxScale,
  type GlassPreset,
  type GlassPresetId,
} from './glass-presets';
import { GlassPresetOverridesService } from './glass-preset-overrides.service';

@Component({
  selector: 'ahig-glass-filter-registry',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      class="ahig-glass-filter-registry__svg"
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
    >
      <defs>
        @for (preset of presets(); track preset.id) {
          <filter
            [attr.id]="filterId(preset)"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            primitiveUnits="objectBoundingBox"
            color-interpolation-filters="sRGB"
          >
            <feImage
              x="0"
              y="0"
              width="1"
              height="1"
              preserveAspectRatio="none"
              result="ahig-map"
              [attr.href]="mapHref(preset)"
            />
            @if (preset.chromaticAberration > 0.05) {
              <feDisplacementMap
                in="SourceGraphic"
                in2="ahig-map"
                xChannelSelector="R"
                yChannelSelector="G"
                [attr.scale]="scaleForChannel(preset, 1)"
                result="disp-r"
              />
              <feColorMatrix
                in="disp-r"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="chan-r"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="ahig-map"
                xChannelSelector="R"
                yChannelSelector="G"
                [attr.scale]="scaleForChannel(preset, 0)"
                result="disp-g"
              />
              <feColorMatrix
                in="disp-g"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="chan-g"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="ahig-map"
                xChannelSelector="R"
                yChannelSelector="G"
                [attr.scale]="scaleForChannel(preset, -1)"
                result="disp-b"
              />
              <feColorMatrix
                in="disp-b"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="chan-b"
              />
              <feBlend in="chan-r" in2="chan-g" mode="screen" result="chan-rg" />
              <feBlend in="chan-rg" in2="chan-b" mode="screen" />
            } @else {
              <feDisplacementMap
                in="SourceGraphic"
                in2="ahig-map"
                xChannelSelector="R"
                yChannelSelector="G"
                [attr.scale]="scaleForChannel(preset, 0)"
              />
            }
          </filter>
        }
      </defs>
    </svg>
  `,
  styles: `
    :host {
      position: absolute;
      inset-block-start: 0;
      inset-inline-start: 0;
      width: 0;
      height: 0;
      overflow: hidden;
      pointer-events: none;
      contain: strict;
    }

    .ahig-glass-filter-registry__svg {
      position: absolute;
      width: 0;
      height: 0;
      overflow: hidden;
    }
  `,
})
export class GlassFilterRegistryComponent {
  private readonly displacementMaps = inject(DisplacementMapService);

  private readonly presetOverrides = inject(GlassPresetOverridesService);

  /** Presets efetivos (base + calibrações do Studio). */
  readonly presets = this.presetOverrides.presets;

  /** Data URLs gerados no cliente (vazio no SSR). */
  private readonly maps = signal<Readonly<Partial<Record<GlassPresetId, string>>>>({});

  constructor() {
    afterNextRender(() => {
      const generated = this.displacementMaps.preload();
      this.maps.set({ ...generated });
    });
  }

  /** ID estável do `<filter>` para o preset. */
  filterId(preset: GlassPreset): string {
    return glassFilterId(preset.id);
  }

  /** Escala normalizada (`objectBoundingBox`) por canal para simular prisma RGB. */
  scaleForChannel(preset: GlassPreset, sign: -1 | 0 | 1): number {
    return glassObjectBoxScale(preset.displacementScale, preset.chromaticAberration, sign);
  }

  /**
   * `href` do `<feImage>`: mapa gerado no cliente ou o neutro do SSR.
   * Data URLs `image/png;base64` são explicitamente permitidas pelo sanitizador
   * de URL do Angular, portanto podem ser interpoladas como string (sem
   * `bypassSecurityTrustUrl`, que não é serializável pelo renderer SSR).
   */
  mapHref(preset: GlassPreset): string {
    return preset.map?.dataUrl ?? this.maps()[preset.id] ?? NEUTRAL_DISPLACEMENT_MAP_DATA_URL;
  }
}
