# AHIG Liquid Glass — Angular SSR

Biblioteca de componentes core inspirada no **Liquid Glass** (iOS / macOS) seguindo os princípios do **Apple Human Interface Guidelines (AHIG)**, desenvolvida com **Angular SSR**, **View Transitions API**, **GSAP** e **CSS moderno** (com **Angular Material 3 / CDK** como fallback temporário).

> **Este repositório é a fonte de uma biblioteca de UI Angular (AHIG), não de um produto final.**
> As telas de `/login`, `/showcase` e `/studio/glass-editor` são **demonstrações/playground** dos componentes. O produto é a biblioteca — componentes, diretivas, tokens e o motor de vidro — que será consumida por outros sistemas.
>
> **Contratos e regras:**
> [docs/README.md](docs/README.md) · [docs/LIBRARY.md](docs/LIBRARY.md) · [docs/COMPONENT_GUIDE.md](docs/COMPONENT_GUIDE.md) · [docs/INTEGRATION.md](docs/INTEGRATION.md) · [docs/TAILWIND.md](docs/TAILWIND.md) · [docs/COMPONENTS.md](docs/COMPONENTS.md) · [docs/MOTION.md](docs/MOTION.md) · [docs/DEMO.md](docs/DEMO.md)
>
> Gate local: `npm run check:rules && npm run build && npm run test:ci` (ou `npm run verify`).

---

## 1. Fundamentos Ópticos do Liquid Glass

No macOS e iOS, o material Liquid Glass é renderizado pelo compositor do sistema (**Core Animation / `CABackdropLayer`**) com shaders em **Metal**. Para reproduzir essa estética na web com fidelidade e performance, a arquitetura se apoia em cinco propriedades ópticas:

1. **Translucidez e Desfoque (Blur):** Suavização do conteúdo subjacente com saturação controlada (`backdrop-filter: blur(...) saturate(...)`).
2. **Refração (Lente):** Distorção espacial dos pixels de fundo simulando a curvatura de uma lente nas bordas do componente.
3. **Aberração Cromática:** Separação sutil dos canais R, G e B nas extremidades refratadas para criar o efeito prismático.
4. **Brilho Especular (Fresnel / Rim Light):** Iluminação direcional e borda luminosa interna que reage à geometria e à interação do ponteiro.
5. **Movimento Fluido:** Transições orgânicas baseadas em física de mola (*spring*), *morphing* de forma e resposta tátil ao toque/clique.

---

## 2. Base Estrutural do Efeito na Web

O projeto adota uma estratégia híbrida em camadas para manter acessibilidade, semântica HTML e compatibilidade entre navegadores:

### Camada Base: CSS + SVG Filter (`<feDisplacementMap>`)
- Ideal para componentes nativos do DOM (botões, barras, menus, sheets).
- Um mapa de deslocamento (*displacement map*) codificado em **Base64** (ou gerado dinamicamente em `<canvas>` offscreen) armazena vetores de distorção nos canais **R** (eixo X) e **G** (eixo Y).
- O filtro SVG (`<feImage>` + `<feDisplacementMap>`) é aplicado via `backdrop-filter: url(#ahig-glass-<preset>)`.
- **Registro Único de Filtros (`GlassFilterRegistryComponent`):** Todos os `<filter id="ahig-glass-*">` são montados **uma única vez** no nó raiz da aplicação (`AppComponent`), evitando duplicação de IDs SVG quando vários botões/cards compartilham o mesmo preset.
- **Fallback Cross-Browser:** Como `backdrop-filter: url(#...)` possui suporte completo apenas em motores Chromium, navegadores como Safari e Firefox recebem automaticamente o fallback via `@supports` com `backdrop-filter: blur() saturate()` + gradientes especulares em CSS.

