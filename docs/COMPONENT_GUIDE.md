# COMPONENT_GUIDE — como adicionar componentes à biblioteca

Este é o contrato de autoria. Se uma regra aqui conflitar com a demo, **a regra vence**: a demo se adapta.

---

## 0. Antes de começar

- O componente é reutilizável fora deste app? Se não, ele é demo e não entra em `components/ahig`.
- Ele já existe no catálogo? Consulte [COMPONENTS.md](COMPONENTS.md) e o fallback Material do README §7.
- Qual família HIG ele pertence? (`controls`, `layout`, `overlays`, `inputs`, `feedback`).
- Qual preset de vidro ele usa? (`button-pill`, `surface-card`, `surface-modal`…).
- Qual é o comportamento em: teclado, leitor de tela, touch, reduced-motion, reduced-transparency, SSR e dark mode?

Se alguma resposta faltar, pare e defina antes de codar.

---

## 1. Estrutura e nomes

```text
src/app/components/ahig/<categoria>/ahig-<nome>.component.ts
src/app/components/ahig/<categoria>/ahig-<nome>.component.spec.ts   # quando houver teste
src/app/components/ahig/<categoria>/<helper>.ts                     # opcional, interno
```

- Categoria em inglês, singular (`button`, `dialog`, `navigation`).
- Selector `ahig-<nome>`; classe `Ahig<Nome>Component`; arquivo `ahig-<nome>.component.ts`.
- Componente interno/auxiliar: sem prefixo público, pasta do componente que o usa, **não** exportado no barrel.
- Não criar `NgModule`. Tudo standalone.

Gerador recomendado:

```bash
npm run generate:component -- --name=ahig-toolbar --category=navigation
```

---

## 2. Esqueleto obrigatório

```ts
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';

/**
 * AHIG Toolbar — barra de ações agrupada.
 *
 * Contrato público:
 *  - `label`: nome acessível do grupo;
 *  - `pressed`: intenção de ação;
 *  - vidro: preset `surface-capsule`.
 */
@Component({
  selector: 'ahig-toolbar',
  imports: [LiquidGlassDirective, SpotlightBorderDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ahig-toolbar"
      role="toolbar"
      [attr.aria-label]="label()"
      ahigGlass="surface-capsule"
      ahigSpotlight
    >
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: block;
      font-family: var(--ahig-font-sans);
      color: var(--ahig-label-primary);
    }

    /* Reset local: o componente NÃO depende de Tailwind/preflight do host. */
    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ahig-gap-tight);
      padding: var(--ahig-pad-compact);
      border-radius: var(--ahig-radius-capsule);
    }
  `,
})
export class AhigToolbarComponent {
  readonly label = input<string>('');
  readonly disabled = input(false);

  readonly pressed = output<void>();

  // Exemplo de estado derivado; remova se não houver uso.
  readonly isInteractive = computed(() => !this.disabled());
}
```

Observações:

- `input.required()` para o que não tem default seguro (`ahig-icon.name`).
- `model()` para two-way (`checked`, `value`, `asideOpen`).
- `output()` para intenção de negócio; nunca exponha `MouseEvent` sem necessidade.
- `DestroyRef` para limpar animações/listeners/timers.

---

## 3. API e ergonomia

- Nomes de input em inglês, `camelCase`, sem prefixo `ahig-` (exceto diretivas históricas).
- Booleanos com `booleanAttribute`; nunca `input<boolean | ''>`.
- Evite inputs que apenas repassam CSS (`color`, `padding`) — use variáveis/tokens. Overrides explícitos (`ariaLabel`) são bem-vindos.
- Se o componente tem variantes, use união literal (`'glass' | 'tinted' | …`), não string livre.
- Não renderize `<a>`/navegação internamente. O consumidor decide o elemento semântico. (Dívida atual: `routerLink` no host — não repetir.)
- Não leia `Router`, `HttpClient`, `ActivatedRoute` nem estado global de produto.
- `ariaLabel`/`label` deve ter default útil? Prefira exigir nome acessível quando o conteúdo não for textual.
- Textos visíveis em pt-BR são demo; na biblioteca, exponha `label`/`description`/`ariaLabel` para o consumidor traduzir.

---

## 4. CSS: regras duras

1. **Somente tokens** `--ahig-*`. Proibido `#hex`, `rgb()`, `hsl()` e nomes de cor CSS (`red`, `white`).
2. `color-mix()` é permitido **apenas** combinando tokens.
3. **Sem `!important`** em código novo. (Exceção legada documentada: input invisível do slider.)
4. **Sem `::ng-deep`**, **sem `ViewEncapsulation.None`**.
5. **Sem seletor global** (`body`, `html`, `*`, `:root`) dentro de componente. O `*` só é aceitável dentro de `:host *` para o reset local.
6. Classes `ahig-<componente>__<parte>` / `--variante`; nada de classes genéricas (`.card`, `.active`).
7. `::after` é **reservado** ao `[ahigSpotlight]`. Use `::before` para o rim light e elementos internos para o resto.
8. `:host` deve declarar o mínimo. `display` no host impede utilitários Tailwind (`hidden`, `flex`, `block`) de funcionarem; prefira um elemento raiz interno. Quando o host precisar de display, declare também `:host([hidden]) { display: none; }`.
9. Layout Flex-First: `display: flex`, `gap`, `flex-wrap`, `min-width: 0`, `clamp()`. Evite `width` fixa.
10. Tipografia sempre por token (`--ahig-font-size-*`, `--ahig-line-height-*`). Controles definem `font: inherit` e `font-family: var(--ahig-font-sans)`.
11. **Reset local obrigatório** para `box-sizing` (como no template). O host pode não ter Tailwind/preflight.
12. Dark mode e `reduce-transparency` devem funcionar sem CSS adicional do componente: use tokens semânticos e `--ahig-glass-*`.
13. `contain: layout style`/`content-visibility` só com justificativa de performance.

