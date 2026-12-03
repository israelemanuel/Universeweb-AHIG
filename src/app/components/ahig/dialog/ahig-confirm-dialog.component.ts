import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import type { AhigIconName } from '../icon/ahig-icon.component';
import { AhigButtonComponent } from '../button/ahig-button.component';
import { AhigDialogComponent } from './ahig-dialog.component';
import { AHIG_DIALOG_DATA, AhigDialogRef } from './ahig-dialog.service';

export type AhigConfirmTone = 'default' | 'destructive';

export interface AhigConfirmDialogOptions {
  readonly title: string;
  readonly message: string;
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
  readonly tone?: AhigConfirmTone;
  /** Permite fechar por `Esc`/backdrop (padrão `true`). */
  readonly disableClose?: boolean;
}

const DEFAULT_OPTIONS: AhigConfirmDialogOptions = {
  title: 'Confirmar ação',
  message: 'Deseja continuar?',
  confirmLabel: 'Confirmar',
  cancelLabel: 'Cancelar',
  tone: 'default',
};

/**
 * AHIG Confirm Dialog — confirmação acessível sobre o `AhigDialogComponent`.
 *
 * Normalmente aberto via `AhigConfirmDialogService.confirm(options)`, que
 * devolve `Promise<boolean>`. Também pode ser usado diretamente quando o
 * consumidor fornece `AhigDialogRef`/`AHIG_DIALOG_DATA`.
 */
@Component({
  selector: 'ahig-confirm-dialog',
  imports: [AhigDialogComponent, AhigButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ahig-dialog
      [title]="options().title"
      [subtitle]="options().message"
      [icon]="icon()"
      [showClose]="false"
      [disableDrag]="true"
    >
      <ng-container ahigDialogActions>
        <ahig-button variant="glass" (pressed)="finish(false)">
          {{ options().cancelLabel }}
        </ahig-button>
        <ahig-button
          [variant]="options().tone === 'destructive' ? 'destructive' : 'prominent'"
          (pressed)="finish(true)"
        >
          {{ options().confirmLabel }}
        </ahig-button>
      </ng-container>
    </ahig-dialog>
  `,
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class AhigConfirmDialogComponent {
  private readonly dialogRef = inject<AhigDialogRef<boolean> | null>(AhigDialogRef, {
    optional: true,
  });
  private readonly data = inject<AhigConfirmDialogOptions | null>(AHIG_DIALOG_DATA, {
    optional: true,
  });

  readonly closed = output<boolean>();

  readonly options = computed(() => ({
    title: this.data?.title ?? DEFAULT_OPTIONS.title,
    message: this.data?.message ?? DEFAULT_OPTIONS.message,
    confirmLabel: this.data?.confirmLabel ?? DEFAULT_OPTIONS.confirmLabel,
    cancelLabel: this.data?.cancelLabel ?? DEFAULT_OPTIONS.cancelLabel,
    tone: this.data?.tone ?? DEFAULT_OPTIONS.tone,
    disableClose: this.data?.disableClose ?? false,
  }));

  readonly icon = computed<AhigIconName>(() =>
    this.options().tone === 'destructive' ? 'alert-circle' : 'info',
  );

  protected finish(value: boolean): void {
    if (this.dialogRef) {
      this.dialogRef.close(value);
      return;
    }

    this.closed.emit(value);
  }
}
