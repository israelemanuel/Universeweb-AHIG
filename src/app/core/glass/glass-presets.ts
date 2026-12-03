/**
 * AHIG Liquid Glass — presets unificados por superfície (README §2 e §7).
 *
 * Cada preset descreve a ÓPTICA de uma família de componentes:
 *  - geometria e perfil de curvatura do mapa de deslocamento;
 *  - espessura de bevel, escala de refração e micro-ruído líquido;
 *  - blur/saturação do `backdrop-filter`;
 *  - espessura e ângulo do rim light especular;
 *  - raio e alvo mínimo (44×44px no toque, conforme AHIG).
 *
 * O SVG `<filter>` correspondente é registrado UMA única vez por
 * `GlassFilterRegistryComponent` com id `ahig-glass-<preset>`.
 *
 * Para a próxima IA: NÃO duplique nomes/ids em componentes. Importe
 * `glassFilterId()` e `getGlassPreset()` daqui.
 */

/** Identificadores estáveis — usados em rotas, classes CSS, `<filter>` e APIs. */
export type GlassPresetId =
  | 'button-pill'
  | 'button-icon'
  | 'control-thumb'
  | 'surface-capsule'
  | 'surface-tab-bar'
  | 'surface-bar'
  | 'surface-sidebar'
  | 'surface-card'
  | 'surface-input'
  | 'surface-sheet'
  | 'surface-popover'
  | 'surface-modal'
  | 'overlay-control'
  | 'media-control-circle'
  | 'media-control-capsule';

/** Geometria base do mapa de deslocamento (espaço normalizado -1..1). */
export type GlassGeometry = 'squircle' | 'pill' | 'circle' | 'capsule-bar';

/** Perfil de curvatura aplicado à banda de bevel. */
export type GlassCurvatureProfile = 'convex-lens' | 'liquid-dome' | 'flat-bevel' | 'concave-edge';

/** Mapa de deslocamento exportado pelo Studio (`/studio/glass-editor`). */
export interface GlassDisplacementMap {
  /** Data URL PNG Base64: R = X, G = Y, 128 = neutro. */
  readonly dataUrl: string;
  readonly width: number;
  readonly height: number;
}

/**
 * Preset óptico completo. Todos os campos são serializáveis para que o
 * Studio possa exportar/importar JSON sem perda.
 */
export interface GlassPreset {
  readonly id: GlassPresetId;
  /** Rótulo humano (UI do Studio). */
  readonly label: string;
  /** Superfície AHIG que consome o preset (documentação). */
  readonly surface: string;

  // --- Geometria / refração -------------------------------------------------
  readonly geometry: GlassGeometry;
  readonly curvature: GlassCurvatureProfile;
  /** Profundidade do bevel como fração do meio-lado (0–1). */
  readonly bevel: number;
  /** Suavização da borda do bevel (0–1). */
  readonly edgeSoftness: number;
  /** `scale` do `<feDisplacementMap>` (quanto os pixels são deslocados). */
  readonly displacementScale: number;
  /** Micro-ruído líquido no mapa (0–1). */
  readonly noise: number;
  /** Intensidade de aberração cromática (0–1) — reservado para camadas extras. */
  readonly chromaticAberration: number;

  // --- Material ------------------------------------------------------------
  readonly blur: number;
  readonly saturate: number;
  /** Opacidade do tint do vidro (0–1). */
  readonly tintOpacity: number;
  /** Espessura do rim light em px. */
  readonly rimWidth: number;
  /** Ângulo do gradiente especular em graus. */
  readonly rimAngle: number;

  // --- Layout --------------------------------------------------------------
  /** Raio CSS padrão da superfície. */
  readonly radius: string;
  /** Alvo mínimo (px) para área de toque / legibilidade. */
  readonly minSize: number;

  /** Override opcional de mapa (exportado pelo Studio / calibração manual). */
  readonly map?: GlassDisplacementMap;
}

/** Prefixo dos IDs SVG — nunca use outro literal nos componentes. */
export const GLASS_FILTER_PREFIX = 'ahig-glass-';

/** Preset aplicado quando nenhum é informado em `[ahigGlass]`. */
export const DEFAULT_GLASS_PRESET: GlassPresetId = 'surface-card';

