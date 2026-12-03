# AHIG UI — documentação

> **Este repositório é o código-fonte de uma biblioteca de UI Angular (AHIG), não de um produto final.**
> As telas em `src/app/demo/` (`/login`, `/showcase`, `/studio/glass-editor`) são **demonstrações/playground** de componentes. Elas não são o entregável e não devem ditar regras de produto.

## Comece por aqui

| Documento | Para quem | Conteúdo |
| :--- | :--- | :--- |
| [LIBRARY.md](LIBRARY.md) | mantenedores e arquitetos | o que é a biblioteca, escopo, API pública, versionamento, empacotamento e critérios de qualidade |
| [COMPONENT_GUIDE.md](COMPONENT_GUIDE.md) | quem adiciona componentes | regras obrigatórias, template, acessibilidade, CSS, animação, SSR, testes e checklist |
| [INTEGRATION.md](INTEGRATION.md) | sistema que vai consumir | instalação, CSS, provider, tema, SSR, suporte de browser e troubleshooting |
| [TAILWIND.md](TAILWIND.md) | quem integra com Tailwind | contrato de convivência, camadas, limitações e workarounds |
| [MOTION.md](MOTION.md) | quem mexe em animação | arquitetura GSAP/View Transitions, portabilidade e regras |
| [COMPONENTS.md](COMPONENTS.md) | todos | catálogo atual, API por componente e roadmap das próximas ondas |
| [DEMO.md](DEMO.md) | todos | o que cada rota de demo testa, matriz componente → página e o que é bug de library vs fixture |
| [INFRASTRUCTURE.md](INFRASTRUCTURE.md) | referência técnica | motor de vidro, tokens, filtros, SSR e serviços core |

## Regras inegociáveis

1. **Tudo nasce como biblioteca.** Componente novo entra em `src/app/components/ahig/<categoria>/` e é exportado pelo barrel. Telas consomem a API pública; nunca importam caminhos internos.
2. **Somente tokens `--ahig-*`.** Nada de cor literal (`#hex`, `rgb()`, `hsl()`) em estilos de componente.
3. **Prefixo `ahig-`.** Selectors, classes, `data-*`, `@keyframes` e nomes públicos começam com `ahig-`.
4. **SSR-safe por padrão.** Sem `window`/`document` cru; `DOCUMENT` injetado, `isPlatformBrowser` e `afterNextRender`.
5. **Acessibilidade é requisito de aceite**, não acabamento: foco visível, teclado, nome acessível, alvo de toque, contraste e `prefers-reduced-motion`.
6. **Nada de efeito colateral global novo.** Tokens, vidro, acessibilidade e View Transitions serão publicados em entradas CSS separadas e opt-in; nenhum componente pode estilizar `body`, `html` ou `*`.
7. **Sem Material no core.** `@angular/material` só existe na demo de fallback. Componentes AHIG usam CDK quando necessário e Material nunca.
8. **Sem Tailwind interno.** Componentes não usam classes utilitárias; o Tailwind do consumidor não escaneia `node_modules`.
9. **Sem `@angular/animations`.** Física via GSAP encapsulado; transições de rota via View Transitions.
10. **`npm run check:rules` + `npm run build` + testes verdes** são o mínimo para aceitar qualquer PR de componente.

## Ferramentas de biblioteca

| Comando | O que faz |
| :--- | :--- |
| `npm run check:rules` | valida selector/classe, OnPush, barrel, cores literais, DOM cru, Material/animations, `::ng-deep` e API pública |
| `npm run generate:component -- --name=ahig-<nome> --category=<categoria>` | cria componente + spec e registra no barrel |
| `npm run build` | build browser + SSR + prerender (também é o teste de SSR) |
| `npm run test:ci` | testes unitários (inclui o contrato da API pública) |
| `npm run verify` | `check:rules` + `build` + `test:ci` |
| `npm run check:rules -- --strict` | trata avisos como erro (gate de release) |

O script é intencionalmente sem dependências externas. Avisos atuais conhecidos: `queueMicrotask` em segmented/dialog-double e um `!important` legado no slider — ambos na dívida.

## Estado atual (resumo)

- **Aplicação/playground**: Angular 22.3, standalone, SSR + prerender, SCSS.
- **Núcleo de vidro**: tokens, presets, filtros SVG únicos, displacement maps, spotlight, elasticidade, preferências e View Transitions `push/pop/lens`.
- **Componentes implementados**: `ahig-button`, `ahig-badge`, `ahig-icon`, `ahig-progress`, `ahig-toggle`, `ahig-slider`, `ahig-segmented-control`, `ahig-text-field`, `ahig-dialog`, `ahig-dialog-double`, `ahig-card`, `ahig-empty-state`, `ahig-menu`, `ahig-split-button`, `ahig-confirm-dialog`, `ahig-toast`, `ahig-chip`/`ahig-chip-group`, `ahig-carousel`/slide, `ahig-lightbox`, `ahig-media-box`, `ahig-counter`, `[ahigScrollHide]`/`[ahigReveal]`/`[ahigTextAnimate]`, `ahig-toolbar`, `ahig-list`/`ahig-list-row`, `ahig-popover`, `ahig-context-menu`, `ahig-action-sheet`, `ahig-search-field`, `ahig-stepper`, `ahig-color-well`, `ahig-motion-level`, `ahig-glass-level` (+ services).
- **Ainda não empacotado como npm**: a extração para `ng-packagr` está especificada em [LIBRARY.md](LIBRARY.md#8-empacotamento) e será feita em etapa própria; até lá, a fonte da biblioteca vive no app demo.
- **Dívida conhecida de conformidade**: taxonomia de acessibilidade, contraste, breakpoints dos dialogs, isolamento de CSS global e `:host` vs Tailwind. Está catalogada em [COMPONENTS.md](COMPONENTS.md#7-dívida-conhecida) e deve ser tratada antes de publicar 1.0.

## Como adicionar um componente

```bash
npm run generate:component -- --name=ahig-toolbar --category=navigation
```

O gerador cria o componente padronizado e registra o export no barrel. Depois:

1. preencha a API (signals, `model`, outputs);
2. implemente estados/variantes somente com tokens;
3. adicione a demonstração em `/showcase` (a demo é obrigatória, mas não é o produto);
4. escreva/ajuste os testes;
5. rode `npm run check:rules && npm run build && npm run test:ci`;
6. atualize [COMPONENTS.md](COMPONENTS.md).

O passo a passo completo, com template e checklist, está em [COMPONENT_GUIDE.md](COMPONENT_GUIDE.md).

## Estrutura de pastas (fonte da biblioteca)

```text
src/app/
├── components/ahig/        # componentes públicos da biblioteca
│   ├── button/ badge/ icon/ progress/ toggle/ slider/ segmented-control/
│   ├── text-field/ dialog/
│   └── index.ts            # barrel público de componentes
├── core/
│   ├── glass/              # diretivas, presets, filtros, mapa, preferências, spotlight
│   ├── animations/         # motor GSAP (spring/stagger/Flip)
│   ├── router/             # View Transitions + lente
│   └── styles/             # tokens, vidro, acessibilidade, transições (SCSS)
├── demo/                   # DEMO — não faz parte da biblioteca
├── public-api.ts           # API pública consolidada (fonte da futura lib)
└── app.*                   # shell da demo

docs/                       # contratos e guias (este diretório)
scripts/check-library-rules.mjs
scripts/generate-component.mjs
```

> `demo/` e `app.*` **não** serão publicados. Ao extrair a library, apenas `components/`, `core/` e os estilos entram no pacote; a demo passa a importar de `@ahig/ui`.
