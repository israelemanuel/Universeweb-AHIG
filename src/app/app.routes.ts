import type { Routes } from '@angular/router';

/**
 * Rotas AHIG (lazy-loaded, standalone).
 *
 * `/login` é a porta de entrada padrão. `/showcase` apresenta o catálogo de
 * componentes e `/studio/glass-editor` é a ferramenta interna de calibração de
 * mapas Base64. As três telas são DEMO da biblioteca (ver `docs/README.md`).
 *
 * Transições de tela usam View Transitions (`withViewTransitions()` em
 * `app.config.ts`); os direcionais push/pop são derivados da profundidade da
 * rota por `trackViewTransitionDirection`.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
  {
    path: 'login',
    title: 'Entrar · AHIG Liquid Glass',
    loadComponent: () => import('./features/login/login-page').then((module) => module.LoginPage),
    children: [],
  },
  {
    path: 'showcase',
    title: 'Showcase · AHIG Liquid Glass',
    loadComponent: () =>
      import('./features/showcase/showcase-page').then((module) => module.ShowcasePage),
    children: [],
  },
  {
    path: 'studio/glass-editor',
    title: 'Displacement Studio · AHIG',
    loadComponent: () =>
      import('./features/glass-editor/glass-editor-page').then(
        (module) => module.GlassEditorPage,
      ),
    children: [],
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
