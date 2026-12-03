# DEMO — páginas de teste da biblioteca

As rotas `/login`, `/showcase` e `/studio/glass-editor` **não são telas de produto**. Elas existem para exercitar os componentes, diretivas e o motor de vidro durante o desenvolvimento da biblioteca. Não devem ser copiadas para o sistema hospedeiro nem usadas como referência de fluxo de negócio.

O código vive em `src/app/demo/`, não é exportado por `src/app/public-api.ts` e não entra no pacote da library.

---

## 1. Papel de cada rota

| Rota | Pasta | Papel | Metadados |
| :--- | :--- | :--- | :--- |
| `/login` | `src/app/demo/login/` | **Fixture de componentes**: formulário reativo, dialog de recuperação, toggle, segmented, progress, vidro, spotlight, elasticidade e responsividade | `data.demo = true` |
| `/showcase` | `src/app/demo/showcase/` | **Catálogo visual/manual**: variantes e estados de todos os componentes, incluindo o fallback Material 3 | `data.demo = true` |
| `/studio/glass-editor` | `src/app/demo/glass-editor/` | **Ferramenta interna** de calibração de displacement map, presets e export Base64/JSON | `data.demo = true`, `data.internal = true` |

Route config: [app.routes.ts](../src/app/app.routes.ts).

---

## 2. Matriz componente → página

| Componente/diretiva | `/login` | `/showcase` | `/studio` |
| :--- | :---: | :---: | :---: |
| `ahig-button` | ✅ | ✅ | ✅ |
| `ahig-badge` | ✅ | ✅ | ✅ |
| `ahig-icon` | ✅ | ✅ | ✅ |
| `ahig-progress` | ✅ (login em andamento) | ✅ (linear + circular) | — |
| `ahig-toggle` | ✅ (manter conectado) | ✅ | ✅ (reduce/transparency/spotlight) |
| `ahig-slider` | — | ✅ | ✅ (9 controles) |
| `ahig-segmented-control` | ✅ (método de auth) | ✅ (filtro de categorias) | ✅ (wallpaper, geometria, curvatura) |
| `ahig-text-field` | ✅ (e-mail/senha) | ✅ (busca demo) | — |
| `ahig-card` | — | ✅ (4 variantes + slots) | — |
| `ahig-empty-state` | — | ✅ (normal + compact) | — |
| `ahig-menu` / `ahig-menu-item` | — | ✅ (Overlays) | — |
| `ahig-split-button` | — | ✅ (Overlays) | — |
| `ahig-confirm-dialog` | — | ✅ (Overlays) | — |
| `ahig-toast` | — | ✅ (Overlays, container global) | — |
| `ahig-chip` / `ahig-chip-group` | — | ✅ (Overlays) | — |
| `ahig-carousel` / `ahig-carousel-slide` | — | ✅ (Mídia) | — |
| `ahig-lightbox` | — | ✅ (Mídia) | — |
| `ahig-media-box` | — | ✅ (Mídia) | — |
| `ahig-counter` | — | ✅ (Mídia) | — |
| `[ahigScrollHide]` / `[ahigReveal]` / `[ahigTextAnimate]` | — | ✅ (Mídia) | — |
| `ahig-toolbar` / `ahig-list` / `ahig-list-row` | — | ✅ (Avançados) | — |
| `ahig-popover` / `ahig-context-menu` | — | ✅ (Avançados) | — |
| `ahig-action-sheet` | — | ✅ (Avançados) | — |
| `ahig-search-field` / `ahig-stepper` / `ahig-color-well` | — | ✅ (Avançados) | — |
| `ahig-dialog` / `AhigDialogService` | ✅ (recuperação) | ✅ (single + double) | — |
| `[ahigGlass]` | ✅ | ✅ | ✅ |
| `[ahigSpotlight]` | ✅ | ✅ | ✅ |
| `[ahigElastic]` | ✅ | ✅ | ✅ |
| View Transitions/lente | ✅ login↔showcase | ✅ | ✅ |
| CdkDrag | — | ✅ (dialog) | ✅ (card de preview) |
| Material 3 (fallback) | — | ✅ (card dedicado) | — |

---

## 3. O que cada página valida

### `/login`

