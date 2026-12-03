import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AhigBadgeComponent,
  AhigButtonComponent,
  AhigDialogComponent,
  AhigDialogDoubleComponent,
  AhigDialogRef,
  AhigIconComponent,
  AhigSegmentedControlComponent,
  AhigSliderComponent,
  AhigTextFieldComponent,
  AhigToggleComponent,
  type AhigSegmentOption,
} from '../../components/ahig';
import { LiquidGlassDirective } from '../../core/glass';

@Component({
  selector: 'ahig-showcase-single-dialog',
  imports: [
    AhigDialogComponent,
    AhigButtonComponent,
    AhigBadgeComponent,
    AhigIconComponent,
    AhigSliderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ahig-dialog
      title="Dialog Ancorado no Botão"
      subtitle="Arraste pelo cabeçalho ou redimensione pelo canto"
      icon="sparkles"
    >
      <div class="demo-dialog__stack">
        <div class="ahig-row">
          <ahig-badge tone="accent">GSAP GPU Origin</ahig-badge>
          <ahig-badge tone="neutral">CdkDrag + ResizeObserver</ahig-badge>
        </div>

        <p class="demo-dialog__copy">
          Este diálogo leu o <code>DOMRect</code> exato do botão que o abriu. Ao fechar, ele
          retorna em direção à mesma origem usando apenas <code>transform</code> e <code>opacity</code>.
        </p>

        <ahig-slider
          label="Intensidade simulada"
          unit="%"
          [min]="0"
          [max]="100"
          [(value)]="level"
        />
      </div>

      <ng-container ahigDialogActions>
        <ahig-button variant="glass" (pressed)="close()">Fechar</ahig-button>
        <ahig-button variant="prominent" (pressed)="confirm()">
          <ahig-icon name="check" [size]="15" />
          Aplicar ({{ level() }}%)
        </ahig-button>
      </ng-container>
    </ahig-dialog>
  `,
  styles: `
    .demo-dialog__stack {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-3);
    }

    .demo-dialog__copy {
      font-size: var(--ahig-font-size-subhead);
      line-height: var(--ahig-line-height-subhead);
      color: var(--ahig-label-secondary);
    }

    .demo-dialog__copy code {
      font-family: var(--ahig-font-mono);
      font-size: var(--ahig-font-size-caption1);
      color: var(--ahig-label-primary);
    }
  `,
})
export class ShowcaseSingleDialogComponent {
  private readonly dialogRef = inject(AhigDialogRef<number | undefined>);
  readonly level = signal(72);

  close(): void {
    this.dialogRef.close();
  }

  confirm(): void {
    this.dialogRef.close(this.level());
  }
}

@Component({
  selector: 'ahig-showcase-double-dialog',
  imports: [
    ReactiveFormsModule,
    LiquidGlassDirective,
    AhigDialogDoubleComponent,
    AhigButtonComponent,
    AhigBadgeComponent,
    AhigIconComponent,
    AhigTextFieldComponent,
    AhigToggleComponent,
    AhigSegmentedControlComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ahig-dialog-double
      #doubleShell
      title="Inspector Double (Main + Aside)"
      subtitle="Layout Double adaptado de dialogs-double.md para Liquid Glass"
      asideTitle="Novo Item Contextual"
      icon="panel-right"
    >
      <div class="double-demo__main">
        <div class="double-demo__banner" ahigGlass="surface-card">
          <div class="double-demo__banner-copy">
            <ahig-badge tone="accent">Main + Aside</ahig-badge>
            <p>
              Em telas ≥ 768px o painel lateral abre lado a lado via <strong>GSAP Flip</strong>.
              Em mobile, entra em overlay cobrindo o Main com scrim.
            </p>
          </div>
          <ahig-button variant="tinted" size="compact" (pressed)="doubleShell.openAside()">
            <ahig-icon name="plus" [size]="14" />
            Abrir Aside
          </ahig-button>
        </div>

        <div class="double-demo__list">
          @for (item of items(); track item.id) {
            <div class="double-demo__row" ahigGlass="surface-input">
              <div class="double-demo__row-text">
                <strong>{{ item.title }}</strong>
                <span>{{ item.preset }}</span>
              </div>
              <ahig-badge [tone]="item.active ? 'success' : 'neutral'">
                {{ item.active ? 'Ativo' : 'Rascunho' }}
              </ahig-badge>
            </div>
          }
        </div>
      </div>

      <ng-container ahigDialogActions>
        <ahig-button variant="glass" (pressed)="close()">Fechar</ahig-button>
        <ahig-button variant="prominent" (pressed)="doubleShell.openAside()">
          <ahig-icon name="panel-right" [size]="15" />
          Adicionar no Aside
        </ahig-button>
      </ng-container>

      <!-- ASIDE CONTENT -->
      <div ngProjectAs="[ahigDialogAside]" [formGroup]="asideForm" class="double-demo__aside-form">
        <div class="double-demo__context-box" ahigGlass="surface-card">
          <span class="double-demo__context-label">Contexto selecionado</span>
          <strong>Catálogo AHIG Liquid Glass</strong>
        </div>

        <ahig-text-field
          label="Nome do componente"
          placeholder="Ex.: ahig-sheet"
          formControlName="title"
          required
          [error]="titleError()"
        />

        <div class="double-demo__field-group">
          <span class="double-demo__field-label">Preset óptico</span>
          <ahig-segmented-control
            fullWidth
            [options]="presetOptions"
            formControlName="preset"
          />
        </div>

        <ahig-toggle
          label="Publicar como ativo"
          description="Exibir badge verde no painel principal"
          formControlName="active"
        />
      </div>

      <ng-container ahigDialogAsideActions>
        <ahig-button variant="glass" (pressed)="doubleShell.closeAside()">Cancelar</ahig-button>
        <ahig-button
          variant="prominent"
          [disabled]="asideForm.invalid"
          (pressed)="addItem()"
        >
          <ahig-icon name="check" [size]="15" />
          Confirmar
        </ahig-button>
      </ng-container>
    </ahig-dialog-double>
  `,
  styles: `
    .double-demo__main {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-4);
    }

    .double-demo__banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-space-3);
      padding: var(--ahig-space-4);
      border-radius: var(--ahig-radius-md);
    }

    .double-demo__banner-copy {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-2);
      flex: 1 1 240px;
      min-width: 0;
    }

    .double-demo__banner-copy p {
      font-size: var(--ahig-font-size-footnote);
      color: var(--ahig-label-secondary);
    }

    .double-demo__list {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-2);
    }

    .double-demo__row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-space-3);
      padding: var(--ahig-space-3) var(--ahig-space-4);
      border-radius: var(--ahig-radius-md);
    }

    .double-demo__row-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .double-demo__row-text strong {
      font-size: var(--ahig-font-size-subhead);
    }

    .double-demo__row-text span {
      font-family: var(--ahig-font-mono);
      font-size: var(--ahig-font-size-caption1);
      color: var(--ahig-label-secondary);
    }

    .double-demo__aside-form {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-4);
    }

    .double-demo__context-box {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: var(--ahig-space-3);
      border-radius: var(--ahig-radius-sm);
      background-color: var(--ahig-accent-soft);
    }

    .double-demo__context-label {
      font-size: var(--ahig-font-size-caption2);
      color: var(--ahig-label-secondary);
    }

    .double-demo__field-group {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-gap-tight);
    }

    .double-demo__field-label {
      font-size: var(--ahig-font-size-footnote);
      font-weight: var(--ahig-font-weight-semibold);
      color: var(--ahig-label-secondary);
    }
  `,
})
export class ShowcaseDoubleDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(AhigDialogRef<void>);
  private readonly doubleShell = viewChild.required<AhigDialogDoubleComponent>('doubleShell');

  readonly presetOptions: readonly AhigSegmentOption[] = [
    { value: 'surface-card', label: 'Card' },
    { value: 'surface-sheet', label: 'Sheet' },
    { value: 'button-pill', label: 'Pill' },
  ];

  readonly items = signal([
    { id: 1, title: 'ahig-button', preset: 'button-pill', active: true },
    { id: 2, title: 'ahig-segmented-control', preset: 'surface-capsule', active: true },
    { id: 3, title: 'ahig-dialog-double', preset: 'surface-modal', active: true },
  ]);

  readonly asideForm = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    preset: ['surface-card'],
    active: [true],
  });

  titleError(): string {
    const ctrl = this.asideForm.controls.title;
    return ctrl.touched && ctrl.invalid ? 'Informe o nome.' : '';
  }

  addItem(): void {
    if (this.asideForm.invalid) {
      this.asideForm.markAllAsTouched();
      return;
    }
    const val = this.asideForm.getRawValue();
    this.items.update((list) => [
      ...list,
      { id: Date.now(), title: val.title, preset: val.preset, active: val.active },
    ]);
    this.asideForm.reset({ title: '', preset: 'surface-card', active: true });
    this.doubleShell().closeAside();
  }

  close(): void {
    this.dialogRef.close();
  }
}