### Tamanhos de referência

| Contexto | Mínimo |
| :--- | :--- |
| `pointer: fine` — controle compacto | 32 px de altura |
| `pointer: fine` — controle regular | 36–44 px |
| `pointer: coarse` — qualquer alvo | **44 × 44 px** |
| Ícone/badge decorativo | pode ser menor, desde que o alvo clicável ≥ 44 px |
| Gap de grupo | `--ahig-gap-tight` ou `--ahig-gap-group` |

Use `var(--ahig-touch-target)` e `var(--ahig-control-height-*)`, nunca `44px` literal.

---

## 5. Acessibilidade (obrigatório)

### Estrutura
- Elemento nativo quando existir: `<button>`, `<input>`, `<label>`, `<dialog>`/`role="dialog"`.
- Nome acessível: `aria-label`, `aria-labelledby` ou texto visível associado. Nunca “botão sem nome”.
- `aria-describedby` para hint/erro; `aria-invalid` no controle; mensagem com `role="alert"` quando dinâmica.
- Estado: `aria-checked`/`role="switch"`, `aria-pressed`, `aria-expanded`, `aria-valuenow`.
- Não use `aria-label` diferente do texto visível (WCAG 2.5.3); se o botão mostra “Vidro”, o nome deve conter “Vidro”.

### Teclado
- `Tab` alcança; `Enter`/`Espaço` ativam; `Esc` fecha overlays; setas/`Home`/`End` em grupos (radiogroup, tabs, sliders, menus).
- Roving tabindex em grupos compostos (um único tab stop).
- Foco visível no **elemento visível** — nunca deixe um input `opacity: 0` sem anel no trilho/thumb.
- Overlay: trap de foco, `aria-modal="true"`, foco inicial, restauração no gatilho, `inert`/`aria-hidden` no conteúdo coberto.

### Alvo e contraste
- Alvos ≥ 44×44 em `pointer: coarse`.
- Texto < 18,66 px bold / 24 px regular exige **4,5:1**. `--ahig-label-secondary` hoje dá ~3,44:1 sobre branco; para texto pequeno prefira `--ahig-label-primary` ou tokens de alto contraste.
- Placeholder não é rótulo; sempre tenha label visível ou `aria-label`.
- Contraste de componentes gráficos (bordas de estado, knob) ≥ 3:1.

### Preferências
- `reduceMotion` desliga física/stagger; usar `GsapPresetsService`.
- `reduceTransparency` troca vidro por sólido; usar tokens `*-solid`.
- Nada de conteúdo escondido com `opacity: 0` esperando hidratação.

---

## 6. Movimento

- Use **somente** `GsapPresetsService` (`spring`, `stagger`, `to`, `from`, `captureFlip`, `flipFrom`).
- Todo tween/timeline dentro de `gsap.context()`; guarde o handle e chame `revert()` no `DestroyRef`.
- Animar apenas `transform` (`x`, `y`, `scale`, `rotation`) e `opacity`. Nunca `width`, `height`, `top`, `left`, `margin`.
- `will-change` é gerenciado pelo serviço (`clearProps: 'willChange'`); não declare residente.
- `Flip` apenas para mudança real de layout; capture o estado antes de alterar a view.
- **Não use `queueMicrotask` como “after render”.** Em Angular 22 zoneless o CD roda em `setTimeout`/rAF; use `afterNextRender`/`afterRenderEffect`.
- Respeite `reduceMotion`: `from` não pode esconder conteúdo no SSR; `to` aplica estado final.
- Transições de rota: nunca via `@angular/animations`; apenas `withViewTransitions()` + CSS do pacote.
- Durações: micro 0,12–0,24 s; padrão 0,24–0,34 s; entrada de overlay 0,3–0,45 s. Nada acima de 0,72 s sem justificativa.
- Tailwind: não use utilitários de `transform`/`scale`/`translate` no mesmo elemento que o AHIG anima; use wrapper.

