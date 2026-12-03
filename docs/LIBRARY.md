# LIBRARY — contrato da biblioteca AHIG UI

Este documento define **o que é o produto**, o que não é, quais contratos são públicos e como a biblioteca evolui. Qualquer decisão de componente deve caber aqui.

---

## 1. Identidade

- **Produto:** biblioteca de componentes Angular (design system) inspirada em Apple HIG / Liquid Glass.
- **Nome provisório do pacote:** `@ahig/ui` (a definir no empacotamento).
- **Versão atual:** `0.x` — API ainda não congelada.
- **Consumidor-alvo:** aplicações Angular (SSR ou SPA) que desejam os componentes e/ou o motor de vidro. Tailwind é opcional, mas suportado.
- **Este repositório:** fonte da biblioteca + aplicação de demonstração. A demo **não** é o produto.

## 2. Escopo

### Dentro do escopo

- Componentes standalone `ahig-*` com API por signals.
- Diretivas de material (`[ahigGlass]`, `[ahigSpotlight]`, `[ahigElastic]`).
- Motor de animação (GSAP/Flip) e transições de rota (View Transitions).
- Tokens e presets de vidro (12 superfícies AHIG).
- Ferramentas internas de calibração (`/studio/glass-editor`) que alimentam presets.
- Acessibilidade, SSR e fallback cross-browser como requisitos de aceite.

### Fora do escopo

