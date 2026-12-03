# TAILWIND — contrato de convivência

O AHIG é **agnóstico de CSS framework**. Tailwind é suportado, mas o design system não pode depender dele nem brigar com ele. Este documento separa o que já está garantido do que ainda é dívida.

---

## 1. Resumo executivo

- Tailwind pode ser usado no app hospedeiro, mas **não dentro dos componentes AHIG** (sem `@apply`, sem classes utilitárias no template). Isso é intencional: o Tailwind do consumidor não escaneia `node_modules`, então classes utilitárias dentro da biblioteca não seriam geradas.
- Tailwind **não substitui** os tokens AHIG. Utilitários controlam layout do consumidor; tokens controlam o visual do componente.
- Hoje, por o CSS global do AHIG ser **unlayered**, utilitários Tailwind **perdem** para `[ahigGlass]`, `[ahigSpotlight]` e para `:host` dos componentes. Isso está medido abaixo e é a principal correção de empacotamento.
- Componentes AHIG não devem ser alvo de utilitários que duplicam o material (`bg-*`, `border-*`, `rounded-*`, `shadow-*`, `backdrop-*`). Para variar o vidro, use inputs/tokens do AHIG.

---

## 2. O que foi testado (Tailwind v4)

Ambiente: demo em Chrome headless 1280×900, Tailwind v4 (browser build oficial) injetado depois da aplicação.

| Cenário | Resultado observado |
| :--- | :--- |
| `hidden` em `<ahig-button>` / `<ahig-badge>` | ❌ não esconde; display computado permanece `flex` |
| `hidden` em `<div>` comum | ✅ esconde (`display: none`) |
| `bg-red-500 rounded-none border-4 border-red-500 shadow-none` em elemento com `ahigGlass` | ❌ nenhum efeito: fundo, raio 28 px, borda 1 px e sombra permanecem |
| `p-8` / `m-4` no host `<ahig-button>` | ✅ aplicam |
| Preflight do Tailwind apenas | ✅ não quebra o visual existente |
| Fonte/`box-sizing` do botão | ✅ fornecidos pelo Preflight (o pacote **não** fornece sozinho) |

**Causa:** o Tailwind v4 coloca base/utilitários em `@layer theme, base, components, utilities`. O CSS global do AHIG é **não-camado**. Na cascata, regra não-camada vence qualquer camada, independentemente de especificidade. O `:host` dos componentes Angular também é não-camado.

No Tailwind v3 (sem layers), o resultado depende da ordem de injeção e da especificidade; também não é confiável. A regra vale para ambos: **não conte com utilitários para sobrescrever o vidro ou o display do host**.

---

## 3. Contrato para o sistema que integra

### 3.1 Ordem e camadas (target)

Quando o pacote for publicado, importe o CSS do AHIG **antes** do Tailwind e declare a ordem desejada:

```css
/* styles.css do app hospedeiro */
@layer ahig, theme, base, components, utilities;

@import "@ahig/ui/styles/tokens.css" layer(ahig);
@import "@ahig/ui/styles/glass.css" layer(ahig);
@import "@ahig/ui/styles/spotlight.css" layer(ahig);
@import "tailwindcss";
```

Com isso, utilitários (`@layer utilities`) podem sobrescrever o AHIG (`@layer ahig`). Sem layer, a única forma de sobrescrever é `!` important ou custom properties.

> Enquanto a library não existe, o equivalente é importar `src/app/core/styles/_index.scss` **antes** do Tailwind e aceitar que as regras atuais ainda são unlayered.

### 3.2 O que pode ser feito com utilitários

| Uso | Permitido? |
| :--- | :--- |
| Layout ao redor (`flex`, `grid`, `gap`, `p-*`, `m-*`, `w-*` no wrapper) | ✅ |
| `hidden`/`flex`/`block` **no host** de componente AHIG | ❌ hoje (ver workaround) |
| `p-*`/`m-*` no host | ✅ |
| `bg-*`, `rounded-*`, `border-*`, `shadow-*` em elemento com `ahigGlass` | ❌ hoje; use tokens/inputs |
| `scale-*`/`translate-*`/`rotate-*` em elemento animado por `[ahigElastic]`/GSAP | ⚠️ evite; use wrapper |
| Cores de texto do conteúdo projetado | ⚠️ pode; valide contraste sobre o vidro |

