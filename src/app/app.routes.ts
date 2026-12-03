import type { Routes } from '@angular/router';

/**
 * Rotas do **playground/demo** da biblioteca AHIG (lazy-loaded, standalone).
 *
 * Nenhuma destas telas é entregável do pacote:
 *  - `/login`     → fixture de componentes (formulário, dialog, toggle, segmented, vidro).
 *  - `/showcase`  → catálogo visual/manual dos componentes e variantes.
 *  - `/studio/glass-editor` → ferramenta interna de calibração de mapas Base64.
 *
 * `data.demo` / `data.internal` deixam o papel explícito para ferramentas,
 * analytics, testes e para a extração da library (a pasta `demo/` não é publicada).
 * A matriz rota → componentes → o que valida está em `docs/DEMO.md`.
 *
 * Transições de tela usam View Transitions (`withViewTransitions()` em
 * `app.config.ts`); a direção push/pop vem da profundidade da rota.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
  {
    path: 'login',
    title: 'Login · Demo AHIG',
    data: { demo: true },
    loadComponent: () => import('./demo/login/login-page').then((module) => module.LoginPage),
  },
  {
    path: 'showcase',
    title: 'Showcase · Demo AHIG',
    data: { demo: true },
    loadComponent: () =>
      import('./demo/showcase/showcase-page').then((module) => module.ShowcasePage),
  },
  {
    path: 'studio/glass-editor',
    title: 'Glass Editor · Ferramenta interna AHIG',
    data: { demo: true, internal: true },
    loadComponent: () =>
      import('./demo/glass-editor/glass-editor-page').then(
        (module) => module.GlassEditorPage,
      ),
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