- Formulário com `ControlValueAccessor` (`ahig-text-field`, `ahig-toggle`).
- Erros/estados de campo (binding de `error`), foco e teclado.
- `ahig-segmented-control` alternando layouts de autenticação.
- `ahig-dialog` ancorado no botão, com trap/restauração de foco.
- `ahig-progress` durante o envio.
- Material de vidro sobre fundo com gradiente/orbs; spotlight e elasticidade.
- Layout responsivo (390 px) e dark/light.

### `/showcase`

- Catálogo visual de todas as variantes (button, badge, field, toggle, slider, progress, dialogs, card, empty state).
- Overlays/feedback: menu, split button, confirm dialog, toast e chips (single/multiple/none).
- Mídia/micro-interações: carousel com autoplay/pausa, lightbox com zoom, media box, counter e diretivas de scroll/reveal.
- Avançados: toolbar/list, popover/context menu, action sheet, search field, stepper e color well.
- Header: **Grau de vidro** e **Grau de movimento** (dropdown + slider de 3 paradas).
- Fallback Material 3 e a ponte `--ahig-* → --mat-sys-*`.
- Filtro de categorias e grid Flex-First.
- Dialogs single/double e retorno do resultado para a página.
- Estados de loading, disabled e reduzido.

### `/studio/glass-editor`

- Calibração ao vivo de geometria, curvatura, bevel, edge softness, ruído, blur, saturação, tint, rim e aberração.
- Graus de vidro e movimento do sistema também no painel de acessibilidade do Studio.
- Preview do Studio mostra o espécime do componente selecionado (botão, campo, card, sidebar, mídia etc.) e força refração completa no nível Seletivo para calibrar o efeito.
- Geração do displacement map + cópia Base64/JSON.
- Filtro SVG local (`ahig-studio-live-filter`) para preview em tempo real.
- **“Aplicar ao sistema”**: publica o preset no `GlassPresetOverridesService`, atualiza o registry SVG e todos os `[ahigGlass]` por ID, e persiste em `localStorage`.
- **“Remover do sistema”**: volta o preset ao valor base e restaura o preview local ao preset base.
- Ao recarregar, o preset aplicado é restaurado no registry, nos componentes e nos controles do Studio.
- Preview com CdkDrag, spotlight, elasticidade e redução de movimento.
- Não é uma tela de usuário final; é ferramenta de manutenção da library.

---

## 4. O que conta como bug da biblioteca

| Achado na demo | Pertence à library? |
| :--- | :--- |
| Componente não recebe foco/teclado | ✅ sim |
| Contraste/alvo de toque abaixo de AA/44 px | ✅ sim |
| Dialog que não abre/fecha, foco preso, breakpoint errado | ✅ sim |
| Componente não aceita `hidden`/utilitário Tailwind | ✅ sim (isolamento CSS) |
| Animação não roda em zoneless | ✅ sim |
| Formulário de login sem validação, sem backend, sem guard | ❌ não — fixture |
| Copy/SEO/analytics das telas | ❌ não — fixture |
| Busca do showcase que não filtra | ❌ não — vitrine |
| `routerLink` no host do botão | ⚠️ a demo usa; o problema de API é do `ahig-button` |

Ao corrigir um bug de componente, ajuste a demo apenas para continuar exercitando o caso. Ao corrigir um bug de fixture, não adicione regra de produto.

---

## 5. Como usar no desenvolvimento

Checklist manual antes de considerar um componente pronto:

1. `/showcase` no desktop e em 390 px, claro e escuro.
2. Com `prefers-reduced-motion` e `prefers-reduced-transparency`.
3. Navegação `/login` ↔ `/showcase` ↔ `/studio` (View Transition + foco).
4. Teclado: Tab, Enter/Espaço, setas, `Esc` nos overlays.
5. Leitor de tela (VoiceOver/NVDA): nome, estado e mensagens.
6. `/studio`: alterar parâmetros e copiar Base64/JSON.
7. `npm run verify` antes de abrir PR.

> As páginas carregam o selo `<ahig-demo-badge>` (componente demo-only em `src/app/demo/shared/`) para evitar confusão com produto.

---

## 6. Quando extrair a library

`src/app/demo/` **não** entra no pacote. A extração deve manter `src/app/app.*` apenas como shell mínimo da demo, importando `@ahig/ui`. Os metadados `data.demo`/`data.internal` servem para testes, analytics e para um build público decidir ocultar a ferramenta interna (ex.: filtrar rotas com `data.internal`).

Itens que **não** devem ser publicados: `demo/`, `app.*`, `styles.scss` (reset demo), `main*.ts`, `server.ts`, `angular.json`.