### Borda Especular (Fresnel Rim Light + Spotlight de Ponteiro)
No Liquid Glass nativo, a borda não é um contorno sólido, mas o resultado da curvatura óptica da lente:
- **Fresnel Rim Light + Luz Diagonal Dupla:** Pseudo-elemento mascarado exclusivamente na borda (`padding: 1px`, `mask-composite: exclude`, `pointer-events: none`) com gradiente diagonal duplo (`135deg`) simulando reflexos opostos em vidro chanfrado, somado com `mix-blend-mode: plus-lighter` (ou `screen`).
- **Spotlight Interativo no Hover (Desktop):** Um serviço/diretiva (`ahigSpotlight`) atualiza `--ahig-px` e `--ahig-py` com `radial-gradient` dentro da mesma máscara de borda, iluminando a borda do componente (e opcionalmente de vizinhos próximos via `IntersectionObserver`) conforme o cursor se move.
- **Performance e Dispositivos:**
  - Listeners `pointermove` executam **fora do Angular** (`NgZone.runOutsideAngular`) sincronizados com `requestAnimationFrame` / `gsap.ticker`, escrevendo direto nas CSS vars sem disparar *change detection*.
  - Ativo apenas em `@media (pointer: fine)` (desktop); em `@media (pointer: coarse)` (touch/mobile), é substituído por pulso especular curto no `pointerdown`.
  - Em `reduce-transparency`, o brilho translúcido é trocado por destaque de borda sólida.

### Editor de Mapas Base64 (Displacement Studio) e Presets por Superfície
Para evitar replicar o mesmo filtro em toda a interface, cada família de componente utiliza um **preset dedicado** (`GlassPreset`) contendo o mapa de deslocamento, curvatura, espessura de rim e intensidade especular:

- **Como o mapa codifica o efeito:** O `<canvas>` gera uma textura RGBA onde o canal **R** controla o deslocamento horizontal (X), o canal **G** controla o vertical (Y) e `rgb(128, 128, 128)` representa área neutra (sem distorção, preservando a nitidez de textos e ícones no centro).
- **Ferramenta interna (`/studio/glass-editor`):** Rota de desenvolvimento no próprio projeto Angular para ajustar parâmetros ao vivo e exportar o **Data URL Base64** + objeto `GlassPreset`:
  - **Geometria:** `squircle`, `pill`, `circle`, `capsule-bar`.
  - **Perfil de curvatura:** lente convexa, domo líquido, chanfro plano (*flat-top bevel*) ou borda côncava.
  - **Espessura da borda (bevel), escala de refração (`scale`), espessura de rim light e ângulo especular.**
  - **Aberração cromática e micro-ruído líquido.**
- **Presets unificados por superfície AHIG:**
  - `button-pill`: centro plano (texto legível) + refração concentrada na borda.
  - `button-icon`: curvatura radial estilo gota/lente.
  - `control-thumb` (*toggle* / *slider*): domo esférico de alta curvatura e brilho especular intenso.
  - `surface-capsule` (`toolbar` / `dock` / `segmented-control` / `search-field` / `toast` / `progress`): cápsula contínua com refração suave nas extremidades.
  - `surface-tab-bar`: barra flutuante larga com curvatura horizontal suave.
  - `surface-bar` / `surface-sidebar`: superfícies estruturais amplas com baixa distorção para leitura contínua.
  - `surface-card` / `surface-input`: elevação sutil com borda especular discreta.
  - `surface-sheet` / `surface-popover` / `surface-modal`: raio amplo com distorção mínima apenas na borda extrema.

### Camada Avançada (Opcional): WebGL2 / WebGPU Shaders
- Reservada para superfícies hero, fundos interativos ou componentes que exijam **Lei de Snell** real, **Signed Distance Fields (SDF)** dinâmicos e aberração cromática contínua.
- Como shaders WebGL/WebGPU não leem diretamente o DOM HTML subjacente, essa camada opera sobre cenas/texturas dedicadas no `<canvas>`.

---

## 3. Arquitetura Angular SSR

Como a aplicação utiliza **Server-Side Rendering (SSR)**, toda manipulação de GPU, DOM, SVG dinâmico e medição de viewport segue regras estritas de hidratação:

- **Execução segura no browser:** Geração de mapas Base64, `window.matchMedia`, `requestAnimationFrame` e registro de plugins do GSAP devem ocorrer apenas dentro de `afterNextRender()` ou protegidos por `isPlatformBrowser(this.platformId)`.
- **SSR First:** O servidor renderiza a estrutura semântica e os estilos base (translucidez CSS e bordas especulares) sem depender de APIs de browser, evitando *layout shift* (CLS) na hidratação.
- **Serviço de Tema e Preferências (`GlassPreferencesService`):** Centraliza o estado reativo (`signals`) para transparência reduzida, movimento reduzido e esquema de cores (Light / Dark), sincronizado com atributos no `<html>` (`data-reduce-transparency`, `data-reduce-motion`).

