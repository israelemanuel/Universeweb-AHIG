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
| Card | `ahig-card` | `surface-card` | ✅ |
| Empty state | `ahig-empty-state` | `surface-card` + `button-icon` | ✅ |
| Menu | `ahig-menu` | `surface-popover` | ✅ |
| Menu item | `ahig-menu-item` | — | ✅ |
| Split button | `ahig-split-button` | `button-pill` + `surface-popover` | ✅ |
| Confirm dialog | `ahig-confirm-dialog` | `surface-modal` | ✅ |
| Toast | `ahig-toast` | `surface-capsule` | ✅ |
| Chip | `ahig-chip` | `button-pill` | ✅ |
| Chip group | `ahig-chip-group` | — | ✅ |
| Carousel | `ahig-carousel` | `surface-card` + `overlay-control` + `surface-capsule` | ✅ |
| Carousel slide | `ahig-carousel-slide` | — | ✅ |
| Lightbox | `ahig-lightbox` | `surface-modal` + `overlay-control` + `surface-capsule` | ✅ |
| Media box | `ahig-media-box` | `media-control-circle` / `media-control-capsule` | ✅ |
| Counter | `ahig-counter` | — | ✅ |
| Scroll hide | `[ahigScrollHide]` | — | ✅ |
| Reveal | `[ahigReveal]` | — | ✅ |
| Text animate | `[ahigTextAnimate]` | — | ✅ |
| Toolbar | `ahig-toolbar` | `surface-bar` / `surface-capsule` | ✅ |
| List | `ahig-list` | `surface-card` | ✅ |
| List row | `ahig-list-row` | `surface-capsule` (selecionada) | ✅ |
| Popover | `ahig-popover` + `[ahigPopoverTriggerFor]` | `surface-popover` | ✅ |
| Context menu | `ahig-context-menu` + `ahig-context-menu-item` | `surface-popover` | ✅ |
| Action sheet | `ahig-action-sheet` | `surface-sheet` | ✅ |
| Search field | `ahig-search-field` | `surface-input` | ✅ |
| Stepper | `ahig-stepper` | `surface-card` | ✅ |
| Color well | `ahig-color-well` | — | ✅ |
| Motion level | `ahig-motion-level` | `button-pill` + `surface-popover` | ✅ |
| Glass level | `ahig-glass-level` | `button-pill` + `surface-popover` | ✅ |
| Accordion | `ahig-accordion` / `ahig-accordion-item` | `surface-card` | ✅ |
| KPI tile | `ahig-kpi-tile` | `surface-card` + `surface-capsule` | ✅ |
| Textarea | `ahig-textarea` | `surface-input` | ✅ |
| Checkbox | `ahig-checkbox` | `surface-input` | ✅ |
| Radio group / Radio | `ahig-radio-group` / `ahig-radio` | `surface-input` | ✅ |
| Select / Option | `ahig-select` / `ahig-option` | `surface-input` + `surface-popover` | ✅ |
| Autocomplete | `ahig-autocomplete` | `surface-input` + `surface-popover` | ✅ |
| Calendar / Date picker | `ahig-calendar` / `ahig-date-picker` | `surface-input` + `surface-popover` | ✅ |
| Navigation bar | `ahig-navigation-bar` | `surface-bar` / `surface-capsule` | ✅ |
| Nav bar / item (dock) | `ahig-nav-bar` / `ahig-nav-item` | `surface-capsule` + `button-pill` | ✅ |
| Sidebar / Shell | `ahig-sidebar` / `ahig-shell` | `surface-sidebar` | ✅ |
| Page header / Container | `ahig-page-header` / `ahig-container` | — | ✅ |
| Tabs / Tab | `ahig-tabs` / `ahig-tab` | `surface-capsule` + `button-pill` | ✅ |
| Drawer | `ahig-drawer` | `surface-sheet` | ✅ |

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
| `shape` | `'pill' \| 'start' \| 'end'` | `'pill'` |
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

### `ahig-menu` / `ahig-menu-item` / `[ahigMenuTriggerFor]`

```html
<button [ahigMenuTriggerFor]="menu">Ações</button>
<ahig-menu #menu ariaLabel="Ações do item">
  <ahig-menu-item (activated)="edit()">Editar</ahig-menu-item>
  <ahig-menu-item [disabled]="true">Excluir</ahig-menu-item>
</ahig-menu>
```

| API | Tipo | Default |
| :--- | :--- | :--- |
| `AhigMenu.ariaLabel` | `string` | `'Menu'` |
| `AhigMenu.closeOnSelect` | `booleanAttribute` | `true` |
| `AhigMenu.open/close/toggle` | métodos | — |
| `AhigMenuItem.disabled` | `booleanAttribute` | `false` |
| `AhigMenuItem.activated` | `output<void>` | — |
| `[ahigMenuTriggerFor]` | `AhigMenuComponent` (obrigatório) | — |

O menu usa CDK Overlay, `role="menu"`, itens `role="menuitem"`, setas/Home/End/Esc/Tab, `aria-haspopup/expanded/controls` no gatilho e restauração de foco.

### `ahig-split-button`