/** Constrói o id do `<filter>` para um preset. */
export function glassFilterId(id: GlassPresetId): string {
  return `${GLASS_FILTER_PREFIX}${id}`;
}

/**
 * Os 15 presets unificados (Seções 2 e 7 do README).
 * A ordem é a ordem de registro no SVG e de exibição no Studio.
 */
export const GLASS_PRESETS: readonly GlassPreset[] = Object.freeze([
  {
    id: 'button-pill',
    label: 'Button — Pill',
    surface: 'ahig-button (glass / tinted / prominent)',
    geometry: 'pill',
    curvature: 'convex-lens',
    bevel: 0.26,
    edgeSoftness: 0.42,
    displacementScale: 26,
    noise: 0.015,
    chromaticAberration: 0.28,
    blur: 4,
    saturate: 200,
    tintOpacity: 0.26,
    rimWidth: 1.25,
    rimAngle: 135,
    radius: '999px',
    minSize: 44,
  },
  {
    id: 'button-icon',
    label: 'Button — Icon',
    surface: 'ahig-button ([icon])',
    geometry: 'circle',
    curvature: 'liquid-dome',
    bevel: 0.46,
    edgeSoftness: 0.45,
    displacementScale: 30,
    noise: 0.02,
    chromaticAberration: 0.32,
    blur: 3,
    saturate: 200,
    tintOpacity: 0.24,
    rimWidth: 1.25,
    rimAngle: 145,
    radius: '50%',
    minSize: 44,
  },
  {
    id: 'control-thumb',
    label: 'Control — Thumb',
    surface: 'ahig-toggle / ahig-slider (thumb)',
    geometry: 'circle',
    curvature: 'liquid-dome',
    bevel: 0.78,
    edgeSoftness: 0.45,
    displacementScale: 42,
    noise: 0.015,
    chromaticAberration: 0.35,
    blur: 1,
    saturate: 210,
    tintOpacity: 0.16,
    rimWidth: 1.25,
    rimAngle: 125,
    radius: '50%',
    minSize: 28,
  },
  {
    id: 'surface-capsule',
    label: 'Surface — Capsule',
    surface: 'ahig-toolbar / ahig-dock / segmented-control / search-field / toast',
    geometry: 'capsule-bar',
    curvature: 'convex-lens',
    bevel: 0.24,
    edgeSoftness: 0.48,
    displacementScale: 28,
    noise: 0.012,
    chromaticAberration: 0.25,
    blur: 5,
    saturate: 200,
    tintOpacity: 0.26,
    rimWidth: 1.25,
    rimAngle: 135,
    radius: '999px',
    minSize: 36,
  },
  {
    id: 'surface-tab-bar',
    label: 'Surface — Tab Bar',
    surface: 'ahig-tab-bar (flutuante)',
    geometry: 'capsule-bar',
    curvature: 'convex-lens',
    bevel: 0.22,
    edgeSoftness: 0.5,
    displacementScale: 28,
    noise: 0.01,
    chromaticAberration: 0.24,
    blur: 6,
    saturate: 205,
    tintOpacity: 0.28,
    rimWidth: 1.25,
    rimAngle: 160,
    radius: '28px',
    minSize: 48,
  },
  {
    id: 'surface-bar',
    label: 'Surface — Bar',
    surface: 'ahig-navigation-bar / ahig-toolbar estrutural',
    geometry: 'capsule-bar',
    curvature: 'flat-bevel',
    bevel: 0.16,
    edgeSoftness: 0.55,
    displacementScale: 18,
    noise: 0.008,
    chromaticAberration: 0.15,
    blur: 8,
    saturate: 190,
    tintOpacity: 0.32,
    rimWidth: 1,
    rimAngle: 135,
    radius: '0px',
    minSize: 44,
  },
  {
    id: 'surface-sidebar',
    label: 'Surface — Sidebar',
    surface: 'ahig-sidebar / Split View',
    geometry: 'squircle',
    curvature: 'flat-bevel',
    bevel: 0.12,
    edgeSoftness: 0.5,
    displacementScale: 16,
    noise: 0.006,
    chromaticAberration: 0.12,
    blur: 10,
    saturate: 185,
    tintOpacity: 0.34,
    rimWidth: 1,
    rimAngle: 90,
    radius: '20px',
    minSize: 200,
  },
  {
    id: 'surface-card',
    label: 'Surface — Card',
    surface: 'ahig-list / ahig-list-row / cards',
    geometry: 'squircle',
    curvature: 'convex-lens',
    bevel: 0.2,
    edgeSoftness: 0.48,
    displacementScale: 32,
    noise: 0.01,
    chromaticAberration: 0.24,
    blur: 6,
    saturate: 195,
    tintOpacity: 0.26,
    rimWidth: 1.25,
    rimAngle: 135,
    radius: '20px',
    minSize: 80,
  },
  {
    id: 'surface-input',
    label: 'Surface — Input',
    surface: 'ahig-text-field / formulários',
    geometry: 'squircle',
    curvature: 'convex-lens',
    bevel: 0.22,
    edgeSoftness: 0.42,
    displacementScale: 22,
    noise: 0.008,
    chromaticAberration: 0.18,
    blur: 4,
    saturate: 185,
    tintOpacity: 0.28,
    rimWidth: 1.25,
    rimAngle: 135,
    radius: '12px',
    minSize: 36,
  },
  {
    id: 'surface-sheet',
    label: 'Surface — Sheet',
    surface: 'ahig-sheet / action sheet (detents)',
    geometry: 'squircle',
    curvature: 'concave-edge',
    bevel: 0.16,
    edgeSoftness: 0.5,
    displacementScale: 24,
    noise: 0.008,
    chromaticAberration: 0.16,
    blur: 8,
    saturate: 195,
    tintOpacity: 0.34,
    rimWidth: 1.25,
    rimAngle: 120,
    radius: '28px',
    minSize: 200,
  },
  {
    id: 'surface-popover',
    label: 'Surface — Popover',
    surface: 'ahig-popover / ahig-menu / context menu / pickers',
    geometry: 'squircle',
    curvature: 'convex-lens',
    bevel: 0.2,
    edgeSoftness: 0.46,
    displacementScale: 26,
    noise: 0.008,
    chromaticAberration: 0.22,
    blur: 6,
    saturate: 200,
    tintOpacity: 0.32,
    rimWidth: 1.25,
    rimAngle: 135,
    radius: '16px',
    minSize: 120,
  },
  {
    id: 'surface-modal',
    label: 'Surface — Modal',
    surface: 'ahig-dialog / alert / inspector',
    geometry: 'squircle',
    curvature: 'convex-lens',
    bevel: 0.18,
    edgeSoftness: 0.48,
    displacementScale: 34,
    noise: 0.008,
    chromaticAberration: 0.24,
    blur: 6,
    saturate: 200,
    tintOpacity: 0.28,
    rimWidth: 1.25,
    rimAngle: 135,
    radius: '28px',
    minSize: 280,
  },
  {
    id: 'overlay-control',
    label: 'Overlay — Control',
    surface: 'lightbox / carousel navigation',
    geometry: 'circle',
    curvature: 'liquid-dome',
    bevel: 0.46,
    edgeSoftness: 0.45,
    displacementScale: 48,
    noise: 0.02,
    chromaticAberration: 0.32,
    blur: 2,
    saturate: 220,
    tintOpacity: 0.16,
    rimWidth: 1.4,
    rimAngle: 145,
    radius: '50%',
    minSize: 44,
  },
  {
    id: 'media-control-circle',
    label: 'Media — Control Circle',
    surface: 'ahig-media-box circular controls',
    geometry: 'circle',
    curvature: 'liquid-dome',
    bevel: 0.78,
    edgeSoftness: 0.34,
    displacementScale: 74,
    noise: 0.008,
    chromaticAberration: 0.44,
    blur: 1.5,
    saturate: 225,
    tintOpacity: 0.12,
    rimWidth: 1.5,
    rimAngle: 145,
    radius: '50%',
    minSize: 44,
  },
  {
    id: 'media-control-capsule',
    label: 'Media — Control Capsule',
    surface: 'ahig-media-box rate / expand capsules',
    geometry: 'capsule-bar',
    curvature: 'convex-lens',
    bevel: 0.38,
    edgeSoftness: 0.4,
    displacementScale: 52,
    noise: 0.008,
    chromaticAberration: 0.34,
    blur: 2.5,
    saturate: 215,
    tintOpacity: 0.16,
    rimWidth: 1.25,
    rimAngle: 135,
    radius: '999px',
    minSize: 36,
  },
]);