---

## 4. Acessibilidade: Redução de Transparência e Movimento

Seguindo as diretrizes de acessibilidade da Apple, todos os componentes respondem tanto às preferências do sistema operacional quanto a controles manuais da aplicação:

### Redução de Transparência
- **Detecção automática:** `@media (prefers-reduced-transparency: reduce)` + listener via `matchMedia` no cliente.
- **Override manual:** `[data-reduce-transparency="true"]`.
- **Comportamento:** Desativa `backdrop-filter` e filtros SVG de refração; substitui o material por superfícies sólidas ou de altíssima opacidade com contraste garantido e bordas bem definidas.

### Redução de Movimento
- **Detecção automática:** `@media (prefers-reduced-motion: reduce)`.
- **Override manual:** `[data-reduce-motion="true"]`.
- **Comportamento:** Desativa física de mola, *morphing*, elasticidade líquida (`[ahigElastic]`) e ondulações; mantém apenas transições curtas de opacidade ou mudanças instantâneas de estado.

---

## 5. Estratégia de Animações (View Transitions + GSAP + GPU)

### Motores de Animação e Regra de Roteamento
- **Regra Oficial de Rotas (`RouterOutlet`):** A navegação entre telas utiliza **`RouterOutlet` + `withViewTransitions()`** no `provideRouter` do Angular. Não utilizar o sistema legado `prepareRoute` do `@angular/animations` para transições de tela.
- **GSAP (Motor Principal de Física e Interação):**
  - Micro-interações com resposta elástica (*spring* / `elastic` / `back`).
  - *Morphing* de geometria e transições compartilhadas de layout via **GSAP `Flip`** (Tab Bars flutuantes, Dynamic Pill, expansão de Search Field e Sheets).
  - Fallback direcional *push/pop* e *stagger* na entrada de conteúdo das telas.
  - Atualização contínua de variáveis CSS ou atributos SVG em interações focadas (ex.: `scale` do `feDisplacementMap` e posição do brilho especular no ponteiro).
  - Sempre encapsulado com `gsap.context()` e limpo no `DestroyRef`.
- **Transições Simples (CSS `animate.enter` / `animate.leave`):**
  - Para entradas/saídas declarativas simples sem física contínua, priorizar CSS (`@starting-style`, `animate.enter` / `animate.leave` do Angular) ou GSAP leve, evitando carregar `@angular/animations` no bundle SSR.

### Transições de Tela e Stagger Animations
- **Transição de Telas (GPU + Continuidade Espacial):**
  - O `withViewTransitions()` gera *snapshots* rasterizados na GPU (`::view-transition-old` / `::view-transition-new`), evitando recálculo de `backdrop-filter` e `feDisplacementMap` durante a troca de tela.
  - Elementos compartilhados entre rotas usam `view-transition-name` para interpolação nativa na GPU; **não** aplicar `filter: blur()` animado nos *snapshots* de tela inteira (preferir `translate3d`, `scale` e `opacity`).
  - Direcionalidade inspirada no iOS/macOS (slide push/pop ou zoom a partir da origem).
- **Stagger Animations:**
  - Aplicado em listas (`ahig-list`), menus (`ahig-menu`), barras de ferramentas (`ahig-toolbar`) e grids dinâmicos.
  - **Ritmo Apple:** intervalo curto (`0.02s` a `0.04s` por item), deslocamento sutil (`8px`–`12px`) e curva *ease-out* firme para manter resposta imediata.
  - **Regra SSR:** Nunca ocultar o HTML inicial do servidor com `opacity: 0` aguardando hidratação; aplicar stagger apenas em navegações no cliente e entradas dinâmicas.
  - **Reduce Motion:** Quando ativo, zerar stagger e deslocamentos, substituindo por fade curto (`0.15s`) ou troca instantânea.