```html
<ahig-split-button (mainPressed)="publish()">
  <span ahigSplitMain>Publicar</span>
  <ahig-menu-item ahigSplitMenu>Agendar</ahig-menu-item>
</ahig-split-button>
```

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `variant` | `AhigButtonVariant` | `'prominent'` |
| `size` | `'compact' \| 'regular'` | `'regular'` |
| `disabled` / `loading` | `booleanAttribute` | `false` |
| `ariaLabel` | `string` | `'Ações'` |
| `menuLabel` / `menuAriaLabel` | `string` | `'Mais opções'` |

| Output | Payload |
| :--- | :--- |
| `mainPressed` | `MouseEvent` |

Projeções: `[ahigSplitMain]` e `[ahigSplitMenu]` (usa `ahig-menu` internamente).

### `ahig-confirm-dialog` / `AhigConfirmDialogService`

```ts
const confirmed = await confirm.confirm({
  title: 'Excluir item',
  message: 'Esta ação não pode ser desfeita.',
  confirmLabel: 'Excluir',
  tone: 'destructive',
});
```

`AhigConfirmDialogOptions`: `title`, `message`, `confirmLabel?`, `cancelLabel?`, `tone?: 'default' | 'destructive'`, `disableClose?`.
O componente usa o shell `ahig-dialog`; a service devolve `Promise<boolean>` (false para cancelar/Esc/backdrop).

### `ahig-toast` / `AhigToastService`

```ts
toast.success('Salvo', { action: { label: 'Desfazer', handler: undo } });
toast.error('Falhou');
```

| API | Descrição |
| :--- | :--- |
| `show(message, options?)` / `success/error/warning/info` | cria toast; duração padrão 4500 ms |
| `dismiss(id)` | inicia saída animada |
| `remove(id)` / `clear()` | remove imediatamente / limpa tudo |
| `toasts` / `dismissing` | signals readonly |

O container `ahig-toast` deve ser montado uma vez no root. Cada item tem `role="status"`, `aria-live="polite"`, ação e close; entrada/saída via GSAP.

### `ahig-chip` / `ahig-chip-group`

```html
<ahig-chip-group selectionMode="multiple" [(value)]="filters" ariaLabel="Filtros">
  <ahig-chip value="glass" label="Liquid Glass" removable />
  <ahig-chip value="ssr" label="SSR" count="3" />
</ahig-chip-group>
```

| API | Tipo | Default |
| :--- | :--- | :--- |
| `AhigChip.value/label/icon/count` | `string` / `AhigIconName` / `number \| string` | — |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` |
| `variant` | `'glass' \| 'accent' \| 'neutral' \| 'outline'` | `'glass'` |
| `removable/disabled` | `booleanAttribute` | `false` |
| `selected` | `model<boolean>` | `false` |
| `AhigChipGroup.selectionMode` | `'single' \| 'multiple' \| 'none'` | `'single'` |
| `AhigChipGroup.value` | `string \| string[] \| null` (CVA) | `null` |
| `AhigChipGroup.removed` | `output<string>` | — |

O grupo aplica roving tabindex, setas/Home/End, `radiogroup`/`group` e `checkbox`/`radio`/`button` por chip.

### `ahig-carousel` / `ahig-carousel-slide`

```html
<ahig-carousel ariaLabel="Galeria" [autoplay]="7000">
  <ahig-carousel-slide>…</ahig-carousel-slide>
  <ahig-carousel-slide>…</ahig-carousel-slide>
