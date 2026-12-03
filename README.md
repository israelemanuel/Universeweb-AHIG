# AHIG Liquid Glass

Design system e biblioteca de componentes Angular inspirados no **Liquid Glass** (Apple Human Interface Guidelines).

> **Escopo do repositório:** O entregável é a biblioteca em `src/app/core/`, `src/app/components/ahig/` e `src/app/public-api.ts`. As rotas `/login`, `/showcase` e `/studio/glass-editor` (`src/app/demo/`) existem apenas como playground de validação e calibração visual.

---

## Objetivo

Replicar a estética e a física do **Liquid Glass** utilizando **tecnologias web padrão e compatíveis cross-browser, sem WebGL ou WebGPU**, preservando DOM HTML semântico, acessibilidade e SSR:

- **Refração real no DOM (Chromium):** filtros SVG (`<feImage>` + `<feDisplacementMap>`) combinados com `backdrop-filter: blur(...) saturate(...) url(#ahig-glass-<preset>)` e mapas RGBA gerados em `<canvas>` 2D offscreen.
- **Fallback automático cross-browser (Safari e Firefox):** degradação progressiva via `@supports` e detecção em runtime (`data-glass-mode="fallback"`), mantendo `backdrop-filter: blur(...) saturate(...)`, reforço de tint, borda especular Fresnel e spotlight.
- **Iluminação especular e física na GPU:** borda Fresnel mascarada (`mask-composite: exclude`), spotlight reativo ao ponteiro (`[ahigSpotlight]`) fora do `NgZone` e animações *spring* / `Flip` com **GSAP** e **View Transitions API**.
- **Acessibilidade e níveis de vidro:** suporte nativo a `prefers-reduced-transparency`, `prefers-reduced-motion`, Light/Dark Mode e seleção dinâmica de **Grau de vidro** (`0` Flat, `1` Seletivo, `2` Completo) e **Grau de movimento**.

---

## Dependências para executar o Design System

### Runtime obrigatório da biblioteca (`core/` + `components/ahig/`)

| Pacote | Versão no workspace | Papel |
| :--- | :--- | :--- |
| `@angular/core`, `@angular/common`, `@angular/forms`, `@angular/router`, `@angular/platform-browser` | `^22.3.0` | Componentes standalone, signals, hidratação SSR e `withViewTransitions()` |
| `rxjs` | `~7.8.0` | Streams internos do Angular Router, CDK e dialogs |
| `gsap` | `^3.15.1` | Física *spring*, `Flip`, *stagger* e elasticidade (`[ahigElastic]`) |
| `@angular/cdk` | `^22.3.2` | `Overlay`, focus trap (`A11yModule`) e `CdkDrag` para dialogs, drawers, popovers, menus, selects, autocomplete e action sheet |

### Opcionais (SSR e Demo)

| Pacote | Versão no workspace | Papel |
| :--- | :--- | :--- |
| `@angular/ssr`, `@angular/platform-server`, `express` | `^22.3.0` / `^5.1.0` | Necessários apenas se a aplicação host utilizar Server-Side Rendering |
| `@angular/material` | `^22.3.2` | Usado **somente na demo (`/showcase`)** para demonstrar a ponte `--ahig-* → --mat-sys-*` (`_material-bridge.scss`); proibido no core e nos componentes `ahig-*` |

### Ferramentas de desenvolvimento (workspace)

- **Node.js + npm** (`npm@11.20.0`)
- **TypeScript** `~6.0.2`, **`@angular/cli`** / **`@angular/build`** `^22.3.0`
- **Vitest** `^5.0.0` + **`jsdom`** `^31.0.0`

---

## Configuração mínima no app host

1. **Instalar dependências:**
   ```bash
   npm install gsap @angular/cdk
   ```
   *(Ou `npm install` na raiz deste repositório para rodar a demo e os testes).*

2. **Importar os estilos do Design System** em [`src/styles.scss`](src/styles.scss):
   ```scss
   @use 'app/core/styles' as ahig;
   ```
   Para controle granular sem estilos de demo/ponte Material, importe os parciais necessários (`tokens`, `glass-surfaces`, `spotlight`, `accessibility`, `view-transitions`) conforme [docs/INTEGRATION.md](docs/INTEGRATION.md).

3. **Montar o registro único de filtros SVG** uma única vez na raiz da aplicação ([`src/app/app.html`](src/app/app.html)):
   ```html
   <ahig-glass-filter-registry />
   <ahig-liquid-lens-overlay /> <!-- opcional: apenas para transições de rota `lens` -->
   <router-outlet />
   ```

4. **Configurar roteamento e inicialização SSR-safe** em [`src/app/app.config.ts`](src/app/app.config.ts):
   - Injetar `GlassPreferencesService` e `GsapPresetsService` na raiz (ou via componentes).
   - Opcionalmente habilitar `withViewTransitions({ skipInitialTransition: true, onViewTransitionCreated: trackViewTransitionDirection })` no `provideRouter(...)`.

---

## Comandos do workspace

```bash
npm start                              # Sobe o servidor de desenvolvimento (http://localhost:4200)
npm run verify                         # Roda check:rules + build (browser/SSR) + test:ci
npm run check:rules                    # Valida regras da biblioteca (tokens, OnPush, SSR, barrel)
node scripts/check-library-rules.mjs --strict
npm run build                          # Build browser + SSR + prerender
npm run test:ci                        # Testes unitários com Vitest
npm run generate:component -- --name=ahig-<nome> --category=<categoria>
```

### Rotas de demonstração e calibração (`npm start`)

- `/showcase` — catálogo interativo dos componentes, **Grau de vidro** (`0/1/2`), **Grau de movimento** e simulação de fundos.
- `/studio/glass-editor` — editor ao vivo de mapas de deslocamento Base64 e presets ópticos por superfície.
- `/login` — tela fixture exercitando formulário, dialog e controles.

---

## Estrutura e documentação

```text
src/app/
├── public-api.ts          # Barrel público da biblioteca
├── core/
│   ├── glass/             # Presets, mapas Base64, filtros SVG, diretivas e preferências
│   ├── animations/        # Engine GSAP SSR-safe
│   ├── router/            # View Transitions e lente óptica
│   └── styles/            # Tokens --ahig-*, vidro, spotlight, acessibilidade
├── components/ahig/       # Componentes públicos ahig-*
└── demo/                  # Playground interno (não publicável)
```

Documentação técnica detalhada em `docs/`:
[LIBRARY.md](docs/LIBRARY.md) · [INTEGRATION.md](docs/INTEGRATION.md) · [COMPONENTS.md](docs/COMPONENTS.md) · [COMPONENT_GUIDE.md](docs/COMPONENT_GUIDE.md) · [INFRASTRUCTURE.md](docs/INFRASTRUCTURE.md) · [MOTION.md](docs/MOTION.md) · [TAILWIND.md](docs/TAILWIND.md) · [DEMO.md](docs/DEMO.md)
