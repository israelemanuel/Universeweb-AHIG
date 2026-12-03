# Passos de Migração — Componentes `site-clientes/core` para o Design System AHIG

Este documento define a ordem, o mapeamento e os critérios técnicos para criar os componentes da biblioteca **AHIG UI** (`src/app/components/ahig/`) a partir do inventário encontrado em `/Users/macbook/universeweb/universeweb-cms/site-clientes/src/app/core/`, respeitando integralmente o contrato de [COMPONENT_GUIDE.md](COMPONENT_GUIDE.md), [LIBRARY.md](LIBRARY.md) e [MOTION.md](MOTION.md).

---

## 1. Regras de conversão (`uw-*` → `ahig-*`)

Ao portar qualquer componente do `site-clientes`, aplique estas conversões obrigatórias antes de abrir PR:

1. **Zero Tailwind interno:** substituir todas as classes utilitárias (`flex`, `px-*`, `rounded-*`, `text-on-surface`) por CSS encapsulado com tokens `--ahig-*` e layout Flex-First.
2. **Zero `@angular/material`:** trocar eventuais dependências Material por `@angular/cdk` (Overlay, A11y, DragDrop) ou HTML nativo semântico.
3. **Zero `@angular/animations`:** substituir triggers legados (`uwFade`, `uwEmptyStateReveal`, `uwKpiCharge`, etc.) por `GsapPresetsService` dentro de `gsap.context()` com `revert()` no `DestroyRef`.
4. **Signals modernos:** trocar `@Input()`, `@Output()`, `@ViewChild()` por `input()`, `input.required()`, `model()`, `output()`, `viewChild()` e booleanos com `booleanAttribute`.
5. **Sem navegação acoplada:** remover `routerLink` / `Router` de componentes da biblioteca (o consumidor envolve ou trata `(pressed)`).
6. **SSR & Acessibilidade:** usar `DOCUMENT` + `isPlatformBrowser` + `afterNextRender`; nunca esconder HTML SSR com `opacity: 0`; garantir foco visível, teclado completo, contraste ≥ AA, alvos ≥ `var(--ahig-touch-target)` (`44px` em `pointer: coarse`), `reduceMotion` e `reduceTransparency`.
7. **Sem textos fixos de produto:** expor `label`, `placeholder`, `ariaLabel` e mensagens via inputs para permitir i18n no consumidor.

---

## 2. Triagem do inventário `site-clientes/src/app/core`

### 2.1 Já existentes no AHIG (não recriar — apenas evoluir)

