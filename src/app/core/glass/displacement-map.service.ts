/**
 * AHIG Liquid Glass — geração procedural de displacement maps.
 *
 * O `<feDisplacementMap>` do filtro SVG consome uma textura RGBA onde:
 *   - canal **R** → deslocamento horizontal (X)
 *   - canal **G** → deslocamento vertical (Y)
 *   - `rgb(128,128,128)` → área NEUTRA (texto/ícones nítidos no centro)
 *
 * Este serviço gera o mapa em um `<canvas>` offscreen (client-only) e devolve
 * um Data URL PNG Base64. Nada aqui toca `window`/`document` no servidor: o
 * SSR recebe `null` e o `GlassFilterRegistryComponent` usa um mapa neutro de
 * 1×1 px até a hidratação.
 *
 * Cache em memória por assinatura geométrica — o mapa é gerado uma única vez
 * por sessão. A exportação/calibração visual fica com o
 * `/studio/glass-editor` (próxima fase).
 */

import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import {
  GLASS_PRESETS,
  type GlassCurvatureProfile,
  type GlassGeometry,
  type GlassPreset,
  type GlassPresetId,
} from './glass-presets';

/**
 * Mapa neutro 1×1 (RGB 128,128,128) usado no HTML do servidor e como estado
 * inicial da hidratação. Não desloca nenhum pixel.
 */
export const NEUTRAL_DISPLACEMENT_MAP_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaGj4DwAFhAKAjM1mJgAAAABJRU5ErkJggg==';

/** Parâmetros geométricos de um mapa (serializáveis, sem dependência de DOM). */
export interface DisplacementMapParams {
  /** Lado da textura quadrada em px (potência de 2 recomendada). */
  readonly size: number;
  readonly geometry: GlassGeometry;
  readonly curvature: GlassCurvatureProfile;
  /** Profundidade do bevel como fração do meio-lado (0–1). */
  readonly bevel: number;
  /** Suavização da transição do bevel (0–1). */
  readonly edgeSoftness: number;
  /** Micro-ruído determinístico (0–1). */
  readonly noise: number;
}

export interface DisplacementMapOptions {
  /** Lado da textura; padrão 128 px. */
  readonly size?: number;
  /** Ignora `preset.map` e o cache, forçando regeneração. */
  readonly force?: boolean;
}

const DEFAULT_MAP_SIZE = 128;
const MIN_MAP_SIZE = 16;
const MAX_MAP_SIZE = 1024;

