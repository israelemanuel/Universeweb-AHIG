# MOTION — arquitetura e portabilidade das animações

As animações são a camada mais portável do projeto, mas não são “copiar e usar”: dependem de CSS, tokens e do serviço de preferências. Este documento define o que é biblioteca, o que é demo e como extrair.

---

## 1. Camadas

| Camada | Arquivo | Papel |
| :--- | :--- | :--- |
| Motor de física | [gsap-presets.ts](../src/app/core/animations/gsap-presets.ts) | `spring`, `stagger`, `to`, `from`, `captureFlip`, `flipFrom`, `will-change`, reduce-motion |
| Diretiva de elasticidade | [elastic-glass.directive.ts](../src/app/core/glass/elastic-glass.directive.ts) | squash/stretch magnético no ponteiro |
| Spotlight | [glass-spotlight.service.ts](../src/app/core/glass/glass-spotlight.service.ts) + [spotlight-border.directive.ts](../src/app/core/glass/spotlight-border.directive.ts) | `--ahig-px/py` fora do NgZone, pulso touch |
| Dialog origin | [dialog-motion.helper.ts](../src/app/components/ahig/dialog/dialog-motion.helper.ts) | função pura `DOMRect → x/y/scale` |
| Dialogs | [ahig-dialog.service.ts](../src/app/components/ahig/dialog/ahig-dialog.service.ts), shells | entrada/saída na GPU a partir do gatilho |
| Componentes | button/toggle/slider/segmented/badge | micro-física própria do componente |
| View Transitions | [view-transition-direction.ts](../src/app/core/router/view-transition-direction.ts), [_view-transitions.scss](../src/app/core/styles/_view-transitions.scss) | push/pop/lens, snapshots na GPU |
| Lente | [liquid-lens-overlay.component.ts](../src/app/core/router/liquid-lens-overlay.component.ts) | bolha/anéis durante `lens` |
| Tokens de movimento | [_tokens.scss](../src/app/core/styles/_tokens.scss) | durações/easings CSS |

---

## 2. Regras de animação

1. **Somente `transform` e `opacity`.** Nunca `width`, `height`, `top`, `left`, `margin`, `filter` ou `backdrop-filter` frame a frame.
2. **`gsap.context()` obrigatório**; guardar handle e `revert()` no `DestroyRef`.
3. **`will-change` temporário** (`clearProps: 'willChange'`); nunca residente.
4. **Reduced motion = piso.** `from` não esconde HTML SSR; `to` aplica estado final; stagger zeros.
5. **Sem `@angular/animations`.** Rotas usam View Transitions.
6. **Sem `queueMicrotask` como after-render.** Em zoneless o CD roda em `setTimeout`/rAF; usar `afterNextRender`/`afterRenderEffect`.
7. **Flip** só para mudança real de layout; capturar antes, animar depois.
8. **Tailwind:** não aplicar `scale-*`/`translate-*` no mesmo elemento animado; usar wrapper.
9. **Duração:** micro 0,12–0,24 s; padrão 0,24–0,34 s; overlay 0,3–0,45 s; `lens` 0,72 s (documentado como exceção).
10. **Toda animação precisa de fallback estático** (sem JS/SSR): o conteúdo final fica visível.

---

## 3. Matriz de transferência

| Item | Outro app Angular | Outro framework |
| :--- | :--- | :--- |
| `GsapPresetsService` | ✅ copiar/extrair; desacoplar preferences | ⚠️ recriar wrapper; lógica GSAP portável |
| `dialog-motion.helper.ts` | ✅ 100% TS puro | ✅ 100% |
| `[ahigElastic]` | ✅ copiar com serviço | ❌ recriar |
| `[ahigSpotlight]` + service | ✅ copiar + CSS | ❌ recriar |
| Animações de button/toggle/slider/segmented | ✅ com os componentes | ❌ com os componentes |
| Dialog enter/exit | ⚠️ exige CDK + `AhigDialogService` | ❌ recriar |
| View Transitions push/pop | ⚠️ exige Angular Router + `withViewTransitions` | ❌ recriar |
| Lente `lens` | ⚠️ exige overlay + convenção de rotas | ❌ recriar |
| Keyframes CSS | ✅ copiar (scoping) | ✅ copiar |
| Coreografias das telas demo | ❌ recriar | ❌ recriar |

**Resumo:** para Angular, alta transferibilidade após extração; para outra stack, só CSS/matemática/helper puro.

---

## 3.1 Grau de movimento (0–2)

O serviço de preferências expõe `motionLevel: 0 | 1 | 2` e `motionAllowed(scope)`:

