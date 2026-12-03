/**
 * AHIG UI — API pública consolidada.
 *
 * Este arquivo é a **fonte única** do que a biblioteca expõe. Quando a extração
 * para `ng-packagr` acontecer, ele será movido para `projects/ahig/src/public-api.ts`
 * sem mudança de símbolos.
 *
 * Regras:
 *  - Componente/diretiva/serviço novo entra no barrel do seu domínio
 *    (`components/ahig`, `core/glass`, `core/animations`, `core/router`).
 *  - Nada de `demo/` (playground), `styles` ou helpers internos aqui.
 *  - O consumidor importa daqui (ou de `@ahig/ui`), nunca de caminhos profundos.
 */
export * from './components/ahig';
export * from './core/glass';
export * from './core/animations';
export * from './core/router';