/** Todos os ids na ordem de registro. */
export const GLASS_PRESET_IDS: readonly GlassPresetId[] = GLASS_PRESETS.map((preset) => preset.id);

/** Índice imutável por id (lookup O(1)). */
export const GLASS_PRESETS_BY_ID: Readonly<Record<GlassPresetId, GlassPreset>> = Object.freeze(
  GLASS_PRESETS.reduce(
    (index, preset) => {
      index[preset.id] = preset;
      return index;
    },
    {} as Record<GlassPresetId, GlassPreset>,
  ),
);

/** Verifica se um valor arbitrário é um preset conhecido. */
export function isGlassPresetId(value: unknown): value is GlassPresetId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(GLASS_PRESETS_BY_ID, value);
}

/**
 * Lookup tolerante: devolve o preset informado ou o preset padrão.
 * Não lança em runtime — componentes não devem quebrar por um preset inválido.
 */
export function getGlassPreset(id: GlassPresetId | string | null | undefined): GlassPreset {
  if (isGlassPresetId(id)) {
    return GLASS_PRESETS_BY_ID[id];
  }

  return GLASS_PRESETS_BY_ID[DEFAULT_GLASS_PRESET];
}

/** Overrides aplicados pela diretiva `[ahigGlass]` sobre o preset. */
export interface GlassPresetOverrides {
  readonly radius?: string | null;
  readonly tintColor?: string | null;
  readonly blur?: number | null;
  readonly displacementScale?: number | null;
}

