# COMPONENTS — catálogo e API pública

Catálogo da API que o sistema hospedeiro pode consumir. **Somente o que está aqui é contrato público**; helpers internos e classes CSS internas não são.

Legenda de status:

- ✅ **Estável** — usado na demo, API definida, pendências apenas de acessibilidade/empacotamento listadas na dívida.
- 🟡 **Beta** — funciona, mas API ou comportamento ainda podem mudar.
- ⛔ **Planejado** — roadmap, não implementado.

---

## 1. Componentes

| Componente | Selector | Presets | Status |
| :--- | :--- | :--- | :--- |
| Button | `ahig-button` | `button-pill` / `button-icon` | ✅ |
| Badge | `ahig-badge` | `surface-capsule` | ✅ |
| Icon | `ahig-icon` | — | ✅ |
| Progress | `ahig-progress` | `surface-capsule` | ✅ |
| Toggle | `ahig-toggle` | `control-thumb` | ✅ |
| Slider | `ahig-slider` | `surface-capsule` + `control-thumb` | ✅ |
| Segmented control | `ahig-segmented-control` | `surface-capsule` + `button-pill` | 🟡 |
| Text field | `ahig-text-field` | `surface-input` | ✅ |
| Dialog | `ahig-dialog` | `surface-modal` | 🟡 |
| Dialog double | `ahig-dialog-double` | `surface-modal` | 🟡 |

---

## 2. API por componente

### `ahig-button`

```html
<ahig-button variant="prominent" size="regular" [loading]="saving" (pressed)="save()">
  Salvar
</ahig-button>
```

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `variant` | `'glass' \| 'tinted' \| 'prominent' \| 'plain' \| 'destructive'` | `'glass'` |
| `size` | `'compact' \| 'regular'` | `'regular'` |
| `icon` | `booleanAttribute` | `false` |
| `fullWidth` | `booleanAttribute` | `false` |
| `loading` | `booleanAttribute` | `false` |
| `disabled` | `booleanAttribute` | `false` |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` |
| `ariaLabel` | `string \| null` | `null` |

| Output | Payload |
| :--- | :--- |
| `pressed` | `MouseEvent` |

> Não aplica `routerLink` no host. Use `(pressed)` + `Router.navigate` ou um `<a>` próprio.

### `ahig-badge`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `tone` | `'accent' \| 'neutral' \| 'success' \| 'warning' \| 'destructive'` | `'accent'` |

Conteúdo via `<ng-content>`.

### `ahig-icon`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `name` | `AhigIconName` (obrigatório) | — |
| `size` | `number` | `18` |

Sempre `aria-hidden`; use `ariaLabel` no controle que o contém.

### `ahig-progress`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `mode` | `'linear' \| 'circular'` | `'linear'` |
| `value` | `number` | `0` |
| `indeterminate` | `booleanAttribute` | `false` |

> **Dívida:** falta nome acessível (`aria-label`/`aria-labelledby`). Não use como única indicação de estado até correção.

### `ahig-toggle`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `label` | `string` | `''` |
| `description` | `string` | `''` |
| `ariaLabel` | `string \| null` | `null` |
| `disabled` | `booleanAttribute` | `false` |
| `checked` | `model<boolean>` | `false` |

### `ahig-slider`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `label` | `string` | `''` |
| `unit` | `string` | `''` |
| `showValue` | `booleanAttribute` | `true` |
| `min` / `max` / `step` | `number` | `0` / `100` / `1` |
| `disabled` | `booleanAttribute` | `false` |
| `value` | `model<number>` | `50` |

> **Dívida:** foco de teclado invisível (input `opacity: 0`, sem anel no trilho); valor default não é clampado ao range.

### `ahig-segmented-control`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `options` | `readonly AhigSegmentOption[]` | `[]` |
| `ariaLabel` | `string \| null` | `null` |
| `fullWidth` | `booleanAttribute` | `false` |
| `disabled` | `booleanAttribute` | `false` |
| `value` | `model<string>` | `''` |

```ts
interface AhigSegmentOption {
  value: string;
  label: string;
  disabled?: boolean;
}
```

> **Dívida:** sem roving tabindex/setas (todos os itens são tab stops); alvo de 36 px no touch; Flip do pill com timing de `queueMicrotask`.

### `ahig-text-field`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `label` | `string` | `''` |
| `placeholder` | `string` | `''` |
| `type` | `'text' \| 'email' \| 'password' \| 'search' \| 'number'` | `'text'` |
| `autocomplete` | `string` | `'off'` |
| `leadingIcon` | `AhigIconName \| null` | `null` |
| `hint` | `string` | `''` |
| `error` | `string` | `''` |
| `clearable` | `booleanAttribute` | `false` |
| `required` | `booleanAttribute` | `false` |
| `disabled` | `booleanAttribute` | `false` |
| `value` | `model<string>` | `''` |

Implementa `ControlValueAccessor` (Reactive Forms). `aria-invalid`/`aria-describedby`/`role="alert"` são derivados de `error`.

> **Dívida:** ações de 28 px; botão “limpar” remove o foco; contraste de label/placeholder abaixo de AA; textos pt-BR fixos.

### `ahig-dialog`

```html
<ahig-dialog title="Título" subtitle="Descrição" icon="sparkles" (closed)="…">
  conteúdo
  <ng-container ahigDialogActions>…</ng-container>
