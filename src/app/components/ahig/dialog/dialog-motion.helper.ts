import type { AhigDialogRect } from './ahig-dialog.service';

export interface AhigDialogOriginVars {
  readonly x: number;
  readonly y: number;
  readonly scaleX: number;
  readonly scaleY: number;
}

/**
 * Calcula deslocamento e escala inicial na GPU a partir do `DOMRect` do botão
 * que disparou a abertura do dialog até a caixa final na tela.
 */
export function computeDialogOriginVars(
  el: HTMLElement,
  triggerRect: AhigDialogRect | null,
): AhigDialogOriginVars {
  if (!triggerRect) {
    return { x: 0, y: 18, scaleX: 0.94, scaleY: 0.94 };
  }

  const target = el.getBoundingClientRect();
  const targetCx = target.left + target.width / 2;
  const targetCy = target.top + target.height / 2;
  const triggerCx = triggerRect.left + triggerRect.width / 2;
  const triggerCy = triggerRect.top + triggerRect.height / 2;

  const scaleX = Math.min(0.92, Math.max(0.28, triggerRect.width / Math.max(1, target.width)));
  const scaleY = Math.min(0.92, Math.max(0.24, triggerRect.height / Math.max(1, target.height)));

  return {
    x: triggerCx - targetCx,
    y: triggerCy - targetCy,
    scaleX,
    scaleY,
  };
}