### Diretrizes de Performance na GPU
Para manter 60–120 fps mesmo com múltiplas superfícies de Liquid Glass:
- **Compositor-Only:** Animar prioritariamente `transform` (`x`, `y`, `scale`, `rotation` com `force3D: true`) e `opacity`.
- **Simulação de Tamanho e Posição:** Em vez de animar `width`, `height`, `top`, `left` ou `margin` diretamente (que forçam *reflow* na CPU), usar **GSAP `Flip`**, `translate3d` (`x`/`y`) ou `clip-path: inset(...)`. Quando um elemento isolado exigir mudança real de dimensão (ex.: arraste manual de `ahig-sheet`), isolar com `contain: layout`.
- **Blur sem custo por frame:** Não animar `backdrop-filter: blur(0px)` → `blur(20px)` frame a frame. Manter o `blur()` fixo na camada de overlay e animar apenas `opacity: 0` → `1` na GPU.
- **Controle de VRAM (`will-change`):** Aplicar `will-change` dinamicamente apenas durante a execução da animação e limpar ao finalizar (`clearProps: 'willChange'`).
- **Isolamento de Camadas:** Usar `contain: layout style paint` em cards e linhas de lista; manter `feDisplacementMap` estático durante staggers e transições de tela.

---

## 6. Design Tokens, Layout Flex-First e Responsividade

### Tokens de Cor (Semântica AHIG + Ponte Material 3)
- **Fonte da verdade (AHIG):** Os tokens principais seguem a semântica Apple HIG com foco em translucidez e vibrância — **não** a nomenclatura tonal do MD3 (`--md-sys-color-*`):
  - **Vidro e Superfícies:** `--ahig-glass-tint`, `--ahig-glass-rim` (borda especular), `--ahig-glass-shadow`, `--ahig-glass-blur`, `--ahig-background-primary`, `--ahig-surface-elevated`.
  - **Texto e Semântica:** `--ahig-label-primary`, `--ahig-label-secondary`, `--ahig-label-tertiary`, `--ahig-accent`, `--ahig-destructive`, `--ahig-separator`, com adaptação automática Light / Dark Mode.
  - **Fallback de Acessibilidade (`reduce-transparency`):** `--ahig-surface-solid`, `--ahig-surface-elevated-solid` e `--ahig-border-solid` garantindo contraste WCAG AA/AAA sem transparência.
- **Ponte Unidirecional (`_material-bridge.scss`):** Para os componentes de fallback do Angular Material 3, os tokens `--mat-sys-*` consomem diretamente os tokens `--ahig-*` (ex.: `--mat-sys-primary: var(--ahig-accent)`, `--mat-sys-surface: var(--ahig-surface-elevated)`, `--mat-sys-on-surface: var(--ahig-label-primary)`, `--mat-sys-error: var(--ahig-destructive)`). Assim o fallback M3 herda Light/Dark e `reduce-transparency` sem acoplar o design system ao MD3.

### Tokens de Espaçamento (`padding`, `margin`, `gap`)
Baseados em grade de **4px** para ritmo visual consistente entre mobile e desktop:
- `--ahig-space-1` (`4px`), `--ahig-space-2` (`8px`), `--ahig-space-3` (`12px`), `--ahig-space-4` (`16px`), `--ahig-space-5` (`20px`), `--ahig-space-6` (`24px`), `--ahig-space-8` (`32px`).
- Tokens semânticos dedicados por contexto:
  - **Padding interno:** `--ahig-pad-compact`, `--ahig-pad-control`, `--ahig-pad-card`, `--ahig-pad-sheet`.
  - **Margin de seção:** `--ahig-margin-section`, `--ahig-margin-screen`.
  - **Gap de agrupamento:** `--ahig-gap-tight` (`6px`/`8px`), `--ahig-gap-group` (`12px`), `--ahig-gap-section` (`20px`/`24px`).

### Regra de Layout: Flex-First para Ampla Responsividade
- **Uso prioritário de Flexbox** (`display: flex`, `flex-direction`, `flex-wrap: wrap`, `gap`, `flex: 1 1 auto`) em contêineres, barras, grupos de botões e cards para adaptação fluida em qualquer viewport sem quebras rígidas.
- Evitar larguras fixas (`width: Npx`); usar `min-width`, `max-width` e `clamp()` aliados a `@media` / Container Queries (`@container`) quando um componente precisar adaptar sua densidade.

### Variações Responsivas em Botões (`ahig-button`: Mobile vs Desktop)
- **Mobile (Touch / `@media (pointer: coarse)` ou viewport compacto):**
  - Área mínima de toque obrigatória de **44×44px** (diretriz AHIG).
  - Padding horizontal ampliado (`--ahig-pad-control`), suporte a `fullWidth` em *sheets* e *alerts*, e feedback tátil imediato no toque.