- `0` — nenhum movimento/física; o serviço marca `reduceMotion` e o CSS reduz transições/animações a 1 ms.
- `1` — mínimo: controles, overlays, player, textos, abas e drawers. Escopos `card` e `other` ficam estáticos.
- `2` — máximo: tudo, inclusive cards.

`[ahigElasticScope]` define o escopo do elastic (`control` por padrão; cards usam `card`). `[ahigReveal]`/`[ahigTextAnimate]` usam o escopo `text`; o stagger de cards do showcase só roda quando `motionAllowed('card')` é verdadeiro.

O seletor público é `ahig-motion-level`: dropdown em CDK Overlay + slider com as três paradas. A escolha é persistida em `ahig.preferences.v1` e aplicada via `data-motion-level` no `<html>`.

## 4. Acoplamentos a resolver antes de empacotar

1. **`GlassPreferencesService`**
   O motor importa o serviço diretamente ([gsap-presets.ts:28](../src/app/core/animations/gsap-presets.ts#L28)). Extrair um token mínimo:

   ```ts
   export interface AhigMotionPreferences {
     readonly reduceMotion: Signal<boolean>;
   }
   export const AHIG_MOTION_PREFERENCES =
     new InjectionToken<AhigMotionPreferences>('AHIG_MOTION_PREFERENCES');
   ```

   Default provider via `matchMedia`. O serviço de preferências atual passa a prover o token.

2. **CSS global**
   Spotlight/elástico/view transitions não funcionam só com TS. O pacote precisa dos parciais `_spotlight.scss`, `_glass-surfaces.scss`, `_view-transitions.scss` e tokens, com escopo/camada.

3. **Atributos globais**
   `data-ahig-vt-direction`, `data-ahig-vt-lens`, `data-reduce-motion`, `data-spotlight` são escritos no `<html>`. O target é prefixar/escopar e tornar o root configurável.

4. **Acessibilidade global**
   `[data-reduce-motion] * { … !important }` e `:where(:focus-visible)` afetam o app hospedeiro. O CSS de motion deve ser opt-in/escopado.

5. **GSAP como dependência**
   Mover de `dependencies` para `peerDependencies`; registrar `Flip` uma vez; documentar versão mínima.

6. **Timing**
   Segmented/pill e Aside do dialog-double usam `queueMicrotask` e hoje não animam de forma confiável. Corrigir antes de publicar:
   - `afterNextRender` para ler o DOM novo;
   - `Flip` capturado antes da mudança de layout;
   - `revert()` no destroy.

7. **`will-change` em interrupção**
   `kill()`/`killTweensOf` externo não limpam `willChange`; adicionar limpeza em `kill`/`onInterrupt`.

---

## 5. Extração proposta

```text
@ahig/ui/motion
├── gsap-presets.ts
├── motion-preferences.token.ts
├── dialog-motion.helper.ts
├── elastic-glass.directive.ts
├── spotlight/
│   ├── glass-spotlight.service.ts
│   ├── spotlight-border.directive.ts
│   └── _spotlight.scss
├── _motion-tokens.scss
└── index.ts

@ahig/ui/router   (opcional)
├── view-transition-direction.ts
├── liquid-lens-overlay.component.ts
└── _view-transitions.scss
```

- `provideAhigMotion({ springs, durations })` para customizar o ritmo no host.
- Componentes continuam com suas animações internas; o motor não conhece templates.
- View transitions e lente ficam em entry point separado (o host pode não usar Router).
- A demo consome a mesma API; nenhuma animação “especial de demo” entra no pacote.

---

## 6. Critérios de aceite da camada de motion

- [ ] Nenhum `window`/`document` fora de `DOCUMENT`/`isPlatformBrowser`/`afterNextRender`.
- [ ] `reduceMotion` e `motionLevel` respeitados em todos os helpers; CSS media + atributo coerentes.
- [ ] `data-motion-level` aplicado no `<html>` e o CSS de 0 ms/1 ms validado.
- [ ] `will-change` limpo em complete, kill e interrupt.
- [ ] Contextos revertidos no destroy.
- [ ] Nenhuma animação de layout/filter.
- [ ] Flip capturado/executado na ordem correta em zoneless.
- [ ] Spotlight fora do NgZone, um listener por documento, sem `getBoundingClientRect` O(N) por frame (cache).
- [ ] View transitions com CSS escopado e fallback se a API não existir.
- [ ] Testes: spring/stagger/reduce-motion/Flip/spotlight e uma navegação real.
