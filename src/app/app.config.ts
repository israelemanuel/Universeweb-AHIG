import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';
import { trackViewTransitionDirection } from './core/router';

/**
 * Configuração da aplicação (browser + SSR compartilham este objeto;
 * `app.config.server.ts` faz o merge com `provideServerRendering`).
 *
 * Regra oficial de navegação (README §5):
 *  - Transições de tela via `withViewTransitions()` + `RouterOutlet`.
 *  - `@angular/animations` NÃO é instalado nem usado para rotas.
 *
 * `withInMemoryScrolling` repõe a posição de scroll e ainda permite âncoras,
 * complementando o comportamento nativo de navegação do iOS.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withViewTransitions({
        // Não anima a transição de bootstrap (evita "flash" na hidratação).
        skipInitialTransition: true,
        // Publica a direção push/pop no <html> para o CSS dos snapshots.
        onViewTransitionCreated: trackViewTransitionDirection,
      }),
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled',
        anchorScrolling: 'enabled',
      }),
    ),
    // Hidratação incremental/event replay já são padrão no Angular 22.
    provideClientHydration(),
  ],
};