- **Desktop (Pointer / `@media (pointer: fine)`):**
  - Altura e padding mais compactos (`32px`–`36px` para controles padrão) otimizados para densidade de tela e uso com mouse/trackpad.
  - Brilho especular direcional no `hover` seguindo o cursor e anel de foco nítido em `:focus-visible`.

---

## 7. Catálogo Core de Componentes (Apple HIG) e Fallback Material 3

Os componentes nativos `ahig-*` são a prioridade do design system. Enquanto um componente específico do AHIG ainda não estiver implementado, o projeto utiliza o componente correlato do **Angular Material 3 (M3)** como **fallback temporário**, estilizado com os tokens de Liquid Glass e acessível via `@angular/cdk`.

### Layout e Navegação
| Componente | Referência AHIG | Fallback Material 3 / CDK | Preset Liquid Glass | Animação Principal |
| :--- | :--- | :--- | :--- | :--- |
| `ahig-tab-bar` | Tab Bar (flutuante) | `MatTabsModule` (`mat-tab-nav-bar`) | `surface-tab-bar` | GSAP Flip (indicador líquido deslizante) |
| `ahig-navigation-bar` | Navigation Bar | `MatToolbarModule` (`mat-toolbar`) | `surface-bar` | GSAP (colapso de título no scroll) |
| `ahig-sidebar` | Sidebar / Split View | `MatSidenavModule` (`mat-sidenav`) | `surface-sidebar` | GSAP / CSS (abertura e redimensionamento) |
| `ahig-toolbar` | Toolbar | `MatToolbarModule` (`mat-toolbar`) | `surface-capsule` | GSAP (agrupamento dinâmico em cápsulas) |
| `ahig-dock` | Dock / Floating Bar | `MatTooltipModule` + Custom | `surface-capsule` | GSAP (efeito *magnification* e spring nos ícones) |
| `ahig-list` / `ahig-list-row` | Lists and Tables (Inset Grouped) | `MatListModule` (`mat-list`) | `surface-card` | GSAP (stagger curto) + CSS `animate.enter`/`leave` |

### Apresentação e Modais
| Componente | Referência AHIG | Fallback Material 3 / CDK | Preset Liquid Glass | Animação Principal |
| :--- | :--- | :--- | :--- | :--- |
| `ahig-dialog` | Modal / Window Dialog | `MatDialogModule` (`MatDialog`) | `surface-modal` | GSAP `Flip` / GPU (`translate3d` + `scale`) a partir do `DOMRect` do botão gatilho |
| `ahig-dialog-double` | Split / Inspector Modal (`Main` + `Aside` recolhível à direita) | `MatDialogModule` + Layout Double | `surface-modal` | GSAP `Flip` a partir do botão gatilho + `Flip` / `translate3d` no `Aside` (`order-last`) e overlay de `opacity` no `Main` |
| `ahig-sheet` | Sheets (Detents) | `MatBottomSheetModule` | `surface-sheet` | GSAP (arraste, snap de detents e escala de fundo) |
| `ahig-popover` | Popovers | `CdkConnectedOverlay` (`@angular/cdk`) | `surface-popover` | GSAP (escala + morph a partir da âncora) |
| `ahig-alert` | Alerts | `MatDialogModule` (`MatDialog`) | `surface-modal` | GSAP spring (foco e entrada) + overlay opaco |
| `ahig-action-sheet` | Action Sheets | `MatBottomSheetModule` | `surface-sheet` | GSAP (slide elástico + agrupamento inferior) |