/**
 * Converte um preset em CSS custom properties (sem DOM).
 *
 * SSR-safe e reutilizável: a diretiva usa este helper para escrever as vars,
 * e o Studio pode usá-lo para pré-visualizar presets.
 */
export function glassPresetCssVariables(
  preset: GlassPreset,
  overrides: GlassPresetOverrides = {},
): Readonly<Record<string, string>> {
  const variables: Record<string, string> = {
    '--ahig-glass-filter': `url("#${glassFilterId(preset.id)}")`,
    '--ahig-glass-blur': `${overrides.blur ?? preset.blur}px`,
    '--ahig-glass-saturate': `${preset.saturate}%`,
    '--ahig-glass-tint-opacity': String(preset.tintOpacity),
    '--ahig-glass-rim-width': `${preset.rimWidth}px`,
    '--ahig-glass-rim-angle': `${preset.rimAngle}deg`,
    '--ahig-glass-refraction-scale': String(preset.displacementScale),
    '--ahig-glass-chromatic': String(preset.chromaticAberration),
    '--ahig-glass-noise': String(preset.noise),
    '--ahig-glass-radius': overrides.radius ?? preset.radius,
    '--ahig-glass-min-size': `${preset.minSize}px`,
    '--ahig-glass-displacement-scale': String(
      overrides.displacementScale ?? preset.displacementScale,
    ),
  };

  if (overrides.tintColor) {
    variables['--ahig-glass-tint-color'] = overrides.tintColor;
  }

  return variables;
}

/** Referência de largura/altura (px) para converter `displacementScale` em `objectBoundingBox`. */
const OBJECT_BOX_REFERENCE_PX = 360;

/**
 * Converte `displacementScale` (escala legível 0–72) para unidade normalizada
 * de `primitiveUnits="objectBoundingBox"` (0.00–0.25), com offset opcional para
 * os canais R (`+1`) e B (`-1`) de aberração cromática.
 */
export function glassObjectBoxScale(
  displacementScale: number,
  chromaticAberration = 0,
  channelSign: -1 | 0 | 1 = 0,
): number {
  const delta =
    channelSign === 0
      ? 0
      : Math.max(1.5, displacementScale * chromaticAberration * 0.45) * channelSign;
  const effective = Math.max(0, displacementScale + delta);
  return Math.round((effective / OBJECT_BOX_REFERENCE_PX) * 10000) / 10000;
}