</ahig-carousel>
```

| API | Tipo | Default |
| :--- | :--- | :--- |
| `ariaLabel` | `string` | `'Carrossel'` |
| `autoplay` | `number` (ms) | `0` |
| `loop` / `showDots` | `booleanAttribute` | `true` |
| `goTo/next/prev/togglePause` | métodos | — |
| `AhigCarouselSlideComponent` | projeção de conteúdo | — |

Swipe pointer, setas/Home/End, `role="region"` + `aria-roledescription="carousel"`, slides `inert`/`aria-hidden` fora do foco. Pausa visível quando `autoplay > 5000` e autoplay desligado sob `reduceMotion`.

### `ahig-lightbox`

```ts
interface AhigLightboxItem {
  src: string;
  alt?: string;
  title?: string;
  description?: string;
}
```

```html
<ahig-lightbox [items]="images" [(open)]="open" />
```

CDK Overlay fullscreen, `role="dialog"` + `aria-modal`, focus trap, `Esc`, setas prev/next, contador `aria-live`, zoom em `scale3d` e retorno de foco ao gatilho. Inputs: `items`, `open` (`model`), `initialIndex`, `ariaLabel`; output `closed`.

### `ahig-media-box`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `type` | `'image' \| 'video'` | `'image'` |
| `src` / `poster` | `string` | `''` |
| `alt` / `caption` / `subtitle` / `badge` | `string` | `'Mídia'` / `''` |
| `aspectRatio` | `string` CSS | `'16 / 9'` |
| `loop` / `autoPlay` / `lazy` / `expandable` | `booleanAttribute` | `true` / `false` / `true` / `false` |
| `muted` | `model<boolean>` | `true` |
| `expandPressed` | `output<void>` | — |

Usa `aspect-ratio` nativo e filtros SVG ópticos locais de refração de lente; para vídeo expõe player estilo iOS (play/pause large central, skip ±10s, scrubber flutuante, velocidade 1×–2×, mute e tela cheia) e para imagem oferece badge e botão de ampliação.

### `ahig-counter`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `value` | `number` | `0` |
| `locale` / `decimals` | `string` / `number` | `'pt-BR'` / `0` |
| `prefix` / `suffix` | `string` | `''` |

Dígitos em rolagem vertical com `translate3d`; em `reduceMotion` a transição é removida e o valor final aparece direto.

### `ahig-glass-level`

Seletor de grau do efeito de vidro com dropdown em CDK Overlay (`ahig-popover`) e slider de três paradas.

| API | Tipo | Default |
| :--- | :--- | :--- |
| `value` | `model<AhigGlassLevel>` (`0 \| 1 \| 2`) | `1` |
| `ariaLabel` | `string` | `'Grau de vidro'` |

- `0` — Flat: sem blur/refração; superfície sólida.
- `1` — Seletivo: vidro completo em botões, overlays, tabs e thumbs; cards apenas com `background-blur` (sem SVG/refração).
- `2` — Completo: vidro com refração em tudo, inclusive cards.

O nível é aplicado via `data-glass-level` no `<html>`, persistido em `ahig.preferences.v1` e consumido pelo CSS global. O preview do Studio força refração completa no nível Seletivo para permitir a calibração.

### `ahig-motion-level`

Seletor de grau de movimento com dropdown em CDK Overlay (`ahig-popover`) e slider de três paradas.

| API | Tipo | Default |
| :--- | :--- | :--- |
| `value` | `model<AhigMotionLevel>` (`0 \| 1 \| 2`) | `2` |
| `ariaLabel` | `string` | `'Grau de movimento'` |

- `0` — nenhum movimento/física; transições CSS reduzidas a 1 ms.
- `1` — mínimo: controles, overlays, player, textos, abas e drawers; `ahigElasticScope="card"` fica estático.
- `2` — máximo: tudo, inclusive cards.

O seletor mostra os três presets e um slider com os mesmos valores. Ele é usado no header do showcase e no Studio.

### `[ahigScrollHide]`

```html
<header [ahigScrollHide]="true" ahigScrollHideSide="top">…</header>
```

Inputs: `ahigScrollHide` (`booleanAttribute`), `ahigScrollHideSide` (`'top' \| 'bottom'`), `ahigScrollHideThreshold` (`number`, 50), `ahigScrollHideContainer` (`HTMLElement \| string \| null`). Listener `scroll` passivo fora da `NgZone`; move só com `translate3d` e aplica `inert`/`aria-hidden` quando oculto.

### `[ahigReveal]` / `[ahigTextAnimate]`

```html
<section ahigReveal="fade-up" [ahigRevealDelay]="0.1">…</section>
<p ahigTextAnimate="fade">Texto</p>
```

`ahigReveal` aceita `fade-up | fade-left | fade-right | scale-in | none`, `ahigRevealDelay`, `ahigRevealDuration`, `ahigRevealOnce`, `ahigRevealThreshold`. `ahigTextAnimate` aceita `fade-up | fade | none` e `ahigTextAnimateDelay`.
Usam `IntersectionObserver` apenas em `afterNextRender`; o HTML SSR permanece visível (nunca `opacity: 0` inicial) e o estado oculto é aplicado só no browser para elementos fora da viewport.

### `ahig-toolbar`

| API | Tipo | Default |
| :--- | :--- | :--- |
| `ariaLabel` | `string \| null` | `null` |
| `variant` | `'glass' \| 'tinted' \| 'plain'` | `'glass'` |
| `size` | `'compact' \| 'regular'` | `'regular'` |
| `wrap` | `booleanAttribute` | `true` |

Slots `[ahigToolbarStart]`, conteúdo, `[ahigToolbarEnd]`; `role="toolbar"` e Tab natural. `compact` usa `surface-capsule`, `regular` usa `surface-bar`.

### `ahig-list` / `ahig-list-row`

`ahig-list`: `ariaLabel`, `divided`, `dense`; `role="list"` e vidro `surface-card`.
`ahig-list-row`: `selected` (`model<boolean>`), `disabled`, `interactive` (`booleanAttribute`), `ariaLabel`; output `pressed`; slots `[ahigListLeading]`, conteúdo, `[ahigListTrailing]`. Host `role="listitem"`; superfície focável (`role="button"`, `tabindex="0"`, `aria-pressed`) somente quando interativa e não desabilitada. Enter/Espaço alternam a seleção.

### `ahig-popover` / `[ahigPopoverTriggerFor]`

```html
<button [ahigPopoverTriggerFor]="pop">Filtros</button>
<ahig-popover #pop ariaLabel="Filtros">…</ahig-popover>
```

CDK Overlay ancorado em `surface-popover`, `role="dialog"`, foco inicial, setas/Home/End, Tab circulando, `Esc`, backdrop/light dismiss e retorno de foco. Inputs `ariaLabel`, `closeOnOutsideClick`; métodos `open/toggle/close`; `isOpen` signal.

### `ahig-context-menu` / `ahig-context-menu-item`

```html
<div (contextmenu)="menu.open($event.clientX, $event.clientY)">…</div>
<ahig-context-menu #menu ariaLabel="Ações">
  <ahig-context-menu-item (activated)="edit()">Editar</ahig-context-menu-item>
  <ahig-context-menu-item destructive>Remover</ahig-context-menu-item>
