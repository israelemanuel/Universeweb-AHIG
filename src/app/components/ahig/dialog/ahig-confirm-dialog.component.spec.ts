import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AhigConfirmDialogComponent } from './ahig-confirm-dialog.component';
import { AhigConfirmDialogService } from './ahig-confirm-dialog.service';
import { AHIG_DIALOG_DATA, AhigDialogRef, AhigDialogService } from './ahig-dialog.service';

describe('AhigConfirmDialog', () => {
  it('should render tone, labels and close with true on confirm', async () => {
    const close = vi.fn();
    await TestBed.configureTestingModule({
      providers: [
        {
          provide: AhigDialogRef,
          useValue: { close, registerCloseHandler: () => undefined },
        },
        {
          provide: AHIG_DIALOG_DATA,
          useValue: {
            title: 'Excluir item',
            message: 'Esta ação não pode ser desfeita.',
            confirmLabel: 'Excluir',
            cancelLabel: 'Cancelar',
            tone: 'destructive',
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AhigConfirmDialogComponent);
    await fixture.whenStable();

    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ) as HTMLButtonElement[];
    const confirm = buttons.find((button) => button.textContent?.includes('Excluir'));
    expect(confirm).toBeTruthy();
    confirm?.click();
    expect(close).toHaveBeenCalledWith(true);
    expect(fixture.nativeElement.textContent).toContain('Excluir item');
  });

  it('service should resolve false when dialog closes without confirmation', async () => {
    const open = vi.fn(() => ({ afterClosed$: of(undefined) }));
    await TestBed.configureTestingModule({
      providers: [{ provide: AhigDialogService, useValue: { open } }],
    }).compileComponents();

    const service = TestBed.inject(AhigConfirmDialogService);
    const result = await service.confirm({ title: 'T', message: 'M' });
    expect(result).toBe(false);
    expect(open).toHaveBeenCalled();
  });
});
