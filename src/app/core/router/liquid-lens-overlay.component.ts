import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Lente óptica temporária usada durante transições `lens` entre rotas irmãs.
 *
 * Composta por duas camadas capturadas no snapshot `new`:
 *  1. `ahig-vt-lens-dome` — bolha de vidro convexa 3D que surge e faz
 *     antecipação elástica sobre a cena antiga antes da nova cena abrir.
 *  2. `ahig-vt-lens` — anel óptico com refração simulada, aberração cromática
 *     RGB e reflexos Fresnel que acompanha a borda da elipse até sair da tela.
 *
 * Nota: não usa `backdrop-filter: url(#...)` para evitar que a captura de
 * snapshot do Chromium expanda o retângulo do filtro SVG fora do círculo.
 */
@Component({
  selector: 'ahig-liquid-lens-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ahig-vt-lens-dome" aria-hidden="true"></div>
    <div class="ahig-vt-lens" aria-hidden="true">
      <div class="ahig-vt-lens__bevel"></div>
      <div class="ahig-vt-lens__chromatic"></div>
      <div class="ahig-vt-lens__specular"></div>
    </div>
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: var(--ahig-z-overlay, 1200);
      contain: layout style;
    }

    .ahig-vt-lens,
    .ahig-vt-lens-dome {
      position: fixed;
      inset-block-start: var(--ahig-vt-origin-y, 50%);
      inset-inline-start: var(--ahig-vt-origin-x, 50%);
      width: 24vmax;
      height: 24vmax;
      border-radius: var(--ahig-radius-circle, 50%);
      transform: translate3d(-50%, -50%, 0);
      overflow: hidden;
      clip-path: circle(50% at 50% 50%);
      pointer-events: none;
      visibility: hidden;
      opacity: 0;
      view-transition-name: none;
    }

    // Gota convexa 3D inicial (sem backdrop-filter para manter recorte circular perfeito)
    .ahig-vt-lens-dome {
      border: 1.5px solid rgba(255, 255, 255, 0.52);
      background:
        radial-gradient(
          circle at 32% 24%,
          rgba(255, 255, 255, 0.72) 0%,
          rgba(255, 255, 255, 0.24) 18%,
          rgba(210, 232, 255, 0.1) 42%,
          rgba(20, 28, 46, 0.28) 76%,
          rgba(255, 255, 255, 0.24) 94%,
          transparent 100%
        ),
        radial-gradient(
          circle at 68% 76%,
          rgba(56, 189, 248, 0.22) 0%,
          rgba(255, 59, 48, 0.14) 36%,
          transparent 66%
        );
      box-shadow:
        inset 0 12px 26px rgba(255, 255, 255, 0.48),
        inset 0 -14px 28px rgba(10, 132, 255, 0.26),
        inset 8px 0 20px rgba(255, 59, 48, 0.2),
        inset -8px 0 20px rgba(56, 189, 248, 0.22);
    }

    .ahig-vt-lens__bevel,
    .ahig-vt-lens__chromatic,
    .ahig-vt-lens__specular {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
    }

    // Banda espessa de bisel óptico e profundidade de cone na borda da elipse
    .ahig-vt-lens__bevel {
      background: radial-gradient(
        circle,
        transparent 52%,
        rgba(0, 0, 0, 0.26) 62%,
        rgba(255, 255, 255, 0.14) 72%,
        rgba(255, 255, 255, 0.28) 81%,
        rgba(180, 220, 255, 0.18) 89%,
        rgba(255, 255, 255, 0.38) 95%,
        transparent 100%
      );
    }

    // Dispersão prismática RGB nas bordas da lente
    .ahig-vt-lens__chromatic {
      background: radial-gradient(
        circle,
        transparent 62%,
        rgba(255, 59, 48, 0.28) 74%,
        rgba(52, 199, 89, 0.16) 81%,
        rgba(10, 132, 255, 0.32) 89%,
        transparent 98%
      );
      box-shadow:
        inset 7px -4px 16px rgba(255, 59, 48, 0.66),
        inset -7px 4px 16px rgba(10, 132, 255, 0.72),
        inset 0 0 22px rgba(255, 255, 255, 0.3);
    }

    // Reflexos especulares Fresnel ao longo do perímetro da bolha
    .ahig-vt-lens__specular {
      background: conic-gradient(
        from 130deg,
        rgba(255, 255, 255, 0.96) 0deg,
        rgba(255, 255, 255, 0.26) 46deg,
        transparent 112deg,
        rgba(255, 255, 255, 0.72) 210deg,
        rgba(255, 255, 255, 0.14) 276deg,
        transparent 330deg,
        rgba(255, 255, 255, 0.96) 360deg
      );
      -webkit-mask-image: radial-gradient(
        circle,
        transparent 74%,
        #000 84%,
        #000 95%,
        transparent 100%
      );
      mask-image: radial-gradient(
        circle,
        transparent 74%,
        #000 84%,
        #000 95%,
        transparent 100%
      );
    }

    :host-context([data-reduce-transparency='true']) .ahig-vt-lens-dome {
      background: radial-gradient(
        circle at 34% 26%,
        rgba(255, 255, 255, 0.22),
        rgba(120, 120, 128, 0.1)
      );
    }
  `,
})
export class LiquidLensOverlayComponent {}
