import { Directive, ElementRef, booleanAttribute, inject, input } from '@angular/core';
import { NgControl } from '@angular/forms';
import { type AhigMaskType, applyAhigMask } from './mask.util';

/**
 * AHIG Mask Directive — aplica máscaras (`phone`, `cpf_cnpj`, `cep`)
 * em `<input ahigMask="...">` sincronizando `NgControl` sem depender de `window`.
 */
@Directive({
  selector: 'input[ahigMask]',
  host: {
    '(input)': 'syncMask()',
    '(blur)': 'syncMask()',
  },
})
export class AhigMaskDirective {
  private readonly el = inject(ElementRef<HTMLInputElement>);
  private readonly ngControl = inject(NgControl, { optional: true, self: true });

  readonly ahigMask = input<AhigMaskType | ''>('phone');
  readonly maskEnabled = input(true, { transform: booleanAttribute });

  syncMask(): void {
    if (!this.maskEnabled()) return;

    const inputEl = this.el.nativeElement;
    const raw = inputEl.value;
    const masked = applyAhigMask(this.ahigMask(), raw);

    if (raw !== masked) {
      inputEl.value = masked;
      if (this.ngControl?.control) {
        this.ngControl.control.setValue(masked, { emitModelToViewChange: false });
      }
    }
  }
}