| Origem (`site-clientes`) | Equivalente atual no AHIG | Ação recomendada |
| :--- | :--- | :--- |
| `uw-button` | `ahig-button` ([COMPONENTS.md](COMPONENTS.md#ahig-button)) | Já implementado; corrigir dívida de `routerLink` no demo |
| `uw-badge` | `ahig-badge` ([COMPONENTS.md](COMPONENTS.md#ahig-badge)) | Já implementado |
| `uw-icon` | `ahig-icon` ([COMPONENTS.md](COMPONENTS.md#ahig-icon)) | Expandir catálogo de SVGs conforme novas ondas exigirem |
| `uw-slide-toggle` | `ahig-toggle` ([COMPONENTS.md](COMPONENTS.md#ahig-toggle)) | Já implementado |
| `uw-form-field` + `input[uwInput]` | `ahig-text-field` ([COMPONENTS.md](COMPONENTS.md#ahig-text-field)) | Avaliar suporte a slots genéricos `[ahigPrefix]`/`[ahigSuffix]` se necessário |
| `uw-tab-switch` | `ahig-segmented-control` ([COMPONENTS.md](COMPONENTS.md#ahig-segmented-control)) | Corrigir dívida de roving tabindex/setas e timing `afterNextRender` |
| `uw-dialog` + `DialogService` | `ahig-dialog` + `ahig-dialog-double` + `AhigDialogService` | Corrigir dívida de breakpoints do `Main + Aside` e `disableClose` |
| `animations/*` (`animations.ts`, `motion-origin.service.ts`) | `GsapPresetsService`, `dialog-motion.helper.ts`, `AhigViewTransitionService` | Motor já portado para GSAP + View Transitions |

### 2.2 Fora do escopo da biblioteca `@ahig/ui` (ficam no app consumidor)

Estes itens pertencem a regras de negócio/CMS do `site-clientes` e **não** devem ser criados em `src/app/components/ahig/`:

- `dev-plan-switcher` (RBAC, papéis e planos do tenant)
- `upgrade-cta` / `plan-upgrade-host` (gating comercial de assinatura)
- `cart-drawer` (e-commerce / checkout WhatsApp)
- `chatbot-overlay` (assistente de IA do produto)
- `image-studio` (editor de mídia acoplado ao CMS)
- `templates/*`, `guards/*`, `mocks/*`, `models/*`, `services/*` de negócio e `utils/seo-evaluator.ts`

---

## 3. Passos de implementação (ordem recomendada)

### Passo 0 — Pré-requisitos de base (desbloqueio das ondas)

Antes (ou junto) do primeiro componente novo, resolver os itens base catalogados em [COMPONENTS.md](COMPONENTS.md#7-dívida-conhecida):

1. **Ajustar tokens de contraste AA** em `_tokens.scss` (especialmente rótulos secundários/placeholders sobre vidro e sólido).
2. **Garantir SVG icons necessários** em `ahig-icon`: `chevron-down`, `chevron-right`, `chevron-left`, `check`, `minus`, `calendar`, `search`, `menu`, `x`, `alert-circle`, `info`, `check-circle`.
3. **Criar helper compartilhado de CVA (opcional)** para evitar duplicação entre os novos controles de formulário (`ControlValueAccessor` + `model()`).
4. **Padronizar criação pelo gerador oficial:**
   ```bash
   npm run generate:component -- --name=ahig-<nome> --category=<categoria>
   ```

---

### Passo 1 — Superfícies estruturais e exibição de dados

Objetivo: fornecer os blocos base de composição visual antes dos containers complexos.

| Ordem | Origem (`uw-*`) | Destino AHIG | Categoria | Preset de vidro | Notas de adaptação AHIG |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1.1 | `uw-card` (`header`, `content`, `footer`) | `ahig-card` | `card` | `surface-card` | Slots via diretivas/atributos `[ahigCardHeader]`, `[ahigCardFooter]`; variantes `surface` (vidro), `elevated`, `outlined`; hover opcional com `[ahigElastic]`. |
| 1.2 | `uw-empty-state` | `ahig-empty-state` | `feedback` | `surface-card` | Ícone, título, descrição e slot de ação; trocar `@uwEmptyStateReveal` por `GsapPresetsService.stagger` no `afterNextRender` sem `opacity: 0` no SSR. |
| 1.3 | `uw-accordion` / `uw-accordion-item` | `ahig-accordion` | `disclosure` | `surface-card` | `multi = input(false, { transform: booleanAttribute })`; `aria-expanded`, `aria-controls`, navegação por setas/Home/End; animar abertura sem reflow caro (ou `grid-template-rows` + opacidade). |
| 1.4 | `uw-kpi-tile` | `ahig-kpi-tile` | `data-display` | `surface-card` | Compõe `ahig-card`, `ahig-badge`, `ahig-icon`; cores de breakdown/doughnut via tokens `--ahig-*` (sem hex literal); trocar `uwKpiCharge` por `GsapPresetsService`. |

---

### Passo 2 — Controles de formulário faltantes

Objetivo: completar a paridade de formulários reativos (`ReactiveFormsModule` + `ControlValueAccessor` + `model()`).

| Ordem | Origem (`uw-*`) | Destino AHIG | Categoria | Preset de vidro | Notas de adaptação AHIG |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 2.1 | `uw-textarea` | `ahig-textarea` | `textarea` | `surface-input` | `rows`, `maxLength`, auto-resize opcional via CSS (`field-sizing: content` com fallback), CVA + `error`/`hint` com `role="alert"`. |
| 2.2 | `uw-checkbox` | `ahig-checkbox` | `checkbox` | `surface-input` + `control-thumb` | Estados `checked` (`model<boolean>`) e `indeterminate`; alvo `var(--ahig-touch-target)` (`44px`) em `pointer: coarse`; foco visível no indicador visual. |
| 2.3 | `uw-radio` / `uw-radio-group` | `ahig-radio` / `ahig-radio-group` | `radio` | `surface-input` + `control-thumb` | `role="radiogroup"`, roving tabindex + setas Up/Down/Left/Right, CVA no grupo. |
| 2.4 | `uw-select` / `uw-option` | `ahig-select` / `ahig-option` | `select` | `surface-input` + `surface-popover` | Dropdown via `@angular/cdk/overlay`; busca interna opcional; `role="listbox"`/`option`, `Esc`, setas, foco restaurado no gatilho. |
| 2.5 | `uw-autocomplete` | `ahig-autocomplete` | `autocomplete` | `surface-input` + `surface-popover` | `role="combobox"`, `aria-expanded`, `aria-activedescendant`, `displayWith`, filtro local/assíncrono via `queryChange`, CDK Overlay. |
| 2.6 | `uw-calendar` + `uw-date-picker` | `ahig-calendar` + `ahig-date-picker` | `calendar` | `surface-popover` | **Desacoplar** de `pages/painel-adm/pages/schedule/schedule.date-utils.ts`; usar `Intl.DateTimeFormat` e locale configurável por input; grade de datas navegável por setas. |
| 2.7 | `input[uwMask]` + `mask.util.ts` | `[ahigMask]` (opcional) | `input` | — | Diretiva utilitária SSR-safe para `phone`, `cpf_cnpj`, `cep`; manter lógica de formatação pura em helper TS. |

---

### Passo 3 — Navegação, layout e shell (inclui integração com transição `lens`)

Objetivo: estruturar telas completas em AHIG e habilitar transições espaciais a partir de um `aside` / barra lateral.

| Ordem | Origem (`uw-*`) | Destino AHIG | Categoria | Preset de vidro | Notas de adaptação AHIG |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 3.1 | `uw-nav-bar` / `uw-app-bar` | `ahig-navigation-bar` | `navigation` | `surface-bar` / `surface-capsule` | Slots para marca (`[ahigNavBrand]`), links e ações; modo `sticky`/`floating`; sem `routerLink` interno. |
| 3.2 | `uw-sidebar` + `uw-shell` | `ahig-sidebar` + `ahig-shell` | `layout` | `surface-sidebar` | `<aside>` colapsável, suporte a drawer em viewport estreita (via container/media query), pronto para integrar `AhigViewTransitionService.setOriginFromElement(el)` nos cliques do menu lateral para disparar a transição `lens` da posição do item. |
| 3.3 | `uw-page-header` + `uw-content-area` | `ahig-page-header` + `ahig-container` | `layout` | — | Cabeçalho (`eyebrow`, título, subtítulo, slot de ações) e contêiner responsivo Flex-First com `maxWidth` semântico via CSS vars. |
| 3.4 | `uw-tabs` / `uw-tab` | `ahig-tabs` / `ahig-tab` | `tabs` | `surface-capsule` + `surface-card` | `role="tablist"`, `role="tab"`, `role="tabpanel"`, roving tabindex + setas, indicador animado via `GsapPresetsService.flipFrom` após `afterNextRender`. |
| 3.5 | `uw-drawer` | `ahig-drawer` | `drawer` | `surface-sheet` | Painel lateral (`left` \| `right` \| `bottom`) sobre `@angular/cdk/overlay`; focus trap, `aria-modal="true"`, `Esc`, entrada/saída em `translate3d` na GPU. |

---

### Passo 4 — Overlays, menus, confirmações e feedback

> **Status:** concluído — `ahig-menu`/item/trigger, `ahig-split-button`, `ahig-confirm-dialog` + service, `ahig-toast` + service e `ahig-chip`/`ahig-chip-group` entregues, com demo no Bento Grid e testes.

Objetivo: completar os fluxos de interação contextuais e notificações globais.

| Ordem | Origem (`uw-*`) | Destino AHIG | Categoria | Preset de vidro | Notas de adaptação AHIG |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 4.1 | `uw-menu` + `[uwMenuTriggerFor]` | `ahig-menu` + `[ahigMenuTriggerFor]` | `menu` | `surface-popover` | CDK Overlay + `Menu` A11y (`role="menu"`, `menuitem`, setas, `Esc`, retorno de foco ao gatilho). |
| 4.2 | `uw-split-button` | `ahig-split-button` | `button` | `button-pill` + `surface-popover` | Compõe `ahig-button` (ação primária + botão gatilho) e `ahig-menu` para opções secundárias. |
| 4.3 | `uw-confirm-dialog` + `ConfirmDialogService` | `ahig-confirm-dialog` + `AhigConfirmDialogService` | `dialog` | `surface-modal` | Wrapper de conveniência sobre `AhigDialogService.open()` retornando `Promise<boolean>`; suportar `tone: 'default' \| 'destructive'`. |
| 4.4 | `uw-toast-container` + `ToastService` | `ahig-toast` + `AhigToastService` | `toast` | `surface-capsule` | `role="status"` / `aria-live="polite"`, empilhamento Flex-First, auto-dismiss com limpeza de timer no `DestroyRef`, entrada/saída com `GsapPresetsService`. |
| 4.5 | `uw-chip` + `uw-chip-group` | `ahig-chip` + `ahig-chip-group` | `chip` | `button-pill` / `surface-capsule` | Seleção `single` \| `multiple` \| `none`, `removable`, `count`, rolagem horizontal touch com `44px` mínimo, CVA + `model()`. |

---

### Passo 5 — Mídia, micro-interações e diretivas utilitárias

> **Status:** concluído — `ahig-carousel`/slide, `ahig-lightbox`, `ahig-media-box`, `ahig-counter`, `[ahigScrollHide]`, `[ahigReveal]` e `[ahigTextAnimate]` entregues com demo em Mídia e testes.

Objetivo: portar componentes ricos e diretivas auxiliares garantindo segurança de SSR e acessibilidade WCAG.

| Ordem | Origem (`uw-*`) | Destino AHIG | Categoria | Preset de vidro | Notas de adaptação AHIG |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 5.1 | `uw-carousel` + `uw-carousel-navigation` | `ahig-carousel` | `carousel` | `surface-card` + `button-icon` | Suporte touch/setas + `GsapPresetsService`; **obrigatório botão visível de Pausar/Reproduzir** quando `autoplay` > 5s (WCAG 2.2.2) e respeito a `reduceMotion`. |
| 5.2 | `uw-lightbox` | `ahig-lightbox` | `lightbox` | `surface-modal` + `button-icon` | CDK Overlay fullscreen, trap de foco, `Esc`, setas prev/next, zoom em GPU (`scale3d`/`translate3d`). |
| 5.3 | `uw-quick-media-box` | `ahig-media-box` | `media` | `surface-card` | `aspect-ratio` CSS nativo, controle acessível de play/pause e mute. |
| 5.4 | `uw-digit-roll` (`counter`) | `ahig-counter` | `data-display` | — | Rolagem vertical com `translate3d` na GPU; sob `reduceMotion`, exibe o dígito final direto sem rolagem. |
| 5.5 | `[uwScrollHide]` | `[ahigScrollHide]` | `core/animations` ou `navigation` | — | Listener `scroll` fora da `NgZone` + `isPlatformBrowser`; oculta apenas com `translate3d` (nunca `top`/`height`). |
| 5.6 | `[uwGsapReveal]` + `[appTextAnimate]` | `[ahigReveal]` / `[ahigTextAnimate]` | `core/animations` | — | Usar `GsapPresetsService` + `IntersectionObserver` em `afterNextRender`; **proibido ocultar conteúdo no HTML SSR** (`opacity: 0` inicial quebra hidratação/SEO). |
| 5.7 | `[uwDrag]` / `[uwDrop]` | Avaliar `@angular/cdk/drag-drop` | — | — | Preferir CDK `DragDrop` nativo (já usado no app) em vez de reimplementar diretiva própria, expondo apenas classes/tokens visuais AHIG se necessário. |

---

## 4. Checklist padrão para cada novo componente

Execute esta sequência para **cada** componente criado nos passos 1 a 5:

1. Gerar o esqueleto:
   ```bash
   npm run generate:component -- --name=ahig-<nome> --category=<categoria>
   ```
2. Implementar template semântico, sinais (`input`/`model`/`output`), CSS só com `--ahig-*` e física via `GsapPresetsService` (ou View Transitions).
3. Validar acessibilidade (teclado completo, ARIA, contraste AA, alvo 44px em touch, `reduceMotion` e `reduceTransparency`).
4. Adicionar seção de demonstração em `src/app/demo/showcase/showcase-page.ts`.
5. Escrever testes unitários em `ahig-<nome>.component.spec.ts` (render, inputs/outputs, teclado, ARIA, CVA quando aplicável, `reduceMotion`).
6. Atualizar o catálogo em [COMPONENTS.md](COMPONENTS.md).
7. Rodar a verificação completa da biblioteca:
   ```bash
   npm run verify
   ```
   *(Executa `npm run check:rules`, `npm run build` com prerender SSR e `npm run test:ci`.)*