</ahig-context-menu>
```

Overlay por coordenadas, `role="menu"`/`menuitem`, setas/Home/End, `Esc`/Tab, fecha ao selecionar, foco retorna ao elemento anterior. Item: `disabled`, `destructive`, `activated`.

### `ahig-action-sheet`

```html
<ahig-action-sheet [(open)]="open" title="Compartilhar" description="Escolha um destino">
  <ahig-button ahigActionSheetActions (pressed)="copy()">Copiar link</ahig-button>
</ahig-action-sheet>
```

`open` model; `title`, `description`, `ariaLabel`, `dismissible`; output `closed`. Overlay inferior (`surface-sheet`), `role="dialog"`, `aria-modal`, focus trap, `Esc`/backdrop, retorno de foco e movimento em `translate3d`.

### `ahig-search-field`

`value` model + CVA; inputs `placeholder`, `ariaLabel`, `clearLabel`, `disabled`; output `cleared`. Botão limpar visível, `Esc` limpa, foco permanece no input; preset `surface-input` e 44px em coarse.

### `ahig-stepper`

`steps: readonly AhigStep[]` (`label`, `description?`, `disabled?`), `active` model, `orientation: 'horizontal' | 'vertical'`, `ariaLabel`; output `stepChange`. `<ol>` navegável com `aria-current="step"`, roving tabindex, setas/Home/End e salto de etapas desabilitadas.

### `ahig-color-well`

`colors: readonly AhigColorWellColor[]` (`value`, `label`), `value` model, `columns`, `ariaLabel`. `role="radiogroup"` + swatches `role="radio"` com setas/Home/End, roving tabindex e anel de seleção por tokens. A cor é dado de entrada (inline), não um literal de CSS.

### `ahig-card`

```html
<ahig-card variant="glass" padding="regular" interactive>
  <div ahigCardHeader>Cabeçalho</div>
  Conteúdo principal
  <div ahigCardFooter>Rodapé</div>
</ahig-card>
```

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `variant` | `'glass' \| 'tinted' \| 'elevated' \| 'outlined' \| 'plain'` | `'glass'` |
| `padding` | `'none' \| 'compact' \| 'regular' \| 'spacious'` | `'regular'` |
| `fullHeight` | `booleanAttribute` | `false` |
| `fullWidth` | `booleanAttribute` | `false` |
| `interactive` | `booleanAttribute` | `false` |
| `spotlight` | `booleanAttribute` | `true` |

| `ariaLabel` | `string \| null` | `null` |

Projeções: `[ahigCardHeader]`, conteúdo padrão, `[ahigCardFooter]`.

### `ahig-empty-state`

```html
<ahig-empty-state title="Lista vazia" description="Adicione itens." icon="inbox">
  <ahig-button variant="tinted">Criar item</ahig-button>
</ahig-empty-state>
```

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `title` | `string` (obrigatório) | — |
| `description` | `string` | `''` |
| `icon` | `AhigIconName` | `'clipboard-list'` |
| `compact` | `booleanAttribute` | `false` |
| `ariaLabel` | `string \| null` | `null` |

### `ahig-accordion` & `ahig-accordion-item`

```html
<ahig-accordion [multi]="false" ariaLabel="Dúvidas">
  <ahig-accordion-item title="Pergunta" [expanded]="true">
    Resposta
  </ahig-accordion-item>
</ahig-accordion>
```

| Componente | Input / Model / Output | Tipo | Default |
| :--- | :--- | :--- | :--- |
| `ahig-accordion` | `multi` / `ariaLabel` | `booleanAttribute` / `string \| null` | `false` / `null` |
| `ahig-accordion-item` | `title` / `disabled` | `string` / `booleanAttribute` | `''` / `false` |
| `ahig-accordion-item` | `expanded` (`model`) / `toggled` (`output`) | `boolean` | `false` |

Projeção opcional: `[ahigAccordionHeader]` no item.

### `ahig-kpi-tile`

```html
<ahig-kpi-tile
  layout="feature"
  category="Vendas"
  label="Receita"
  [value]="128"
  showProgress
  [progress]="82"
/>
```

| Input / Output | Tipo | Default |
| :--- | :--- | :--- |
| `category` / `label` / `value` | `string` / `string` / `string \| number` | obrigatório |
| `layout` / `tone` | `'standard' \| 'wide' \| 'feature'` / `AhigKpiTone` | `'standard'` / `'accent'` |
| `valueSuffix` / `hint` | `string` | `''` |
| `icon` / `categoryIcon` | `AhigIconName` | `'sparkles'` / `'layers'` |
| `showProgress` / `progress` | `booleanAttribute` / `number` | `false` / `0` |
| `progressLabel` / `progressCaption` | `string` | `''` |
| `breakdown` | `readonly AhigKpiBreakdownItem[]` | `[]` |
| `liveBadge` / `liveBadgeTone` | `string` / `AhigBadgeTone` | `''` / `'success'` |
| `actionLabel` / `actionPressed` (`output`) | `string` / `void` | `''` |

### `ahig-textarea`

```html
<ahig-textarea
  label="Observações"
  [rows]="4"
  [maxLength]="200"
  showCharacterCount
  autoResize
  [(value)]="notes"
