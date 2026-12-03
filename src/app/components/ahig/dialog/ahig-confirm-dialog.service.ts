import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  AhigConfirmDialogComponent,
  type AhigConfirmDialogOptions,
} from './ahig-confirm-dialog.component';
import { AhigDialogService } from './ahig-dialog.service';

/**
 * Serviço de confirmação — substitui `window.confirm()` por um dialog AHIG.
 *
 * ```ts
 * const ok = await confirm.confirm({
 *   title: 'Excluir item',
 *   message: 'Esta ação não pode ser desfeita.',
 *   confirmLabel: 'Excluir',
 *   tone: 'destructive',
 * });
 * ```
 */
@Injectable({ providedIn: 'root' })
export class AhigConfirmDialogService {
  private readonly dialog = inject(AhigDialogService);

  async confirm(options: AhigConfirmDialogOptions): Promise<boolean> {
    const ref = this.dialog.open<
      AhigConfirmDialogComponent,
      AhigConfirmDialogOptions,
      boolean
    >(AhigConfirmDialogComponent, {
      data: options,
      disableClose: options.disableClose ?? false,
    });

    const result = await firstValueFrom(ref.afterClosed$);
    return result === true;
  }
}