@Injectable({ providedIn: 'root' })
export class DisplacementMapService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  /** Cache em memória: assinatura geométrica → Data URL PNG. */
  private readonly cache = new Map<string, string>();

  /** Canvas reaproveitado entre gerações (evita pressão de GC). */
  private canvas: HTMLCanvasElement | null = null;

  private canvasAvailable: boolean | null = null;

  /** `true` apenas no browser e com contexto 2D disponível. */
  get supported(): boolean {
    if (!this.isBrowser) {
      return false;
    }

    if (this.canvasAvailable === null) {
      this.canvasAvailable = this.getCanvas(1, 1)?.getContext('2d') != null;
    }

    return this.canvasAvailable;
  }

  /**
   * Resolve o mapa de um preset:
   *   1. `preset.map` (calibrado/exportado pelo Studio) tem prioridade;
   *   2. cache em memória;
   *   3. geração procedural.
   *
   * Retorna `null` no servidor / quando canvas não está disponível.
   */
  resolveMap(preset: GlassPreset, options: DisplacementMapOptions = {}): string | null {
    if (!this.isBrowser) {
      return null;
    }

    if (preset.map && !options.force) {
      return preset.map.dataUrl;
    }

    const params = this.paramsFromPreset(preset, options.size);
    const key = this.cacheKey(params);

    if (!options.force) {
      const cached = this.cache.get(key);
      if (cached) {
        return cached;
      }
    }

    return this.generateFromParams(params, key);
  }

  /** Gera (ou lê do cache) um mapa a partir de parâmetros arbitrários. */
  generate(params: DisplacementMapParams, options: DisplacementMapOptions = {}): string | null {
    if (!this.isBrowser) {
      return null;
    }

    const normalized: DisplacementMapParams = {
      ...params,
      size: this.normalizeSize(options.size ?? params.size),
    };
    const key = this.cacheKey(normalized);

    if (!options.force) {
      const cached = this.cache.get(key);
      if (cached) {
        return cached;
      }
    }

    return this.generateFromParams(normalized, key);
  }

  /** Conveniência: converte um preset em parâmetros de mapa. */
  paramsFromPreset(preset: GlassPreset, size?: number): DisplacementMapParams {
    return {
      size: this.normalizeSize(size ?? DEFAULT_MAP_SIZE),
      geometry: preset.geometry,
      curvature: preset.curvature,
      bevel: preset.bevel,
      edgeSoftness: preset.edgeSoftness,
      noise: preset.noise,
    };
  }

  /** Pré-gera todos os presets (usado pelo registro SVG). */
  preload(
    presets: readonly GlassPreset[] = GLASS_PRESETS,
    options: DisplacementMapOptions = {},
  ): Readonly<Partial<Record<GlassPresetId, string>>> {
    const result: Partial<Record<GlassPresetId, string>> = {};

    for (const preset of presets) {
      const url = this.resolveMap(preset, options);
      if (url) {
        result[preset.id] = url;
      }
    }

    return result;
  }

  /** Limpa o cache (ex.: após aplicar um novo preset calibrado no Studio). */
  clearCache(): void {
    this.cache.clear();
  }

  // ---------------------------------------------------------------------------
  // Internals
  // ---------------------------------------------------------------------------

  private generateFromParams(params: DisplacementMapParams, key: string): string | null {
    const canvas = this.getCanvas(params.size, params.size);
    if (!canvas) {
      return null;
    }

    const context = canvas.getContext('2d');
    if (!context) {
      this.canvasAvailable = false;
      return null;
    }

    const { size } = params;
    const image = context.createImageData(size, size);
    const pixels = image.data;
    const bevelDepth = Math.max(0.02, Math.min(1, params.bevel));
    const softness = Math.max(0, Math.min(1, params.edgeSoftness));
    const noise = Math.max(0, Math.min(1, params.noise));

    for (let py = 0; py < size; py++) {
      // Espaço normalizado -1..1 (centro do pixel)
      const y = ((py + 0.5) / size) * 2 - 1;

      for (let px = 0; px < size; px++) {
        const x = ((px + 0.5) / size) * 2 - 1;
        const distance = this.signedDistance(x, y, params.geometry);

        // Fora da silhueta mantém o vetor máximo de borda (t = 1) para evitar
        // salto brusco 255→128 nas quinas arredondadas do PNG bilinear.
        const edgeDistance = distance >= 0 ? 0 : -distance;
        if (edgeDistance > bevelDepth) {
          this.writeNeutral(pixels, (py * size + px) * 4);
          continue;
        }

        // t = 0 no interior do bevel, 1 na borda exata do componente.
        const rawT = 1 - edgeDistance / bevelDepth;
        const t = this.soften(Math.max(0, Math.min(1, rawT)), softness);
        const magnitude = this.curvatureProfile(params.curvature, t);

        if (magnitude <= 0.0001) {
          this.writeNeutral(pixels, (py * size + px) * 4);
          continue;
        }

        // Normal do SDF (aponta para fora) → invertida para dentro da lente.
        const normal = this.normalAt(x, y, params.geometry);
        let vx = -normal.x * magnitude;
        let vy = -normal.y * magnitude;

        if (noise > 0) {
          vx += this.hash(x * 61.7, y * 91.3) * noise;
          vy += this.hash(x * 37.1 + 11.3, y * 53.9 + 7.9) * noise;
        }

        const offset = (py * size + px) * 4;
        pixels[offset] = this.encodeChannel(vx);
        pixels[offset + 1] = this.encodeChannel(vy);
        pixels[offset + 2] = 128; // B reservado (aberração cromática extra)
        pixels[offset + 3] = 255;
      }
    }

    context.putImageData(image, 0, 0);

    let dataUrl: string;
    try {
      dataUrl = canvas.toDataURL('image/png');
    } catch {
      return null;
    }

    this.cache.set(key, dataUrl);
    return dataUrl;
  }

  private getCanvas(width: number, height: number): HTMLCanvasElement | null {
    if (!this.isBrowser) {
      return null;
    }

    // `createElement` tipado como HTMLElement; canvas é garantido pelo nome.
    this.canvas ??= this.document.createElement('canvas') as HTMLCanvasElement;

    if (this.canvas.width !== width) {
      this.canvas.width = width;
    }
    if (this.canvas.height !== height) {
      this.canvas.height = height;
    }

    return this.canvas;
  }

  private normalizeSize(size: number): number {
    if (!Number.isFinite(size)) {
      return DEFAULT_MAP_SIZE;
    }

    return Math.max(MIN_MAP_SIZE, Math.min(MAX_MAP_SIZE, Math.round(size)));
  }

  private cacheKey(params: DisplacementMapParams): string {
    return [
      params.size,
      params.geometry,
      params.curvature,
      params.bevel.toFixed(4),
      params.edgeSoftness.toFixed(4),
      params.noise.toFixed(4),
    ].join('|');
  }

  private writeNeutral(pixels: Uint8ClampedArray, offset: number): void {
    pixels[offset] = 128;
    pixels[offset + 1] = 128;
    pixels[offset + 2] = 128;
    pixels[offset + 3] = 255;
  }

  private encodeChannel(value: number): number {
    return Math.max(0, Math.min(255, Math.round(128 + value * 127)));
  }

  /**
   * SDF em espaço normalizado (silhueta inscrita no quadrado -1..1).
   * Negativo dentro, positivo fora.
   */
  private signedDistance(x: number, y: number, geometry: GlassGeometry): number {
    switch (geometry) {
      case 'circle':
        return Math.hypot(x, y) - 1;
      case 'pill':
        return this.roundedBoxDistance(x, y, 0.72);
      case 'capsule-bar':
        return this.roundedBoxDistance(x, y, 0.52);
      case 'squircle':
        return this.squircleDistance(x, y, 4.5);
    }
  }

  private roundedBoxDistance(x: number, y: number, radius: number): number {
    const inner = 1 - radius;
    const qx = Math.abs(x) - inner;
    const qy = Math.abs(y) - inner;
    const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
    const inside = Math.min(Math.max(qx, qy), 0);
    return outside + inside - radius;
  }

  private squircleDistance(x: number, y: number, exponent: number): number {
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    const norm = Math.pow(Math.pow(ax, exponent) + Math.pow(ay, exponent), 1 / exponent);
    // Compensa a subestimação de distância nas diagonais do superelipse.
    return (norm - 1) * 0.82;
  }

  private normalAt(x: number, y: number, geometry: GlassGeometry): { x: number; y: number } {
    const epsilon = 0.0035;
    const dx = this.signedDistance(x + epsilon, y, geometry) -
      this.signedDistance(x - epsilon, y, geometry);
    const dy = this.signedDistance(x, y + epsilon, geometry) -
      this.signedDistance(x, y - epsilon, geometry);
    const length = Math.hypot(dx, dy);

    if (length < 1e-6) {
      // Fallback radial (centro de círculos/squircles)
      const radial = Math.hypot(x, y) || 1;
      return { x: x / radial, y: y / radial };
    }

    return { x: dx / length, y: dy / length };
  }

  /** Mistura linear ↔ smoothstep conforme a suavização desejada. */
  private soften(t: number, softness: number): number {
    const smooth = t * t * (3 - 2 * t);
    return t * (1 - softness) + smooth * softness;
  }

  /** Perfil de curvatura da lente (0 no interior → 1 na borda). */
  private curvatureProfile(curvature: GlassCurvatureProfile, t: number): number {
    switch (curvature) {
      case 'flat-bevel':
        // Refração concentrada na borda, centro plano para texto nítido.
        return Math.pow(t, 2.4);
      case 'convex-lens':
        // Lente convexa: crescimento suave até a borda.
        return Math.sin((t * Math.PI) / 2);
      case 'liquid-dome':
        // Domo líquido: curvatura invade mais o interior.
        return Math.pow(t, 0.7);
      case 'concave-edge':
        // Borda côncava: pico no meio do bevel e retorno à borda.
        return Math.sin(t * Math.PI) * 0.85;
    }
  }

  /** Ruído determinístico em -0.5..0.5 (sem `Math.random`, maps reproduzíveis). */
  private hash(x: number, y: number): number {
    const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return value - Math.floor(value) - 0.5;
  }
}