Detalhes em [MOTION.md](MOTION.md).

---

## 7. SSR e hidratação

- Nada de `window`, `document`, `localStorage`, `matchMedia`, `requestAnimationFrame` cru. Use `DOCUMENT` injetado + `isPlatformBrowser` + `afterNextRender`.
- Nada de `Date.now()`/`Math.random()`/medições no HTML renderizado pelo servidor.
- `afterNextRender` para: gerar mapas, medir `DOMRect`, abrir overlays, animar entrada.
- `setTimeout`/`setInterval` com limpeza no `DestroyRef`.
- O HTML do servidor deve ser a versão final sem animação (nada de `opacity: 0`).
- Teste com `ng build` (prerender) e verifique ausência de `NG05xx` no console.

---

## 8. Formulários (quando aplicável)

Implemente `ControlValueAccessor`:

```ts
writeValue(value: T | null): void
registerOnChange(fn: (value: T) => void): void
registerOnTouched(fn: () => void): void
setDisabledState(isDisabled: boolean): void
```

- `writeValue` não dispara `onChange`.
- `onTouched` no blur real.
- `model()` + CVA devem permanecer coerentes.
- Demonstre com Reactive Forms na demo.
- Não desabilite o botão de submit por `invalid` sem mostrar o erro; valide no clique e foque o primeiro campo inválido.

---

## 9. Testes mínimos

- `TestBed` cria o componente; inputs default; outputs.
- Teclado: Tab/Enter/Espaço/setas quando aplicável.
- ARIA: nome, estado, `aria-describedby`.
- CVA: `writeValue`, `onChange`, `onTouched`.
- `reduceMotion`: sem tween (ou estado final aplicado).
- SSR: o componente não pode tocar APIs de browser; o build/prerender cobre o básico.

```bash
npm run test:ci
```

Testes ainda são escassos na base atual; componente novo deve chegar com teste.

---

## 10. Exportação e API pública

1. O barrel [components/ahig/index.ts](../src/app/components/ahig/index.ts) exporta o componente.
2. `src/app/public-api.ts` reexporta o barrel — nada mais é necessário.
3. A demo importa de `../../components/ahig` (curto prazo) e, após extração, de `@ahig/ui`.
4. Atualize [COMPONENTS.md](COMPONENTS.md) com selector, inputs, outputs e status.

---

## 11. Definition of Done

- [ ] Componente standalone, `OnPush`, signals, `DestroyRef`.
- [ ] Selector/arquivo/classe dentro do padrão.
- [ ] API mínima e tipada; booleanos com `booleanAttribute`; `model()` quando two-way.
- [ ] Tokens apenas; sem cores literais, sem `!important`, sem global, sem `::ng-deep`.
- [ ] Reset local de `box-sizing`; fonte explícita; Flex-First; 44 px no touch.
- [ ] Foco visível, teclado completo, nome/estado ARIA, contraste ≥ AA.
- [ ] Reduced motion e reduced transparency testados.
- [ ] SSR-safe; sem mismatch; sem APIs de browser fora de guarda.
- [ ] Animação via `GsapPresetsService` + `context` + `revert`.
- [ ] Teste do componente e demo no `/showcase`.
- [ ] Export no barrel + [COMPONENTS.md](COMPONENTS.md) atualizado.
- [ ] `npm run check:rules && npm run build && npm run test:ci` verdes.
- [ ] Sem dependência de `@angular/material` no core.
- [ ] Revisão de Tailwind: host/utilitários documentados em [TAILWIND.md](TAILWIND.md).

---

## 12. Anti-padrões (rejeitar no review)

- `@Input()`/`@Output()` decorators em código novo.
- `document.querySelector` para manipular fora do componente.
- `style` inline com valores mágicos/cores.
- `ViewEncapsulation.None` para “resolver” CSS.
- `setTimeout` sem cleanup para animar.
- `queueMicrotask` esperando render.
- Animação de `width`/`height`/`filter`.
- `aria-label` que não inclui o texto visível.
- Botão sem `type`.
- `routerLink` no host de componente.
- Dependência de Material/Tailwind no template.
- Textos fixos que impedem i18n (prefira inputs/labels).