### 3.3 Workarounds atuais para `hidden` no host

1. Preferir `@if`/`*ngIf` para não renderizar.
2. Usar o atributo `[hidden]` (o pacote deve fornecer `:host([hidden]) { display: none; }`; parte dos componentes atuais ainda não tem).
3. Usar o important do Tailwind: `hidden!` (v4) ou `!hidden` (v3).
4. Envolver em `<div class="hidden">` e deixar o componente dentro.

Esses workarounds existem **até** a regra de `:host` ser removida/ajustada. Componentes novos devem evitar `display` no host justamente por isso.

### 3.4 Transformações

- GSAP escreve `transform` inline.
- Tailwind v4 usa as propriedades individuais `translate`, `rotate`, `scale`; elas **compõem** com `transform` do GSAP (o efeito pode dobrar).
- Tailwind v3 usa `transform` com variáveis; o inline do GSAP ganha.
- Regra: não aplique utilitários de transform no mesmo elemento animado pelo AHIG. Coloque o utilitário no wrapper.

---

## 4. Contrato para autores de componentes AHIG

- ❌ Não usar classes Tailwind em templates, nem `@apply`.
- ❌ Não depender de Preflight (`box-sizing`, `font: inherit`, `button { background: transparent }`). O template do [COMPONENT_GUIDE.md](COMPONENT_GUIDE.md) inclui reset local.
- ❌ Não usar seletor global (`body`, `html`, `*`, `:root`).
- ❌ Não usar `!important`.
- ❌ Não estilizar `position`/`display` no host sem necessidade; se precisar, adicione `:host([hidden]) { display: none; }`.
- ✅ Tokens `--ahig-*` para tudo.
- ✅ `:where()` para propriedades que o consumidor deve poder sobrescrever (baixa especificidade), quando fizer sentido.
- ✅ Componentes não referenciam Tailwind; o consumidor pode nem usar Tailwind.

---

## 4.1 Status da auditoria Fase 5

A camada `@layer` **não foi aplicada nesta entrega**. Motivo: os estilos de componente do Angular são encapsulados e emitidos fora das folhas globais; mover o CSS global do AHIG para `@layer` sem o empacotamento `ng-packagr` muda a especificidade de todos os componentes e do app consumidor. A decisão permanece registrada como dívida de empacotamento (item 1 da seção 5), não como correção silenciosa.

Enquanto isso, o contrato é:

- o consumidor **não** usa utilitários para sobrescrever `[ahigGlass]`, `:host` ou display de componente;
- customizações passam por inputs, CSS vars `--ahig-*` e `:where(...)` quando documentado;
- `hidden`/`flex`/`grid` no host continuam sem garantia até o pacote em camadas.

A demo foi validada sem Tailwind injetado; a matriz da seção 6 fica pendente para a extração do pacote.

## 5. O que será mudado no pacote

1. CSS global em `@layer ahig` (tokens, glass, spotlight).
2. `[ahigGlass]` deixa de possuir `position`, `border`, `radius`, `background` do elemento do consumidor — material migra para pseudo-elemento/camada interna ou vira `:where([ahigGlass])`.
3. `:host { display }` removido dos componentes; display vai para o elemento raiz interno. `:host([hidden])` garantido.
4. Reset local (`box-sizing`) em todo componente; nada de depender de Preflight.
5. `a11y.css` e `view-transitions.css` opt-in e escopados, para não afetar animações/estilos do host.
6. Documentação de importação com `layer()` e uma demo de consumo com Tailwind v4 + v3.

---

## 6. Matriz de validação antes de publicar

- [ ] Tailwind v4 + `@layer` (utilitários vencem onde devem).
- [ ] Tailwind v3 (sem layers) + ordem documentada.
- [ ] Bootstrap/reboot (reset de `button`, `input`).
- [ ] Sem reset algum (apenas UA) — `box-sizing`/fonte corretos.
- [ ] `hidden`, `flex`, `grid` no host.
- [ ] `bg-*`/`rounded-*` no wrapper com `ahigGlass`.
- [ ] GSAP + utilitários de transform no mesmo elemento (documentar proibição).
- [ ] Dark mode + reduced motion + reduced transparency.