/>
```

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `label` / `ariaLabel` / `placeholder` | `string` / `string \| null` / `string` | `''` / `null` / `''` |
| `rows` / `resize` | `number` / `'none' \| 'vertical' \| 'horizontal' \| 'both'` | `4` / `'vertical'` |
| `maxLength` / `showCharacterCount` / `autoResize` | `number \| null` / `booleanAttribute` | `null` / `false` / `false` |
| `hint` / `error` / `required` / `disabled` | `string` / `string` / `booleanAttribute` | `''` / `''` / `false` |
| `value` (`model`) | `string` | `''` |

Suporta `ControlValueAccessor` (`formControl` / `ngModel`).

### `ahig-checkbox`

```html
<ahig-checkbox
  label="Receber notificações"
  description="Resumo semanal"
  [(checked)]="accepted"
/>
```

| Input / Output | Tipo | Default |
| :--- | :--- | :--- |
| `label` / `description` / `ariaLabel` | `string` / `string` / `string \| null` | `''` / `''` / `null` |
| `required` / `disabled` | `booleanAttribute` | `false` |
| `checked` (`model`) / `indeterminate` (`model`) | `boolean` | `false` |
| `changed` (`output`) | `boolean` | — |

Suporta `ControlValueAccessor`.

### `ahig-radio-group` e `ahig-radio`

```html
<ahig-radio-group label="Plano" orientation="horizontal" [(value)]="plan">
  <ahig-radio value="basic" label="Básico" />
  <ahig-radio value="pro" label="Pro" description="Acesso completo" />
</ahig-radio-group>
```

| Componente | Input / Output | Tipo | Default |
| :--- | :--- | :--- | :--- |
| `ahig-radio-group` | `label` / `ariaLabel` / `error` | `string` / `string \| null` / `string` | `''` / `null` / `''` |
| `ahig-radio-group` | `orientation` / `disabled` | `'vertical' \| 'horizontal'` / `booleanAttribute` | `'vertical'` / `false` |
| `ahig-radio-group` | `value` (`model`, emite `valueChange`) | `unknown` | `null` |
| `ahig-radio` | `value` (obrigatório) | `unknown` | — |
| `ahig-radio` | `label` / `description` / `disabled` | `string` / `string` / `booleanAttribute` | `''` / `''` / `false` |

`ahig-radio-group` implementa `ControlValueAccessor` e roving `tabindex` com setas, `Home` e `End`.

### `ahig-select` e `ahig-option`

```html
<ahig-select label="Ambiente" searchable [(value)]="env">
  <ahig-option value="dev" label="Desenvolvimento" icon="sliders" />
  <ahig-option value="prd" label="Produção" badge="Live" />
</ahig-select>
```

| Componente | Input / Model | Tipo | Default |
| :--- | :--- | :--- | :--- |
| `ahig-select` | `label` / `ariaLabel` / `placeholder` | `string` / `string \| null` / `string` | `''` / `null` / `'Selecione...'` |
| `ahig-select` | `searchable` / `searchPlaceholder` / `emptyMessage` | `booleanAttribute` / `string` / `string` | `false` / `'Filtrar opções...'` |
| `ahig-select` | `selectedText` / `displayWith` | `string` / `((v: unknown) => string) \| null` | `''` / `null` |
| `ahig-select` | `hint` / `error` / `required` / `disabled` | `string` / `booleanAttribute` | `''` / `false` |
| `ahig-select` | `value` (`model`) | `unknown` | `null` |
| `ahig-option` | `value` (obrigatório) / `label` / `icon` / `badge` | `unknown` / `string` / `AhigIconName \| null` / `string` | — / `''` / `null` / `''` |
| `ahig-option` | `hideCheck` / `disabled` | `booleanAttribute` | `false` |

### `ahig-autocomplete`

```html
<ahig-autocomplete
  label="Cidade"
  allowCreate
  [options]="cities"
  [(value)]="selectedCity"
  (queryChange)="onSearch($event)"
/>
```

| Input / Output | Tipo | Default |
| :--- | :--- | :--- |
| `options` | `readonly AhigAutocompleteOption[]` | `[]` |
| `displayWith` / `filterFn` | funções opcionais de formatação e filtro | `null` |
| `allowCreate` / `allowCustom` / `createLabel` | `booleanAttribute` / `string` | `false` / `'Cadastrar novo'` |
| `prefixIcon` / `clearable` / `loading` | `AhigIconName \| null` / `booleanAttribute` | `'search'` / `true` / `false` |
| `panelHeaderTitle` / `emptyMessage` | `string` | `''` / `'Nenhuma opção encontrada'` |
| `value` (`model`) / `query` (`model`) | `unknown` / `string` | `null` / `''` |
| `optionSelected` / `created` (`output`) | `AhigAutocompleteOption` / `string` | — |

Ambos suportam `ControlValueAccessor` (`formControl` / `ngModel`).

### `ahig-calendar`

```html
<ahig-calendar
  viewMode="month"
  locale="pt-BR"
  [(selectedDay)]="selectedDay"
  [events]="events"
