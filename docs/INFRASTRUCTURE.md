# AHIG — Infraestrutura técnica

> **Aviso:** este documento é referência técnica do motor (tokens, vidro, filtros, SSR).
> Ele **não** é o contrato da biblioteca. Para escopo, API pública e regras de consumo, leia
> [README.md](README.md), [LIBRARY.md](LIBRARY.md), [COMPONENT_GUIDE.md](COMPONENT_GUIDE.md) e
> [INTEGRATION.md](INTEGRATION.md).
>
> O repositório **não é mais apenas infraestrutura**: as telas são demos reais e há uma
> primeira onda de componentes (button, badge, icon, progress, toggle, slider,
> segmented-control, text-field, dialog, dialog-double). Consulte [COMPONENTS.md](COMPONENTS.md).

---

## 1. Estado da entrega

| Item | Status |
| :--- | :--- |
| Angular 22.3 · standalone · SSR · SCSS · routing | ✅ |
| `gsap@3.15`, `@angular/cdk@22`, `@angular/material@22` | ✅ |
| `@angular/animations` | ❌ **não instalado** (proibido pelo README) |
| `provideRouter(routes, withViewTransitions())` | ✅ (+ direção push/pop) |
| Tokens AHIG + ponte M3 + acessibilidade + view transitions | ✅ |
| `GlassPreferencesService`, `GsapPresetsService` | ✅ |
| 15 presets + `DisplacementMapService` + registry SVG | ✅ |
| `[ahigGlass]`, `[ahigGlassDepth]`, `[ahigSpotlight]` | ✅ |
| Rotas `/login`, `/showcase`, `/studio/glass-editor` (lazy, **telas de demo**) | ✅ |
| Componentes AHIG (onda 1 + dialogs + card/empty + Passos 4–5 + Etapa B + motion/glass degree) | ✅ ver [COMPONENTS.md](COMPONENTS.md) |
| `[ahigElastic]`, `[ahigGlassFilter]`, lente `lens` | ✅ |
| API pública consolidada (`src/app/public-api.ts`) | ✅ (fonte da futura lib) |
| `npm run build` (browser + server + prerender) | ✅ 3 rotas prerenderizadas, 0 erros |
| `npm run check:rules` (regras de biblioteca) | ✅ |
| Auditoria SSR de `window`/`document` | ✅ (apenas `DOCUMENT` injetado + guards) |
| Auditoria Fase 5: reduced motion/transparency, foco e budgets | ✅ Chromium headless + SSR; Safari/Firefox pendentes de runner |
| `@layer` CSS / Tailwind | 🟡 decisão registrada em [TAILWIND.md](TAILWIND.md#41-status-da-auditoria-fase-5); requer pacote |
| Otimização dos filtros SVG | 🟡 15 mapas gerados 1× em `afterNextRender`; sem regressão medida |

Tema Material 3 de fallback: `azure-blue` (carregado antes de `styles.scss` em
`angular.json`); a ponte `--ahig-* → --mat-sys-*` sobrescreve os valores.

---

## 2. Mapa de arquivos

```text
angular.json                     # tema M3 (styles[0]) + security.allowedHosts local
package.json                     # deps: gsap, @angular/cdk, @angular/material
docs/INFRASTRUCTURE.md           # este documento

src/index.html                   # lang pt-BR, color-scheme, theme-color, viewport-fit=cover
src/styles.scss                  # reset + utilitários Flex-First + @use da base

src/app/app.ts                   # monta registry + outlet; instancia serviços globais
src/app/app.html                 # <ahig-glass-filter-registry /> + <router-outlet />
src/app/app.scss                 # layout raiz Flex-First
src/app/app.config.ts            # provideRouter(..., withViewTransitions(...)) + hydration
src/app/app.routes.ts            # rotas lazy (login, showcase, studio) + redirect
src/app/app.config.server.ts     # (gerado) merge SSR
src/app/app.routes.server.ts     # (gerado) RenderMode.Prerender
src/app/app.spec.ts              # smoke test do shell

src/app/core/styles/
  _tokens.scss                   # TODOS os tokens --ahig-*
  _material-bridge.scss          # --ahig-* → --mat-sys-* (unidirecional)
  _glass-surfaces.scss           # material base [ahigGlass] + @supports fallback
  _spotlight.scss                # halo ::after (mask-composite/plus-lighter)
  _accessibility.scss            # reduce-transparency / reduce-motion / focus
  _view-transitions.scss         # snapshots GPU push/pop/fade
  _index.scss                    # ordem de carga (fonte única de import)

src/app/core/glass/
  glass-presets.ts               # tipos + 15 presets + helpers de CSS vars
  displacement-map.service.ts    # canvas offscreen → Data URL Base64 + cache
  glass-filter-registry.component.ts # <svg> único com 12 <filter>
  glass-preferences.service.ts   # signals SSR-safe + matchMedia + persistência
  glass-spotlight.service.ts     # pointer tracking fora do NgZone
  liquid-glass.directive.ts      # [ahigGlass]
  spotlight-border.directive.ts  # [ahigSpotlight]
  elastic-glass.directive.ts     # [ahigElastic]
  index.ts                       # barrel público do domínio glass

src/app/core/animations/
  gsap-presets.ts                # GSAP client-only, Flip, spring, stagger
  index.ts

src/app/core/router/
  view-transition-direction.ts   # direção/origem/lente + restauração de foco
  liquid-lens-overlay.component.ts # overlay da transição lens
  view-transition-direction.spec.ts
  index.ts

src/app/components/ahig/
  button/ badge/ icon/ progress/ toggle/ slider/ segmented-control/
  text-field/ dialog/
  index.ts                       # barrel público de componentes

src/app/demo/                    # DEMO — não publicar
  login/ showcase/ glass-editor/

src/app/public-api.ts            # API pública consolidada (target da futura lib)
scripts/check-library-rules.mjs  # gate de regras
scripts/generate-component.mjs   # scaffold de componente
docs/                            # contratos e guias
```

---

## 3. Guia rápido de consumo

```html
<!-- vidro simples -->
<div ahigGlass="surface-card">…</div>

<!-- preset + spotlight de borda -->
<button ahigGlass="button-pill" ahigSpotlight [ahigSpotlightRadius]="220">
  Continuar
</button>

<!-- override pontual -->
<div [ahigGlass]="presetCustom" ahigGlassRadius="24px" ahigGlassTint="#dde9ff">
  …
</div>

<!-- desligar sem remover a diretiva -->
<div [ahigGlass]="'surface-modal'" [ahigGlassDisabled]="isFlat">…</div>
```

```ts
// preferências (SSR-safe)
readonly prefs = inject(GlassPreferencesService);
prefs.setColorScheme('dark');
prefs.toggleColorScheme();
prefs.setReduceTransparency(true);   // null = seguir o sistema
prefs.setReduceMotion(true);
const dark = this.prefs.isDark();    // Signal<boolean>

// animação
readonly gsapPresets = inject(GsapPresetsService);
this.gsapPresets.stagger(items, {}, { direction: 'from', y: 12, each: 0.03 });

// maps
readonly maps = inject(DisplacementMapService);
const url = maps.resolveMap(getGlassPreset('surface-card')); // string | null
```

---

## 4. Tokens disponíveis (`--ahig-*`)

### Cor / superfícies
`--ahig-background-primary`, `--ahig-background-secondary`, `--ahig-background-tertiary`,
`--ahig-surface-elevated`, `--ahig-surface-overlay`, `--ahig-surface-sunken`,
`--ahig-surface-solid`, `--ahig-surface-elevated-solid`, `--ahig-surface-sunken-solid`,
`--ahig-surface-overlay-solid`, `--ahig-scrim`, `--ahig-border-solid`

### Texto e semântica
`--ahig-label-primary`, `--ahig-label-secondary`, `--ahig-label-tertiary`,
`--ahig-label-quaternary`, `--ahig-label-on-accent`, `--ahig-label-on-destructive`,
`--ahig-accent`, `--ahig-accent-hover`, `--ahig-accent-soft`, `--ahig-destructive`,
`--ahig-destructive-soft`, `--ahig-success`, `--ahig-warning`, `--ahig-info`,
`--ahig-link`, `--ahig-separator`, `--ahig-separator-opaque`, `--ahig-fill-primary`,
`--ahig-fill-secondary`, `--ahig-fill-tertiary`, `--ahig-fill-quaternary`,
`--ahig-focus-ring`, `--ahig-opacity-disabled`,
`--ahig-state-hover-opacity`, `--ahig-state-focus-opacity`,
`--ahig-state-pressed-opacity`, `--ahig-state-dragged-opacity`

### Liquid Glass
`--ahig-glass-tint`, `--ahig-glass-tint-color`, `--ahig-glass-tint-opacity`,
`--ahig-glass-rim`, `--ahig-glass-rim-color`, `--ahig-glass-rim-width`,
`--ahig-glass-rim-angle`, `--ahig-glass-highlight`, `--ahig-glass-edge-shadow`,
`--ahig-glass-shadow-color`, `--ahig-glass-shadow`, `--ahig-glass-blur`,
`--ahig-glass-saturate`, `--ahig-glass-refraction-scale`, `--ahig-glass-chromatic`,
`--ahig-glass-noise`, `--ahig-glass-solid-background`

### Elevação
`--ahig-shadow-color`, `--ahig-shadow-1` … `--ahig-shadow-4`

### Espaçamento (grade 4px)
`--ahig-space-0`, `-1` (4), `-2` (8), `-3` (12), `-4` (16), `-5` (20), `-6` (24),
`-8` (32), `-10` (40), `-12` (48), `-16` (64)

`--ahig-pad-compact`, `--ahig-pad-control`, `--ahig-pad-card`, `--ahig-pad-sheet`,
`--ahig-margin-section`, `--ahig-margin-screen`,
`--ahig-gap-tight`, `--ahig-gap-group`, `--ahig-gap-section`

`--ahig-touch-target` (44px), `--ahig-control-min-size` (32px fina / 44px coarse),
`--ahig-control-height-compact`, `--ahig-control-height-regular`,
`--ahig-safe-top|right|bottom|left`

### Raio
`--ahig-radius-none|xs|sm|md|lg|xl|2xl|pill|circle` +
`--ahig-radius-control|input|card|popover|sheet|modal|capsule`

### Tipografia
`--ahig-font-sans`, `--ahig-font-mono`,
`--ahig-font-size-{display,title1,title2,title3,headline,body,callout,subhead,footnote,caption1,caption2}`,
`--ahig-line-height-{…}` (mesmos papéis),
`--ahig-font-weight-{regular,medium,semibold,bold}`,
`--ahig-tracking-{tight,normal,wide}`

### Movimento
`--ahig-duration-{instant,fast,base,slow,slower}`,
`--ahig-ease-{out,in-out,ios,spring,linear}`,
`--ahig-motion-enabled` (0 sob reduce-motion)

### Camadas
`--ahig-z-{base,sticky,dropdown,overlay,modal,toast,tooltip}`

---

## 5. Assinaturas públicas

### `GlassPreferencesService` (`providedIn: 'root'`)

```ts
type AhigColorScheme = 'light' | 'dark' | 'system';
type AhigResolvedColorScheme = 'light' | 'dark';

interface GlassPreferencesConfig {
  persist?: boolean;                  // padrão true
  storageKey?: string;                // padrão 'ahig.preferences.v1'
  defaultColorScheme?: AhigColorScheme;
  defaultReduceTransparency?: boolean | null;
  defaultReduceMotion?: boolean | null;
  defaultSpotlight?: boolean;          // padrão true
}
const GLASS_PREFERENCES_CONFIG: InjectionToken<GlassPreferencesConfig>;

readonly reduceTransparency: Signal<boolean>;
readonly reduceMotion: Signal<boolean>;
readonly colorScheme: Signal<AhigResolvedColorScheme>;
readonly colorSchemePreference: Signal<AhigColorScheme>;
readonly isDark: Signal<boolean>;
readonly spotlightEnabled: Signal<boolean>;
readonly ready: Signal<boolean>;
readonly hasManualOverrides: Signal<boolean>;

setReduceTransparency(value: boolean | null): void;
setReduceMotion(value: boolean | null): void;
setColorScheme(preference: AhigColorScheme): void;
toggleColorScheme(): void;
setSpotlightEnabled(enabled: boolean): void;
toggleSpotlight(): void;
reset(): void;
syncDocument(): void;
```

Escreve `<html data-theme="light|dark" data-reduce-transparency="true|false"
data-reduce-motion="true|false" data-spotlight="true|false">` + `style.color-scheme`.
**Nota (alvo):** `prefers-reduced-transparency/reduced-motion` do SO deve ser piso
de acessibilidade; o override manual `false` não deveria desligá-lo.
**Estado atual:** divergente — o signal permite `false`, mas o CSS global de
`_accessibility.scss` ignora o override e aplica a mídia de qualquer forma.
Ver [COMPONENTS.md](COMPONENTS.md#7-dívida-conhecida).

### `GsapPresetsService` (`providedIn: 'root'`)

```ts
readonly ready: Signal<boolean>;
readonly reduceMotion: Signal<boolean>;
readonly animated: Signal<boolean>;

init(): boolean;
getEngine(): typeof gsap | null;
context(scope: Element | string | null, fn: (ctx: gsap.Context) => void): gsap.Context | null;

spring(targets, vars, options?: AhigMotionOptions): AhigAnimation;
stagger(targets, vars, options?: AhigStaggerOptions): AhigAnimation;
to(targets, vars, options?: AhigMotionOptions): AhigAnimation;
from(targets, vars, options?: AhigMotionOptions): AhigAnimation;

captureFlip(targets, vars?): Flip.FlipState | null;
flipFrom(state, vars?, options?): AhigAnimation;

clearWillChange(targets): void;
kill(targets): void;
dispose(): void;

interface AhigAnimation {
  animation: gsap.core.Tween | gsap.core.Timeline | null;
  context: gsap.Context | null;
  kill(): void;
  revert(): void;   // ← chamar no DestroyRef do componente
}

interface AhigMotionOptions {
  spring?: 'micro' | 'snappy' | 'gentle' | 'bouncy';
  duration?: number; ease?: string; delay?: number;
  scope?: Element | string | null;
  willChange?: boolean; allowReducedMotion?: boolean;
}

interface AhigStaggerOptions extends AhigMotionOptions {
  direction?: 'from' | 'to'; each?: number; amount?: number;
  from?: 'start' | 'end' | 'center' | 'edges' | 'random';
  y?: number; x?: number; scale?: number; opacity?: number;
}

const AHIG_SPRINGS; const AHIG_STAGGER; const AHIG_DURATION;
const AHIG_EASE_OUT; const AHIG_EASE_SPRING;
```

Regras: client-only, `Flip` registrado uma vez, `will-change` aplicado e
removido via `clearProps: 'willChange'`, `reduceMotion` → `to` aplica estado
final e `from` não mexe no DOM.

### `DisplacementMapService` (`providedIn: 'root'`)

```ts
const NEUTRAL_DISPLACEMENT_MAP_DATA_URL: string; // 1×1 rgba(128,128,128,255)

interface DisplacementMapParams {
  size: number; geometry: GlassGeometry; curvature: GlassCurvatureProfile;
  bevel: number; edgeSoftness: number; noise: number;
}
interface DisplacementMapOptions { size?: number; force?: boolean; }

readonly supported: boolean;
resolveMap(preset: GlassPreset, options?: DisplacementMapOptions): string | null;
generate(params: DisplacementMapParams, options?: DisplacementMapOptions): string | null;
paramsFromPreset(preset: GlassPreset, size?: number): DisplacementMapParams;
preload(presets?: readonly GlassPreset[], options?): Partial<Record<GlassPresetId, string>>;
clearCache(): void;
```

Retorna `null` no servidor. Cache em memória por assinatura geométrica.

### `GlassSpotlightService` (`providedIn: 'root'`)

```ts
interface GlassSpotlightOptions {
  radius?: number;      // padrão 180
  intensity?: number;   // 0–1, padrão 1
  color?: string | null;
}
interface GlassSpotlightHandle {
  element: HTMLElement;
  update(options: GlassSpotlightOptions): void;
  destroy(): void;
}

register(element: HTMLElement, options?: GlassSpotlightOptions): GlassSpotlightHandle;
readonly available: boolean;
```

Escreve `--ahig-px`, `--ahig-py`, `--ahig-spotlight-radius`,
`--ahig-spotlight-intensity`, `--ahig-spotlight-color` e
`data-ahig-spotlight-active|pulse`. Um único conjunto de listeners por
documento, `requestAnimationFrame` + `runOutsideAngular`.

### `[ahigSpotlight]` — `SpotlightBorderDirective`

```ts
ahigSpotlight: input<boolean | string>;              // default '' (ligado)
ahigSpotlightRadius: input<number>;                  // 180
ahigSpotlightColor: input<string | null>;            // null
ahigSpotlightIntensity: input<number>;               // 1
readonly enabled: Signal<boolean>;
```

Host recebe `.ahig-spotlight`. **`::after` é reservado para o spotlight;**
componentes devem usar `::before`.

### `[ahigGlass]` — `LiquidGlassDirective`

```ts
ahigGlass: input<GlassPresetId | GlassPreset>;       // 'surface-card'
ahigGlassRadius: input<string | null>;               // null = raio do preset
ahigGlassTint: input<string | null>;                 // null = token
ahigGlassFilter: input<string | null>;               // url(#filtro) custom (Studio)
ahigGlassDisabled: input<boolean>;                   // false
```

Aplica no host: classes `.ahig-glass` e `.ahig-glass--<preset>`, atributos
`data-glass-preset` e `data-glass-mode="full|fallback"`, e as CSS vars
`--ahig-glass-filter`, `--ahig-glass-blur`, `--ahig-glass-saturate`,
`--ahig-glass-tint-opacity`, `--ahig-glass-rim-width`, `--ahig-glass-rim-angle`,
`--ahig-glass-radius`, `--ahig-glass-refraction-scale`, `--ahig-glass-chromatic`,
`--ahig-glass-noise`, `--ahig-glass-min-size`, `--ahig-glass-displacement-scale`.

### `GlassFilterRegistryComponent`

```html
<ahig-glass-filter-registry />
```

`selector: 'ahig-glass-filter-registry'` — montar **uma única vez** (já está no
`AppComponent`). Emite `<filter id="ahig-glass-<preset>">` para os 15 presets.

### Presets (`glass-presets.ts`)

```ts
type GlassPresetId =
  | 'button-pill' | 'button-icon' | 'control-thumb'
  | 'surface-capsule' | 'surface-tab-bar' | 'surface-bar' | 'surface-sidebar'
  | 'surface-card' | 'surface-input' | 'surface-sheet' | 'surface-popover'
  | 'surface-modal';

const GLASS_PRESETS: readonly GlassPreset[];        // 12, na ordem do SVG
const GLASS_PRESETS_BY_ID: Readonly<Record<GlassPresetId, GlassPreset>>;
const GLASS_PRESET_IDS: readonly GlassPresetId[];
const DEFAULT_GLASS_PRESET: GlassPresetId;          // 'surface-card'
const GLASS_FILTER_PREFIX: string;                  // 'ahig-glass-'

function glassFilterId(id: GlassPresetId): string;
function isGlassPresetId(value: unknown): value is GlassPresetId;
function getGlassPreset(id: string | null | undefined): GlassPreset; // tolerante
function glassPresetCssVariables(preset, overrides?): Record<string, string>;
```

Cada preset: `id, label, surface, geometry, curvature, bevel, edgeSoftness,
displacementScale, noise, chromaticAberration, blur, saturate, tintOpacity,
rimWidth, rimAngle, radius, minSize, map?`.

### `[ahigElastic]` — `ElasticGlassDirective`

```ts
ahigElastic: input<number | boolean | string>;  // 0.16
ahigElasticMaxOffset: input<number>;            // 9
ahigElasticMaxStretch: input<number>;           // 0.045
```

Anima `x/y/scaleX/scaleY` do host com `quickTo`; desativado em
`pointer: coarse` e `reduceMotion`.

### Router / View Transitions

`app.config.ts` registra `withViewTransitions({ skipInitialTransition: true,
onViewTransitionCreated: trackViewTransitionDirection })`. O helper delega para
`AhigViewTransitionService`, que publica `<html data-ahig-vt-direction="push|pop|lens|fade">`,
origem (`--ahig-vt-origin-x/y`), ativa a lente (`data-ahig-vt-lens`) e restaura foco.
Direções: profundidade de rota; telas irmãs usam `lens`.

```ts
@Injectable({ providedIn: 'root' })
class AhigViewTransitionService {
  readonly activeDirection: Signal<'push' | 'pop' | 'lens' | 'fade'>;
  setOrigin(x: number | string, y: number | string): void;
  setOriginFromElement(el: Element | null | undefined): void;
  clearOrigin(): void;
}
```

### API pública consolidada

`src/app/public-api.ts` reexporta os barrels de `components/ahig`,
`core/glass`, `core/animations` e `core/router`. É a fonte única do que será
publicado quando a library for extraída; componente novo deve entrar no barrel
para aparecer automaticamente aqui.

---

## 6. Invariantes da biblioteca

1. **SSR:** nada de `window`, `document`, `matchMedia`, `localStorage`,
   `requestAnimationFrame` fora de `isPlatformBrowser`/`afterNextRender`.
   Use `DOCUMENT` injetado.
2. **Animações:** só `transform`/`opacity`; morfologia com `Flip`; nunca animar
   `width/height/top/left`, `backdrop-filter` ou blur frame a frame.
3. **Acessibilidade:** não esconder HTML do SSR com `opacity: 0` esperando
   hidratação; `reduce-motion` zera física e `reduce-transparency` remove filtros.
4. **Material:** componentes de fallback consomem `--mat-sys-*`; componentes
   `ahig-*` consomem apenas `--ahig-*`. Nunca o inverso.
5. **Filtros:** use `glassFilterId(preset)`; nunca duplique `<filter>`.
6. **Spotlight:** `.ahig-spotlight::after` é reservado; use `::before` para o
   rim light/shine do componente.
7. **Layout:** Flex-First (`flex`, `gap`, `min-width: 0`, `clamp`, `@container`);
   evitar larguras fixas; alvo de toque 44×44px em `pointer: coarse`.

## 7. Limitações/dívidas conhecidas

- O mapa é quadrado e esticado por `preserveAspectRatio="none"`; a escala é
  normalizada por `objectBoundingBox` (referência de 360 px), então a refração
  acompanha a caixa. A calibração por aspect ratio via `GlassPreset.map` é o
  caminho do Studio.
- O registry registra os 15 presets base. Presets customizados com
  `id` novo precisarão de registro dinâmico.
- O CSS global do motor ainda é **unlayered** e afeta/é afetado por Tailwind,
  Material e estilos do host. Ver [TAILWIND.md](TAILWIND.md) e
  [LIBRARY.md](LIBRARY.md#10-dívida-conhecida-bloqueia-10-não-bloqueia-novos-componentes).
- O bridge do Material (`:root`) e os atributos `data-theme`/`data-reduce-*` são
  globais; a versão de biblioteca deve escopá-los (target em [INTEGRATION.md](INTEGRATION.md)).
- Canvas em jsdom não existe: testes de unidade não geram mapas (retornam `null`).
- A biblioteca ainda não está empacotada (`ng-packagr`); ver
  [LIBRARY.md](LIBRARY.md#8-empacotamento).
