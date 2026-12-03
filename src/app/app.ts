import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { GsapPresetsService } from './core/animations';
import { GlassFilterRegistryComponent, GlassPreferencesService } from './core/glass';
import { LiquidLensOverlayComponent } from './core/router';

/**
 * Raiz da aplicação AHIG.
 *
 * Responsabilidades (e SOMENTE elas nesta fase):
 *  1. Montar o registro ÚNICO de filtros SVG (`<filter id="ahig-glass-*">`).
 *  2. Prover o `<router-outlet>` principal.
 *  3. Instanciar os serviços globais de infraestrutura:
 *     - `GlassPreferencesService` → signals + `data-*` no `<html>`;
 *     - `GsapPresetsService`      → init client-only do GSAP + Flip.
 *
 * Este app é o playground/demo da biblioteca. As telas em `features/` não são
 * o produto; a fonte publicável vive em `components/ahig`, `core/` e
 * `public-api.ts`. Contratos em `docs/README.md`.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, GlassFilterRegistryComponent, LiquidLensOverlayComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  constructor() {
    // Injeção por efeito colateral: garante o bootstrap dos serviços globais.
    inject(GlassPreferencesService);
    inject(GsapPresetsService);
  }
}