- Regras de negócio, autenticação, backend, guardas de rota de produto.
- Layouts de tela prontos. `/login`, `/showcase` e `/studio/glass-editor` são fixtures de teste (ver [DEMO.md](DEMO.md)).
- Tema Material próprio: Material é **fallback temporário** e não deve ser dependência do core.
- Ícones proprietários de terceiros, fontes proprietárias, assets de marca.
- Suporte a navegadores fora da matriz declarada em [INTEGRATION.md](INTEGRATION.md#8-browser-support).

## 3. Princípios de API

1. **Standalone + OnPush** em todo componente.
2. **Signals primeiro:** `input()`, `model()`, `output()`, `computed()`, `viewChild()`. `@Input`/`@Output`/`@ViewChild` decorators são legado e não entram em código novo.
3. **Sem lógica de aplicação:** componente não faz HTTP, não navega por conta própria, não conhece rotas de negócio. Navegação é responsabilidade do consumidor (por isso `routerLink` em host de componente é proibido — ver dívida).
4. **Booleanos** usam `booleanAttribute` (`icon`, `fullWidth`, `loading`, `disabled`…).
5. **Dois sentidos** usam `model()` (`checked`, `value`, `asideOpen`).
6. **Eventos** expõem nome de intenção (`pressed`, `closed`), não detalhes de DOM.
7. **Formulários** implementam `ControlValueAccessor` quando aplicável (text-field, slider, toggle, segmented).
8. **Nada de vazar detalhes internos:** classes/tokens internos não são contrato público, exceto `--ahig-*` e seletores documentados.

## 4. Entradas de pacote (target)

A extração para `ng-packagr` deve produzir entry points separados, para que o consumidor pague apenas pelo que usa:

```text
@ahig/ui                 → componentes core + tipos comuns
@ahig/ui/glass           → [ahigGlass], presets, displacement maps, registry
@ahig/ui/motion          → GsapPresetsService, [ahigElastic], [ahigSpotlight] + CSS
@ahig/ui/dialog          → AhigDialogService + shells (peer @angular/cdk)
@ahig/ui/router          → AhigViewTransitionService + lente (peer @angular/router)
@ahig/ui/styles/tokens.css
@ahig/ui/styles/glass.css
@ahig/ui/styles/spotlight.css
@ahig/ui/styles/a11y.css               (opt-in)
@ahig/ui/styles/view-transitions.css   (opt-in)
@ahig/ui/styles/material-bridge.css    (opt-in)
```

Regras:

- `@ahig/ui` **não** importa Material.
- GSAP é `peerDependency` (evita duplicar a lib no bundle do consumidor).
- `@angular/cdk` só é exigido por `@ahig/ui/dialog`.
- CSS global é opt-in e separado; nenhum componente importa CSS global por conta própria.

## 5. Contratos de runtime

### 5.1 Hoje (fonte no app demo)

| Contrato | Estado atual |
| :--- | :--- |
| CSS | importar `src/app/core/styles/_index.scss` (tudo junto) + reset demo. **Não é o formato final.** |
| Filtros SVG | montar `<ahig-glass-filter-registry />` **uma vez** no root |
| Preferências | `GlassPreferencesService` (root) — escreve `data-*` no `<html>` |
| Provider | não existe; serviços são `providedIn: 'root'` |
| Tema | `data-theme` no `<html>` (colide com convenções do host) |

### 5.2 Target (antes de 1.0)

```ts
provideAhig({
  root: document.documentElement,       // ou elemento do microfrontend
  attributePrefix: 'ahig',             // data-ahig-theme, data-ahig-reduce-motion…
  filterPrefix: 'ahig-glass-',
  materialBridge: false,               // opt-in
  a11y: 'scoped',                      // 'scoped' | 'global' | false
  viewTransitions: 'opt-in',
  persistenceKey: 'ahig.preferences.v1',
});
```

- `provideAhig()` deve garantir o registry de filtros (ou documentar a montagem única de forma inequívoca).
- `GlassPreferencesService` deve aceitar `root` e prefixo de atributos.
- O bridge do Material (`--mat-sys-*`) só se aplica sob `[data-ahig-material]` (não em `:root`).
- Regras globais de acessibilidade (`*` em reduce-motion) só se aplicam sob `.ahig-root`/`[data-ahig]`, salvo opt-in explícito.

## 6. Naming e versionamento

- Selector: `ahig-<nome>`; classe: `Ahig<Nome>Component`; arquivo: `ahig-<nome>.component.ts`.
- Inputs em inglês, `camelCase`, sem prefixo `ahig` (o contexto do componente já é AHIG); exceção histórica: diretivas usam `ahigGlass`, `ahigSpotlight`, `ahigElastic`.
- CSS: classes BEM `ahig-<componente>__<parte>` e `--ahig-<componente>-*` para variáveis internas quando necessário.
- **Semver:**
  - `0.x` — breaking changes permitidas entre minors, sempre com nota em `COMPONENTS.md`.
  - `1.0` — congelamento de API; `deprecated` por no mínimo 1 minor antes de remover.
  - Tokens `--ahig-*` são API pública; renomear exige aliases temporários.

## 7. Critérios de qualidade (gate)

Um componente só é considerado “biblioteca” quando:

- [ ] `npm run check:rules` passa.
- [ ] `npm run build` passa sem warnings novos.
- [ ] `npm run test:ci` passa; existe teste do componente (render + API + teclado).
- [ ] axe sem violação `serious`/`critical` no novo componente.
- [ ] Foco visível, teclado completo, nome acessível e alvo de toque conforme [COMPONENT_GUIDE.md](COMPONENT_GUIDE.md).
- [ ] Funciona nas 4 combinações: claro/escuro × normal/reduced-motion; `reduced-transparency` quando usa vidro.
- [ ] Demonstração no `/showcase` cobre variantes e estados.
- [ ] API documentada em [COMPONENTS.md](COMPONENTS.md).
- [ ] Sem cor literal, sem `!important` novo, sem seletor global, sem Material no core.

## 8. Empacotamento

A extração física ainda não foi feita. O caminho acordado:

1. Criar `projects/ahig` (`ng generate library`) com `ng-packagr`.
2. Mover `src/app/components/ahig`, `src/app/core/{glass,animations,router,styles}` para `projects/ahig/src/lib/...`.
3. Criar `projects/ahig/src/public-api.ts` reexportando o equivalente a `src/app/public-api.ts`.
4. Ajustar imports da demo para `@ahig/ui` (via `tsconfig` paths no workspace).
5. Configurar `assets` do `ng-packagr` para os `.scss`; publicar CSS compilado nas entradas `styles/*`.
6. Declarar `peerDependencies` (`@angular/*`, `rxjs`; `@angular/cdk` opcional; `gsap` peer) e `sideEffects` para CSS.
7. Criar matriz de testes de consumo: Angular 22 + Tailwind v4; Tailwind v3; sem reset; SSR.
8. Só então publicar `0.1.0`.

Enquanto isso, `src/app/public-api.ts` é a **fonte única** do que será exportado. Componente novo entra no barrel e, automaticamente, na API pública.

## 9. Decisões arquiteturais

| Decisão | Motivo |
| :--- | :--- |
| Telas são demo | evitam acoplar API a fluxos de produto e permitem trocar o playground |
| GSAP como motor principal | física/Flip maduros; sem `@angular/animations` |
| View Transitions nativas | snapshots na GPU, sem filtros animados; roteamento do Angular |
| Material apenas como fallback | reduz acoplamento; Material fica fora do core |
| Tokens AHIG como fonte da verdade | independência de MD3/Tailwind |
| Tailwind opcional, não obrigatório | consumidores com Bootstrap/reset próprio devem funcionar |
| Biblioteca primeiro, app depois | a demo valida, mas não define contratos |

## 10. Dívida conhecida (bloqueia 1.0, não bloqueia novos componentes)

- Isolamento global de CSS (Material bridge em `:root`, a11y global, View Transitions global).
- `data-theme` genérico e escrita no `<html>`.
- `[ahigGlass]`/`:host` bloqueando utilitários Tailwind e sem camada.
- Dependência implícita de reset (`box-sizing`, fonte de controles).
- Acessibilidade: foco do slider, teclado do segmented, nome do progress, alvos < 44 px, contraste.
- Breakpoints dos dialogs medindo a própria largura; layout `Main + Aside` inalcançável.
- Animações com `queueMicrotask` (segmented/Aside) e `will-change` em `kill()`.
- Ausência de testes de hidratação/consumo e de lint.

O detalhamento e os links de código estão em [COMPONENTS.md](COMPONENTS.md#7-dívida-conhecida).