#### Regras de Posicionamento e Arquitetura de Dialogs (`ahig-dialog` e `ahig-dialog-double`)
- **Origem no Botão Gatilho (obrigatório):** O serviço/abertura do dialog recebe o `ElementRef` ou `DOMRect` (`getBoundingClientRect()`) do botão que disparou a abertura. A entrada e o fechamento animam na GPU (`transform-origin` + `translate3d` / `scale` via GSAP `Flip`) partindo da posição exata do botão até o dialog (e retornando ao botão ao fechar).
- **Responsividade Interna via `ResizeObserver` / `@container`:** Breakpoints próprios do corpo do dialog (`dialogSm` ≥ 640px, `dialogMd` ≥ 768px, `dialogLg` ≥ 1024px) com `CdkDrag` / `CdkDragHandle` e `maxWidth: '99dvw'` / `maxHeight: '99dvh'`.
- **Anatomia do `ahig-dialog-double` (`Main` + `Aside` externo):**
  - Container raiz `flex` com duas superfícies Liquid Glass independentes (`Main` à esquerda + `Aside` recolhível em `order-last` à direita).
  - **Desktop (`dialogMd`, ≥ 768px):** `Main` e `Aside` lado a lado com `gap` condicional (`0` fechado, `--ahig-gap-section` aberto), transicionado com **GSAP `Flip`** na GPU (sem animar `width` diretamente na CPU).
  - **Mobile (`< 768px`):** `Aside` entra em overlay `100%` com `translate3d`, enquanto o `Main` recebe máscara de escurecimento (`opacity` animada sobre `blur` fixo).

### Controles e Seleção
| Componente | Referência AHIG | Fallback Material 3 / CDK | Preset Liquid Glass | Animação Principal |
| :--- | :--- | :--- | :--- | :--- |
| `ahig-button` | Buttons (`glass`, `tinted`, `prominent`, `plain`) | `MatButtonModule` (`matButton`) | `button-pill` / `button-icon` | GSAP (squash/stretch sutil + spotlight na borda) |
| `ahig-toggle` | Toggles (Switch) | `MatSlideToggleModule` | `control-thumb` | GSAP (esticamento líquido do *thumb* no clique/arraste) |
| `ahig-slider` | Sliders | `MatSliderModule` (`mat-slider`) | `control-thumb` | GSAP (expansão da cápsula de vidro durante arraste) |
| `ahig-segmented-control` | Segmented Controls | `MatButtonToggleModule` | `surface-capsule` | GSAP Flip (indicador elevado entre segmentos) |
| `ahig-stepper` | Steppers | `mat-icon-button` (par +/-) | `button-pill` | GSAP (feedback tátil por lado pressionado) |
| `ahig-picker` | Pickers / Select | `MatSelectModule` / `MatDatepickerModule` | `surface-popover` | GSAP (abertura fluida + seleção com mola) |
| `ahig-color-well` | Color Wells | `CdkConnectedOverlay` + input | `button-icon` | GSAP (pulso especular ao abrir seletor) |

### Menus e Ações
| Componente | Referência AHIG | Fallback Material 3 / CDK | Preset Liquid Glass | Animação Principal |
| :--- | :--- | :--- | :--- | :--- |
| `ahig-menu` | Pull-Down / Pop-Up Menus | `MatMenuModule` (`mat-menu`) | `surface-popover` | GSAP (expansão em cascata originada no gatilho) |
| `ahig-context-menu` | Context Menus | `CdkContextMenuTrigger` (`@angular/cdk/menu`) | `surface-popover` | GSAP (elevação do alvo + overlay com blur fixo e fade de opacity) |

### Entrada de Dados, Busca e Feedback
| Componente | Referência AHIG | Fallback Material 3 / CDK | Preset Liquid Glass | Animação Principal |
| :--- | :--- | :--- | :--- | :--- |
| `ahig-search-field` | Search Fields | `MatFormField` + `MatInput` + `MatAutocomplete` | `surface-capsule` | GSAP Flip (expansão de largura + entrada do botão cancelar) |
| `ahig-text-field` | Text Fields | `MatFormFieldModule` + `MatInputModule` | `surface-input` | CSS + GSAP (foco e mensagem de validação) |
| `ahig-toast` / `ahig-hud` | Live Activities / HUD | `MatSnackBarModule` (`MatSnackBar`) | `surface-capsule` | GSAP Flip (morph estilo Dynamic Island) |
| `ahig-progress` | Progress Indicators | `MatProgressBar` / `MatProgressSpinner` | `surface-capsule` | GSAP / CSS (preenchimento contínuo e *shimmer* sutil) |
| `ahig-badge` | Badges | `MatBadgeModule` (`matBadge`) | `button-icon` | CSS `animate.enter`/`leave` com `scale` |

---

## 8. Estrutura Atual (biblioteca + demo)

