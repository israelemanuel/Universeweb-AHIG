import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AHIG_DIALOG_DATA,
  AhigBadgeComponent,
  AhigButtonComponent,
  AhigDialogComponent,
  AhigDialogRef,
  AhigIconComponent,
  AhigTextFieldComponent,
} from '../../components/ahig';

export interface LoginRecoveryData {
  readonly email?: string;
}

@Component({
  selector: 'ahig-login-recovery-dialog',
  imports: [
    ReactiveFormsModule,
    AhigDialogComponent,
    AhigTextFieldComponent,
    AhigButtonComponent,
    AhigIconComponent,
    AhigBadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ahig-dialog
      title="Recuperar Acesso"
      subtitle="Este diálogo anima na GPU a partir da posição do botão"
      icon="shield"
    >
      @if (sent()) {
        <div class="recovery-done">
          <ahig-badge tone="success">Link enviado</ahig-badge>
          <p class="recovery-copy">
            Enviamos as instruções de verificação para
            <strong>{{ form.controls.email.value }}</strong>.
          </p>
        </div>
      } @else {
        <form [formGroup]="form" class="recovery-form" (ngSubmit)="submit()">
          <p class="recovery-copy">
            Informe o e-mail corporativo ou Apple ID vinculado para receber um código de acesso único.
          </p>
          <ahig-text-field
            label="E-mail da conta"
            type="email"
            leadingIcon="mail"
            placeholder="nome@empresa.com"
            autocomplete="email"
            formControlName="email"
            required
            [error]="emailError()"
          />
        </form>
      }

      <ng-container ahigDialogActions>
        <ahig-button variant="glass" (pressed)="close()">
          {{ sent() ? 'Concluir' : 'Cancelar' }}
        </ahig-button>
        @if (!sent()) {
          <ahig-button
            variant="prominent"
            [disabled]="form.invalid"
            (pressed)="submit()"
          >
            <ahig-icon name="arrow-right" [size]="16" />
            Enviar Código
          </ahig-button>
        }
      </ng-container>
    </ahig-dialog>
  `,
  styles: `
    .recovery-form,
    .recovery-done {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-3);
    }

    .recovery-copy {
      font-size: var(--ahig-font-size-subhead);
      line-height: var(--ahig-line-height-subhead);
      color: var(--ahig-label-secondary);
    }
  `,
})
export class LoginRecoveryDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(AhigDialogRef<string | undefined>);
  private readonly data = inject<LoginRecoveryData | null>(AHIG_DIALOG_DATA, { optional: true });

  readonly sent = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: [this.data?.email ?? '', [Validators.required, Validators.email]],
  });

  emailError(): string {
    const ctrl = this.form.controls.email;
    if (!ctrl.touched || ctrl.valid) return '';
    return ctrl.hasError('required') ? 'Informe seu e-mail.' : 'E-mail inválido.';
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.sent.set(true);
  }

  close(): void {
    this.dialogRef.close(this.sent() ? this.form.controls.email.value : undefined);
  }
}