</ahig-dialog>
```

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `title` | `string` | `'Diálogo'` |
| `subtitle` | `string` | `''` |
| `icon` | `AhigIconName \| null` | `null` |
| `showClose` | `booleanAttribute` | `true` |
| `disableDrag` | `booleanAttribute` | `false` |

| Output | Payload |
| :--- | :--- |
| `closed` | `void` |

Abre via `AhigDialogService` (recomendado) ou uso direto (sem overlay).

### `ahig-dialog-double`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `title` | `string` | `'Diálogo'` |
| `subtitle` | `string` | `''` |
| `icon` | `AhigIconName \| null` | `null` |
| `asideTitle` | `string` | `'Detalhes'` |
| `showClose` | `booleanAttribute` | `true` |
| `disableDrag` | `booleanAttribute` | `false` |
| `asideOpen` | `model<boolean>` | `false` |

| Output | Payload |
| :--- | :--- |
| `closed` | `void` |

Projeções: `[ahigDialogActions]`, `[ahigDialogAside]`, `[ahigDialogAsideActions]`.

> **Dívida:** breakpoints medem a própria largura → `Main + Aside` lado a lado inalcançável; Aside overlay não move foco/`inert` no Main.

---

## 3. Diretivas

### `[ahigGlass]`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `ahigGlass` | `GlassPresetId \| GlassPreset` | `'surface-card'` |
| `ahigGlassRadius` | `string \| null` | `null` |
| `ahigGlassTint` | `string \| null` | `null` |
| `ahigGlassFilter` | `string \| null` (ex.: `url(#id)`) | `null` |
| `ahigGlassDisabled` | `booleanAttribute` | `false` |

Aplica `.ahig-glass`, `.ahig-glass--<preset>`, `data-glass-preset`, `data-glass-mode` e CSS vars `--ahig-glass-*`.

### `[ahigSpotlight]`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `ahigSpotlight` | `boolean \| string` | `''` (ligado) |
| `ahigSpotlightRadius` | `number` | `180` |
| `ahigSpotlightColor` | `string \| null` | `null` |
| `ahigSpotlightIntensity` | `number` | `1` |

Host recebe `.ahig-spotlight`; usa `::after`.

### `[ahigElastic]`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `ahigElastic` | `number \| boolean \| string` | `0.16` |
| `ahigElasticMaxOffset` | `number` | `9` |
| `ahigElasticMaxStretch` | `number` | `0.045` |

Anima `x/y/scaleX/scaleY` do host; desligado em `pointer: coarse`/`reduceMotion`.

---

## 4. Serviços

### `GlassPreferencesService`

```ts
reduceTransparency: Signal<boolean>
reduceMotion: Signal<boolean>
colorScheme: Signal<'light' | 'dark'>
colorSchemePreference: Signal<'light' | 'dark' | 'system'>
isDark: Signal<boolean>
spotlightEnabled: Signal<boolean>
ready: Signal<boolean>
hasManualOverrides: Signal<boolean>

setReduceTransparency(value: boolean | null): void
setReduceMotion(value: boolean | null): void
setColorScheme(value: 'light' | 'dark' | 'system'): void
toggleColorScheme(): void
setSpotlightEnabled(enabled: boolean): void
toggleSpotlight(): void
reset(): void
syncDocument(): void
```

### `AhigDialogService`

```ts
open<T, D = unknown, R = unknown>(
  component: Type<T>,
  config?: {
    trigger?: HTMLElement | ElementRef<HTMLElement> | DOMRect | AhigDialogRect | null;
    data?: D;
    disableClose?: boolean;     // default true (dívida)
    variant?: 'single' | 'double';
    maxWidth?: string;          // default '99dvw'
    maxHeight?: string;         // default '99dvh'
    ariaLabel?: string;         // declarado, ainda não usado
  },
): AhigDialogRef<R>;
```

`AhigDialogRef`: `afterClosed$`, `close(result?)`, `overlayRef`, `triggerRect`, `disableClose`, `finishClose`, `registerCloseHandler`.

### `GsapPresetsService`

```ts
ready/reduceMotion/animated: Signal<boolean>
init(): boolean
context(scope, fn): gsap.Context | null
spring(targets, vars, options?): AhigAnimation
stagger(targets, vars, options?): AhigAnimation
to/from(targets, vars, options?): AhigAnimation
captureFlip(targets, vars?): Flip.FlipState | null
flipFrom(state, vars?, options?): AhigAnimation
clearWillChange(targets): void
kill(targets): void
dispose(): void

interface AhigAnimation { animation; context; kill(); revert(); }
```

### `DisplacementMapService`

```ts
supported: boolean
resolveMap(preset, options?): string | null
generate(params, options?): string | null
paramsFromPreset(preset, size?): DisplacementMapParams
preload(presets?, options?): Partial<Record<GlassPresetId, string>>
clearCache(): void
```

### `GlassSpotlightService`

```ts
register(element, { radius?, intensity?, color? }): GlassSpotlightHandle
available: boolean
```

### `AhigViewTransitionService`

```ts
activeDirection: Signal<'push' | 'pop' | 'lens' | 'fade'>
setOrigin(x, y): void
setOriginFromElement(el): void
clearOrigin(): void
```

---

## 5. Presets de vidro

`GLASS_PRESETS` (12), `GLASS_PRESETS_BY_ID`, `GLASS_PRESET_IDS`, `DEFAULT_GLASS_PRESET`, `glassFilterId()`, `getGlassPreset()`, `isGlassPresetId()`, `glassPresetCssVariables()`.

IDs: `button-pill`, `button-icon`, `control-thumb`, `surface-capsule`, `surface-tab-bar`, `surface-bar`, `surface-sidebar`, `surface-card`, `surface-input`, `surface-sheet`, `surface-popover`, `surface-modal`.

---

## 6. Roadmap (README §9) e status

| Onda | Componentes | Status |
| :--- | :--- | :--- |
| 1 — Atômicos | button, toggle, slider, segmented, progress, badge | ✅ implementados (com dívidas) |
| 2 — Navegação/Layout | navigation-bar, tab-bar, toolbar, sidebar, list/list-row, dock | ⛔ planejado |
| 3 — Overlays | dialog, dialog-double, popover, menu, context-menu, sheet, action-sheet, alert | 🟡 dialog/dialog-double; demais ⛔ |
| 4 — Inputs/HUD | search-field, text-field, stepper, picker, color-well, toast/hud | 🟡 text-field; demais ⛔ |

Antes de iniciar uma nova onda, resolver os itens de isolamento/empacotamento de [LIBRARY.md](LIBRARY.md#10-dívida-conhecida-bloqueia-10-não-bloqueia-novos-componentes).

---

## 7. Dívida conhecida

| Área | Problema | Onde |
| :--- | :--- | :--- |
| Links | `routerLink` no host → 2 tab stops, sem href/Enter | [login-page.ts:236](../src/app/features/login/login-page.ts#L236), [showcase-page.ts:124](../src/app/features/showcase/showcase-page.ts#L124) |
| Dialog layout | breakpoints medem a própria largura; `md/lg` nunca ativos; `Main + Aside` inalcançável | [ahig-dialog-double.component.ts:157](../src/app/components/ahig/dialog/ahig-dialog-double.component.ts#L157) |
| Dialog foco | Aside overlay não move foco/`inert`; `disableClose` default `true` | [ahig-dialog-double.component.ts:441](../src/app/components/ahig/dialog/ahig-dialog-double.component.ts#L441), [ahig-dialog.service.ts:85](../src/app/components/ahig/dialog/ahig-dialog.service.ts#L85) |
| Slider | foco invisível; `left` animado; valor fora do range | [ahig-slider.component.ts:190](../src/app/components/ahig/slider/ahig-slider.component.ts#L190) |
| Segmented | sem setas/roving tabindex; alvo 36 px | [ahig-segmented-control.component.ts:38](../src/app/components/ahig/segmented-control/ahig-segmented-control.component.ts#L38) |
| Progress | sem nome acessível | [ahig-progress.component.ts:13](../src/app/components/ahig/progress/ahig-progress.component.ts#L13) |
| Contraste | label/placeholder/badges/CTAs abaixo de AA | [_tokens.scss:40](../src/app/core/styles/_tokens.scss#L40) |
| Reduced motion | manual `false` vs CSS media divergem; CSS global afeta host | [glass-preferences.service.ts:126](../src/app/core/glass/glass-preferences.service.ts#L126), [_accessibility.scss:103](../src/app/core/styles/_accessibility.scss#L103) |
| Motion timing | `queueMicrotask` antes do render em zoneless | [segmented:213](../src/app/components/ahig/segmented-control/ahig-segmented-control.component.ts#L213) |
| CSS global | unlayered vence Tailwind; `:host` bloqueia utilitários | [TAILWIND.md](TAILWIND.md) |
| Material bridge | `:root` sobrescreve tema Material do host | [_material-bridge.scss:14](../src/app/core/styles/_material-bridge.scss#L14) |
| Atributos | `data-theme` genérico no `<html>` | [glass-preferences.service.ts:242](../src/app/core/glass/glass-preferences.service.ts#L242) |
| Perf | 3× displacement em todos os presets; preload 12 mapas; editor síncrono | [registry:46](../src/app/core/glass/glass-filter-registry.component.ts#L46) |