```text
src/app/
├── public-api.ts                      # API pública consolidada (fonte da futura lib)
├── core/
│   ├── glass/                         # vidro, presets, filtros, spotlight, elasticidade
│   ├── animations/                    # motor GSAP (spring, stagger, Flip)
│   ├── router/                        # View Transitions + lente
│   └── styles/                        # tokens, vidro, acessibilidade, transições
├── components/
│   └── ahig/                          # BIBLIOTECA — componentes públicos
│       ├── button/ badge/ icon/ progress/ toggle/ slider/
│       ├── segmented-control/ text-field/ dialog/
│       └── index.ts                   # barrel público
├── demo/                              # DEMO — não publicar
│   ├── login/ showcase/ glass-editor/
├── app.*                              # shell da demo

docs/                                  # contratos (LIBRARY, COMPONENT_GUIDE, INTEGRATION…)
scripts/                               # check-library-rules + generate-component
```

> `demo/` e o shell (`app.*`) são playground. Ao extrair a library, apenas
> `components/`, `core/` e os estilos entram no pacote; a demo passa a importar de `@ahig/ui`.
> Guia de autoria: [docs/COMPONENT_GUIDE.md](docs/COMPONENT_GUIDE.md).

---

## 9. Roadmap de Implementação

### Fase 1 — Bootstrap Angular SSR e Fallback Material 3
1. Inicializar projeto Angular com `--ssr`, SCSS e arquitetura *standalone*.
2. Instalar `gsap`, `@angular/cdk` e `@angular/material` (tema M3 de fallback).
3. Configurar `provideRouter(routes, withViewTransitions())` e estilos GPU de `::view-transition-*`.

### Fase 2 — Design System Base e GPU
4. Implementar `_tokens.scss` (cores Light/Dark, fallback sólido, grade `4px`, `padding`/`margin`/`gap`) e `_accessibility.scss`.
5. Implementar `GlassPreferencesService` (signals SSR-safe, `matchMedia`, persistência e atributos `data-*` no `<html>`).
6. Implementar `gsap-presets.ts` (init client-only, `Flip`, `stagger`, `will-change` temporário, respeito a `reduce-motion`).

### Fase 3 — Engine Liquid Glass, Spotlight e Editor Base64
7. Unificar `GlassPreset` em `glass-presets.ts`, criar `DisplacementMapService` e `GlassFilterRegistryComponent`.
8. Construir `/studio/glass-editor` para calibrar e exportar mapas Base64 e parâmetros de rim light.
9. Implementar `[ahigGlass]` (com fallback `@supports`) e `[ahigSpotlight]` (borda Fresnel + spotlight fora do NgZone).

### Fase 4 — Componentes Core AHIG (Em 4 Ondas)
10. **Onda 1 (Atômicos):** `ahig-button` (mobile 44×44px / desktop 32–36px), `ahig-toggle`, `ahig-slider`, `ahig-segmented-control`, `ahig-progress`, `ahig-badge`.
11. **Onda 2 (Navegação/Layout Flex-First):** `ahig-navigation-bar`, `ahig-tab-bar` (`Flip`), `ahig-toolbar`, `ahig-sidebar`, `ahig-list` / `ahig-list-row`, `ahig-dock`. ✅ navigation-bar/sidebar/shell/nav-bar/toolbar/list; tab-bar pendente.
12. **Onda 3 (Overlays e Dialogs via `@angular/cdk/overlay`):** `ahig-dialog` (origem no botão gatilho), `ahig-dialog-double` (`Main` + `Aside`), `ahig-popover`, `ahig-menu`, `ahig-context-menu`, `ahig-sheet`, `ahig-action-sheet`, `ahig-alert`. ✅ dialog/double/popover/menu/context-menu/drawer/action-sheet; alert pendente.
13. **Onda 4 (Inputs e HUD):** `ahig-search-field`, `ahig-text-field`, `ahig-stepper`, `ahig-picker`, `ahig-color-well`, `ahig-toast` / `ahig-hud`. ✅ search-field/text-field/stepper/color-well/toast; picker/hud pendentes.

### Fase 5 — Auditoria SSR, Cross-Browser e GPU
14. Validar build e execução SSR (`window`/`document` isolados).
15. Validar fallback no Safari/Firefox, refração no Chromium, FPS/camadas GPU e modos `reduce-transparency` / `reduce-motion`.