/>
```

| Input / Model / Output | Tipo | Default |
| :--- | :--- | :--- |
| `viewMode` / `locale` / `weekStartsOn` | `'month' \| 'week' \| 'day'` / `string` / `0 \| 1` | `'month'` / `'pt-BR'` / `0` |
| `minDate` / `maxDate` / `holidays` | `string \| null` / `readonly string[]` | `null` / `[]` |
| `events` / `showHeader` / `compact` | `readonly AhigCalendarEvent[]` / `booleanAttribute` | `[]` / `true` / `false` |
| `selectedDay` (`model`) / `anchorDate` (`model`) | `string \| null` / `string` | `null` / hoje (`YYYY-MM-DD`) |
| `eventSelected` (`output`) | `AhigCalendarEvent` | — |

Usa `Intl.DateTimeFormat` e grade navegável por setas, `Home`, `End`, `PageUp` e `PageDown`.

### `ahig-date-picker`

```html
<ahig-date-picker
  label="Data e hora"
  enableTime
  [(value)]="deadline"
/>
```

| Input / Model | Tipo | Default |
| :--- | :--- | :--- |
| `label` / `ariaLabel` / `placeholder` | `string` / `string \| null` / `string` | `''` / `null` / `'Selecione a data...'` |
| `locale` / `minDate` / `maxDate` | `string` / `string \| null` | `'pt-BR'` / `null` |
| `enableTime` / `clearable` / `required` / `disabled` | `booleanAttribute` | `false` / `true` / `false` |
| `hint` / `error` | `string` | `''` |
| `value` (`model`, formato `YYYY-MM-DD` ou `YYYY-MM-DDTHH:mm`) | `string \| null` | `null` |

Implementa `ControlValueAccessor` e compõe `ahig-calendar` em `@angular/cdk/overlay`.

### `ahig-navigation-bar`

```html
<ahig-navigation-bar variant="floating" brandTitle="AHIG" [items]="navItems" [(activeValue)]="route" />
```

| Input / Model / Output | Tipo | Default |
| :--- | :--- | :--- |
| `variant` / `sticky` / `bordered` / `maxWidth` | `'bar' \| 'floating' \| 'transparent'` / `booleanAttribute` / `AhigNavBarMaxWidth` | `'bar'` / `true` / `true` / `'default'` |
| `brandTitle` / `brandSubtitle` / `brandInitial` / `logoSrc` | `string` | `''` |
| `items` / `activeValue` (`model`) / `itemSelected` (`output`) | `readonly AhigNavItem[]` / `string` / `AhigNavItem` | `[]` / `''` |

Slots: `[ahigNavBrand]`, `[ahigNavLinks]` e `[ahigNavActions]`. Define origem da transição `lens` automaticamente nos cliques.

### `ahig-sidebar` e `ahig-shell`

```html
<ahig-shell brandName="AHIG" [items]="navItems" [(activeValue)]="route">
  <router-outlet />
</ahig-shell>
```

| Componente | Input / Model / Output | Tipo | Default |
| :--- | :--- | :--- | :--- |
| `ahig-sidebar` | `mode` / `collapsed` (`model`) / `activeValue` (`model`) | `'detached' \| 'flush'` / `boolean` / `string` | `'detached'` / `false` / `''` |
| `ahig-sidebar` | `items` / `showCollapseToggle` / `itemSelected` (`output`) | `readonly AhigNavItem[]` / `booleanAttribute` | `[]` / `true` |
| `ahig-shell` | `sidebarMode` / `collapsed` (`model`) / `mobileDrawerOpen` (`model`) | `'detached' \| 'flush' \| 'hidden'` / `boolean` | `'detached'` / `false` |

Cada item da `ahig-sidebar` invoca `AhigViewTransitionService.setOriginFromElement()` antes de emitir `itemSelected`.

### `ahig-page-header` e `ahig-container`

| Componente | Input | Tipo | Default |
| :--- | :--- | :--- | :--- |
| `ahig-page-header` | `title` (obrigatório) / `eyebrow` / `subtitle` / `bordered` | `string` / `booleanAttribute` | — / `''` / `true` |
| `ahig-container` | `maxWidth` / `fullWidth` / `padding` | `'default' \| 'wide' \| 'narrow' \| 'compact' \| 'reading' \| 'form-wide' \| 'form' \| 'card' \| 'full'` / `booleanAttribute` / `'none' \| 'sm' \| 'md' \| 'lg'` | `'default'` / `false` / `'md'` |

### `ahig-tabs` e `ahig-tab`

```html
<ahig-tabs [(activeTab)]="tab">
  <ahig-tab value="overview" icon="sparkles">Visão</ahig-tab>
  <ahig-tab value="logs" badge="3">Logs</ahig-tab>
</ahig-tabs>
```

| Componente | Input / Model / Output | Tipo | Default |
| :--- | :--- | :--- | :--- |
| `ahig-tabs` | `variant` / `activeTab` (`model`) / `ariaLabel` | `'capsule' \| 'underline'` / `string` | `'capsule'` / `''` |
| `ahig-tab` | `value` / `icon` / `badge` / `panelId` / `disabled` / `selected` (`output`) | `string` / `AhigIconName \| null` / `string \| number` / `booleanAttribute` | `''` / `null` / `false` |

Indicador ativo animado com `GsapPresetsService.flipFrom` e roving `tabindex` com setas, `Home` e `End`.

### `ahig-drawer`

```html
<ahig-drawer title="Filtros" position="right" size="md" [(open)]="drawerOpen">
  Conteúdo
  <div ahigDrawerFooter><ahig-button (pressed)="drawerOpen = false">Fechar</ahig-button></div>
