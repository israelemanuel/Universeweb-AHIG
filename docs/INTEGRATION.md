# INTEGRATION — como outro sistema implementa o AHIG

Este guia é para o time que vai **consumir** a biblioteca. As telas deste repositório são demo; não copie `features/` para o sistema hospedeiro.

---

## 1. Pré-requisitos

- **Angular 22.x** (mesma major do build atual). Versões 17–21 exigiriam adaptação/testes de `afterNextRender`, signals e View Transitions.
- **SSR opcional**, mas suportado (`@angular/ssr`).
- TypeScript 6.x.
- Navegador na matriz da seção [Browser support](#8-browser-support).
- Tailwind/Bootstrap opcionais — ver [TAILWIND.md](TAILWIND.md).

> **Status de distribuição:** ainda não há pacote npm. Até a extração (`LIBRARY.md §8`), o consumo é por cópia/monorepo. As instruções abaixo mostram o alvo e o equivalente atual.

---

## 2. Instalação (alvo)

```bash
npm install @ahig/ui gsap
# opcional, apenas se usar dialogs:
npm install @angular/cdk
```

```ts
// app.config.ts
import { provideAhig } from '@ahig/ui';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAhig({
      materialBridge: false,     // só ligue se usar Material como fallback
      a11y: 'scoped',            // não vaze regras para o app inteiro
      viewTransitions: 'opt-in',
    }),
  ],
};
```

Enquanto o pacote não existe, o equivalente é importar os providers/serviços deste workspace e montar o registry manualmente (seções 3–5).

---

## 3. CSS: o que importar e em que ordem

### 3.1 Alvo

```css
/* styles.css do host */
@layer ahig, theme, base, components, utilities;

@import "@ahig/ui/styles/tokens.css" layer(ahig);
@import "@ahig/ui/styles/glass.css" layer(ahig);
@import "@ahig/ui/styles/spotlight.css" layer(ahig);

/* opcionais */
@import "@ahig/ui/styles/a11y.css" layer(ahig);
@import "@ahig/ui/styles/view-transitions.css" layer(ahig);
@import "@ahig/ui/styles/material-bridge.css" layer(ahig);

@import "tailwindcss";
```

- `tokens.css` é **obrigatório**.
- `glass.css` é obrigatório se usar `[ahigGlass]`.
- `spotlight.css` é obrigatório se usar `[ahigSpotlight]`.
- `a11y.css`, `view-transitions.css` e `material-bridge.css` são **opt-in**.
- Importe o AHIG **antes** do Tailwind para que utilitários possam sobrescrever (ver [TAILWIND.md](TAILWIND.md)).

### 3.2 Hoje (fonte no app)

```scss
/* global styles do host */
@use 'caminho/para/app/core/styles' as ahig;
```

Isso traz tokens + material bridge + glass + spotlight + acessibilidade + view transitions juntos — **não é o formato final**. Se precisar do recorte atual, importe os parciais individualmente:

```scss
@use '.../core/styles/tokens';
@use '.../core/styles/glass-surfaces';
@use '.../core/styles/spotlight';
```

E forneça o reset de que os componentes atuais dependem:

```scss
*,
*::before,
*::after { box-sizing: border-box; }

body {
  font-family: var(--ahig-font-sans);
  color: var(--ahig-label-primary);
  background: var(--ahig-background-primary);
}

button, input, select, textarea { font: inherit; }
```

> Isso é dívida: componentes novos não devem depender desse reset; cada um inclui o próprio `box-sizing`/fonte.

---

## 4. Root da biblioteca

### 4.1 Registry de filtros (obrigatório com vidro)

Monte **uma única vez** no componente raiz:

```html
<ahig-glass-filter-registry />
<router-outlet />
```

Sem ele, `backdrop-filter: url(#ahig-glass-…)` aponta para um filtro inexistente e o vidro perde a refração. Em microfrontends, garanta apenas uma instância (ou configure prefixo de IDs quando o pacote suportar).

### 4.2 Serviços globais

```ts
export class App {
  constructor() {
    inject(GlassPreferencesService);  // tema + reduce-*
    inject(GsapPresetsService);       // GSAP client-only
  }
}
```

### 4.3 View Transitions (opcional)

```ts
provideRouter(
  routes,
  withViewTransitions({
    skipInitialTransition: true,
    onViewTransitionCreated: trackViewTransitionDirection,
  }),
)
```

Monte também `<ahig-liquid-lens-overlay />` se quiser a transição `lens` entre rotas irmãs. Ela exige a convenção de rotas (`data: { vtLevel }`) e o CSS `view-transitions`.

---

## 5. Uso básico

```html
<ahig-button variant="prominent" (pressed)="save()">Salvar</ahig-button>

<ahig-toggle label="Notificações" [(checked)]="notifications" />

<ahig-slider label="Volume" [min]="0" [max]="100" [(value)]="volume" />

<ahig-segmented-control
  ariaLabel="Período"
  [options]="periods"
  [(value)]="period"
/>

<div ahigGlass="surface-card" ahigSpotlight>
  Conteúdo
</div>
```

- `children: []` nas rotas não é necessário.
- Não coloque `routerLink` no host de `<ahig-button>` (dívida atual); use `(pressed)` + `Router.navigate` ou um `<a>` estilizado.
- Não use utilitários de `transform` no mesmo elemento de `[ahigElastic]`.

---

## 6. Tema e preferências

```ts
readonly prefs = inject(GlassPreferencesService);

prefs.setColorScheme('dark');          // 'light' | 'dark' | 'system'
prefs.toggleColorScheme();
prefs.setReduceTransparency(true);     // null = seguir o sistema
prefs.setReduceMotion(true);
prefs.setSpotlightEnabled(false);
prefs.reset();
```

Estado:

| Signal | Uso |
| :--- | :--- |
| `colorScheme` | `light`/`dark` resolvido |
| `colorSchemePreference` | inclui `system` |
| `isDark` | atalho |
| `reduceTransparency` | vidro → sólido |
| `reduceMotion` | física → estado final |
| `spotlightEnabled` | liga/desliga o halo |
| `ready` | leu mídia/storage e sincronizou o DOM |

Persistência: `localStorage['ahig.preferences.v1']` (configurável no serviço). O SO **deve** ser piso de acessibilidade; a implementação atual permite override `false` e está na dívida — ver [COMPONENTS.md](COMPONENTS.md#7-dívida-conhecida).

> **Atenção:** hoje o serviço escreve `data-theme`, `data-reduce-motion`, `data-reduce-transparency` e `data-spotlight` no `<html>`. Esses nomes são genéricos e podem colidir com o tema do host (daisyUI, next-themes, apps próprios). O target é `data-ahig-*` + root configurável.

### Themável

- Cores, espaçamento, raio, tipografia e movimento: tokens `--ahig-*` em [INFRASTRUCTURE.md](INFRASTRUCTURE.md).
- Presets de vidro (`surface-card`, `button-pill`…): `[ahigGlass]`.
- Overrides por instância: `[ahigGlassRadius]`, `[ahigGlassTint]`, `[ahigGlassFilter]`, `[ahigGlassDisabled]`.
- O que **não** é themável hoje: valores inline de preset (`--ahig-glass-blur`, `--ahig-glass-rim-width` etc.) vencem variáveis no `:root`. Ver dívida.

---

## 7. SSR

- Hidratação: `provideClientHydration()` já é padrão no Angular 22.
- Nada de `window`/`document` no código da biblioteca; o host também deve seguir.
- O HTML do servidor já sai com vidro e tokens (sem animação); mapas de deslocamento começam neutros e são gerados no cliente.
- **Flash de tema:** o `data-theme` é aplicado após a hidratação; se o host persiste tema, considere um script pré-paint ou cookie SSR (item de integração, não resolvido na biblioteca).
- `allowedHosts` do host deve incluir o domínio de produção (o app demo limita a localhost).

---

## 8. Browser support

| Recurso | Chromium | Safari | Firefox |
| :--- | :--- | :--- | :--- |
| `backdrop-filter: blur()` | ✅ | ✅ (com `-webkit-` em versões antigas) | ✅ |
| `backdrop-filter: url(#svg)` (refração) | ✅ | ❌ fallback CSS | ❌ fallback CSS |
| `color-mix()` | ✅ | ✅ 16.2+ | ✅ 113+ |
| `mask-composite` | ✅ | ✅ | ✅ |
| View Transitions (same-document) | ✅ | parcial/versão recente | parcial |
| `prefers-reduced-transparency` | ✅ | ✅ | ❌ (trata como false) |

O fallback de Safari/Firefox é o material sem refração (`blur + saturate + tint + rim`). A detecção atual usa `CSS.supports`, que valida **parsing**, não rendering; isso está na dívida e precisa de teste em device.

---

## 9. Performance

- Cada superfície com `[ahigGlass]` custa um `backdrop-filter` com filtro SVG (3 deslocamentos + blends, hoje). Evite dezenas de superfícies simultâneas em telas de baixo desempenho.
- Prefira `reduceTransparency` em dispositivos fracos (remove filtros).
- Não anime `backdrop-filter`/`filter`; anime opacidade/transform.
- View Transition `lens` dura 720 ms; considere reduzir em produtos com muitas navegações.
- O registro gera 12 mapas no cliente na hidratação; isso é custo de bootstrap (a otimizar).

---

## 10. Troubleshooting

| Sintoma | Causa provável | Ação |
| :--- | :--- | :--- |
| Vidro sem refração | registry não montado / `data-glass-mode=fallback` / browser sem suporte | monte `<ahig-glass-filter-registry />`, verifique `data-glass-mode` |
| Sem blur algum | Safari/Firefox + filtro `url()` aplicado | validar fallback; ver browser support |
| Tema não aplica | `data-theme` sobrescrito por outro lib/host, ou serviço não instanciado | injetar `GlassPreferencesService`, renomear atributo (target) |
| `hidden`/`flex` no `<ahig-button>` não funciona | `:host { display }` vence utilitário | wrapper, `@if`, `[hidden]`, `hidden!` |
| `bg-*`/`rounded-*` não alteram o vidro | CSS global unlayered | usar tokens/inputs ou camada (target) |
| Dois tab stops em link | `routerLink` no host | mover navegação para `(pressed)`/`<a>` |
| Flash claro→escuro | tema aplicado só após hidratação | script pré-paint/cookie |
| `will-change` residual | animação interrompida | corrigir `kill()`/`onInterrupt` no pacote |
| Muitos filtros/queda de FPS | superfícies demais / aberração 3× | reduzir superfícies, `reduceTransparency`, otimizar presets |

---

## 11. Checklist de integração

- [ ] CSS importado na ordem/camada correta (tokens + glass + spotlight).
- [ ] Registry montado uma única vez.
- [ ] Serviços globais instanciados.
- [ ] Tema/preferências ligados ao UI do host.
- [ ] `data-theme` sem colisão (ou atributo renomeado).
- [ ] Reduced motion/transparency testados.
- [ ] SSR: build + prerender sem erro, sem `NG05xx`.
- [ ] Browser matrix validada (Chromium + Safari/Firefox fallback).
- [ ] Tailwind: `hidden`, `bg-*`, `transform` testados conforme [TAILWIND.md](TAILWIND.md).
- [ ] Performance medida com o número real de superfícies.