</ahig-drawer>
```

| Input / Model / Output | Tipo | Default |
| :--- | :--- | :--- |
| `open` (`model`) / `position` / `size` | `boolean` / `'left' \| 'right' \| 'bottom'` / `'sm' \| 'md' \| 'lg' \| 'full'` | `false` / `'right'` / `'md'` |
| `contained` / `hasBackdrop` / `closeOnBackdrop` / `showClose` | `booleanAttribute` | `false` / `true` / `true` / `true` |
| `title` / `ariaLabel` / `closed` (`output`) | `string` / `void` | `''` / `'Painel lateral'` |

### `ahig-nav-bar` e `ahig-nav-item`

```html
<ahig-nav-bar
  orientation="horizontal"
  minimizeBehavior="onScrollDown"
  searchable
  fullWidth
  [(activeValue)]="route"
  [(searchQuery)]="query"
>
  <ahig-nav-item value="home" icon="apple" label="Início" />
  <ahig-nav-item value="agenda" icon="calendar" label="Agenda" [badge]="2" />
</ahig-nav-bar>
```

| Componente | Input / Model / Output | Tipo | Default |
| :--- | :--- | :--- | :--- |
| `ahig-nav-bar` | `orientation` / `size` / `fullWidth` / `ariaLabel` | `'horizontal' \| 'vertical'` / `'xs' \| 'sm' \| 'md'` / `booleanAttribute` / `string` | `'horizontal'` / `'md'` / `false` / `'Navegação'` |
| `ahig-nav-bar` | `minimizeBehavior` / `minimized` (`model`) / `scrollTarget` | `'never' \| 'onScrollDown'` / `boolean` / `HTMLElement \| null` | `'never'` / `false` / `null` |
| `ahig-nav-bar` | `searchable` / `searchOpen` (`model`) / `searchQuery` (`model`) / `searchPlaceholder` | `booleanAttribute` / `boolean` / `string` / `string` | `false` / `false` / `''` / `'Buscar...'` |
| `ahig-nav-bar` | `activeValue` (`model`) / `searchSubmitted` (`output`) | `string` / `string` | `''` |
| `ahig-nav-item` | `value` / `label` / `icon` / `badge` | `string` / `AhigIconName \| null` / `string \| number \| null` | `''` / `null` |
| `ahig-nav-item` | `display` / `active` / `disabled` / `pressed` (`output`) | `'both' \| 'icon-only' \| 'label-only'` / `boolean \| null` / `booleanAttribute` | `'both'` / `null` / `false` |

Suporta minimização iOS 27 por scroll (`minimizeBehavior`), pílula de busca destacada (`searchable`), arrasto fluido entre abas, projeção `[ahigNavItemIcon]`, pílula ativa via `GsapPresetsService.flipFrom`, setas/Home/End e origem `lens` automática.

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
| `ahigGlassDepth` | `'auto' \| 'root' \| 'nested'` | `'auto'` |

Aplica `.ahig-glass`, `.ahig-glass--<preset>`, `data-glass-preset`, `data-glass-mode`, `data-glass-depth` e CSS vars `--ahig-glass-*`.

**Profundidade:** `auto` marca `data-glass-depth="root|nested"` a partir dos ancestrais vítreos; `root`/`nested` permitem override estrutural. O filtro efetivo é decidido pelo **grau de vidro** (`data-glass-level`): em `1`, cards usam somente blur; em `2`, a refração volta a todas as superfícies. Em `0`, tudo fica flat. Quando o preset é passado por **ID**, a diretiva resolve o preset efetivo com overrides aplicados pelo Studio; objetos `GlassPreset` customizados continuam locais.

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

Anima `x/y/scaleX/scaleY` do host; desligado em `pointer: coarse`, no grau `0` e em escopos bloqueados no grau `1`.

| Input extra | Tipo | Default |
| :--- | :--- | :--- |
| `ahigElasticScope` | `'control' \| 'overlay' \| 'player' \| 'text' \| 'tab' \| 'drawer' \| 'card' \| 'other'` | `'control'` |

Em `1` (mínimo), `card` e `other` não recebem elastic; use `ahigElasticScope="card"` em containers de card.

### `[ahigMask]`

| Input | Tipo | Default |
| :--- | :--- | :--- |
| `ahigMask` | `'phone' \| 'tel' \| 'cpf_cnpj' \| 'cpf' \| 'cnpj' \| 'document' \| 'cep' \| ''` | `'phone'` |
| `maskEnabled` | `booleanAttribute` | `true` |

Aplica formatação em `input[ahigMask]` sincronizada com `NgControl` e exporta `formatPhone`, `formatCpfCnpj`, `formatCep` e `cleanDigits`.

---

## 4. Serviços

### `GlassPreferencesService`

```ts
reduceTransparency: Signal<boolean>
reduceMotion: Signal<boolean>
motionLevel: Signal<AhigMotionLevel>   // 0 | 1 | 2
glassLevel: Signal<AhigGlassLevel>     // 0 flat | 1 seletivo | 2 completo
colorScheme: Signal<'light' | 'dark'>
colorSchemePreference: Signal<'light' | 'dark' | 'system'>
isDark: Signal<boolean>
spotlightEnabled: Signal<boolean>
ready: Signal<boolean>
hasManualOverrides: Signal<boolean>

setReduceTransparency(value: boolean | null): void
setReduceMotion(value: boolean | null): void
setMotionLevel(value: 0 | 1 | 2): void
motionAllowed(scope: AhigMotionScope): boolean
setGlassLevel(value: 0 | 1 | 2): void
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

### `AhigConfirmDialogService`

```ts
confirm(options: AhigConfirmDialogOptions): Promise<boolean>
```

### `AhigToastService`

```ts
show(message: string, options?: AhigToastOptions): string
success/error/warning/info(message, options?): string
dismiss(id: string): void
remove(id: string): void
clear(): void
readonly toasts: Signal<readonly AhigToast[]>
readonly dismissing: Signal<ReadonlySet<string>>
```

`AhigToastOptions`: `tone`, `duration`, `action?: { label, handler }`.

### `GlassPresetOverridesService`

```ts
presets: Signal<readonly GlassPreset[]>       // base + overrides
overrides: Signal<Partial<Record<GlassPresetId, GlassPreset>>>
persistenceError: Signal<string | null>

effectivePreset(id): GlassPreset
overrideFor(id): GlassPreset | null
hasOverride(id): boolean
apply(preset, map?): void
clear(id): void
clearAll(): void
```

Fonte única do preset efetivo para `[ahigGlass]` e para o registry SVG. `apply()` persiste em `localStorage` (`ahig.glass-preset-overrides.v1`) e atualiza todos os componentes que usam o mesmo `GlassPresetId`; a restauração ocorre no cliente após o primeiro render, sem quebrar o SSR. O mapa PNG Base64 do Studio é salvo junto do preset. O Studio oferece “Aplicar ao sistema” e “Remover do sistema”.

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

`GLASS_PRESETS` (15), `GLASS_PRESETS_BY_ID`, `GLASS_PRESET_IDS`, `DEFAULT_GLASS_PRESET`, `glassFilterId()`, `getGlassPreset()`, `isGlassPresetId()`, `glassPresetCssVariables()`.

IDs: `button-pill`, `button-icon`, `control-thumb`, `surface-capsule`, `surface-tab-bar`, `surface-bar`, `surface-sidebar`, `surface-card`, `surface-input`, `surface-sheet`, `surface-popover`, `surface-modal`, `overlay-control`, `media-control-circle`, `media-control-capsule`.

---

## 6. Roadmap (README §9) e status

| Onda | Componentes | Status |
| :--- | :--- | :--- |
| 1 — Atômicos | button, toggle, slider, segmented, progress, badge | ✅ implementados (com dívidas) |
| 2 — Navegação/Layout | navigation-bar, tab-bar, toolbar, sidebar, list/list-row, dock | 🟡 navigation-bar/sidebar/shell/dock/toolbar/list; tab-bar ⛔ |
| 3 — Overlays | dialog, dialog-double, popover, menu, context-menu, sheet, action-sheet, alert | 🟡 dialog/double/menu/drawer/popover/context-menu/action-sheet; alert ⛔ |
| 4 — Inputs/HUD | search-field, text-field, stepper, picker, color-well, toast/hud | 🟡 text-field/toast/search-field/stepper/color-well; picker ⛔ |
| Passo 4 (overlays/feedback) | menu/menu-item, split-button, confirm-dialog, toast, chip/chip-group | ✅ implementados |
| Passo 5 (mídia/micro-interações) | carousel/slide, lightbox, media-box, counter, ScrollHide/Reveal/TextAnimate | ✅ implementados |
| Etapa B (roadmap) | toolbar, list/row, popover, context-menu, action-sheet, search-field, stepper, color-well | ✅ implementados |
| Extras (fora do roadmap original) | card, empty-state | ✅ implementados |

Antes de iniciar uma nova onda, resolver os itens de isolamento/empacotamento de [LIBRARY.md](LIBRARY.md#10-dívida-conhecida-bloqueia-10-não-bloqueia-novos-componentes).

---

## 7. Dívida conhecida

| Área | Problema | Onde |
| :--- | :--- | :--- |
| Slider | foco invisível; `left` animado; valor fora do range | [ahig-slider.component.ts:190](../src/app/components/ahig/slider/ahig-slider.component.ts#L190) |
| Contraste | label/placeholder/badges/CTAs abaixo de AA | [_tokens.scss:40](../src/app/core/styles/_tokens.scss#L40) |
| Reduced motion | manual `false` vs CSS media divergem; CSS global afeta host | [glass-preferences.service.ts:126](../src/app/core/glass/glass-preferences.service.ts#L126), [_accessibility.scss:103](../src/app/core/styles/_accessibility.scss#L103) |
| CSS global | unlayered vence Tailwind; `:host` bloqueia utilitários. Decisão de Fase 5 registrada (requer `ng-packagr` para `@layer`) | [TAILWIND.md](TAILWIND.md#41-status-da-auditoria-fase-5) |
| Material bridge | `:root` sobrescreve tema Material do host | [_material-bridge.scss:14](../src/app/core/styles/_material-bridge.scss#L14) |
| Atributos | `data-theme` genérico no `<html>` | [glass-preferences.service.ts:242](../src/app/core/glass/glass-preferences.service.ts#L242) |
| Perf | 3× displacement em todos os presets; preload 15 mapas; editor síncrono | [registry:46](../src/app/core/glass/glass-filter-registry.component.ts#L46) |
