import { TestBed } from '@angular/core/testing';
import { AhigToastComponent } from './ahig-toast.component';
import { AhigToastService } from './ahig-toast.service';

describe('AhigToast', () => {
  let service: AhigToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AhigToastComponent] });
    service = TestBed.inject(AhigToastService);
    service.clear();
  });

  afterEach(() => service.clear());

  it('should show, dismiss and remove a toast', () => {
    const id = service.success('Tudo certo');
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0]?.tone).toBe('success');

    service.dismiss(id);
    expect(service.dismissing().has(id)).toBe(true);

    service.remove(id);
    expect(service.toasts().length).toBe(0);
    expect(service.dismissing().has(id)).toBe(false);
  });

  it('should render an aria-live status with actions', async () => {
    const fixture = TestBed.createComponent(AhigToastComponent);
    const action = vi.fn();

    service.show('Item salvo', {
      tone: 'success',
      action: { label: 'Desfazer', handler: action },
    });
    await fixture.whenStable();

    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(status).toBeTruthy();
    expect(status.textContent).toContain('Item salvo');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.getAttribute('data-glass-preset')).toBe('surface-capsule');
    expect(status.getAttribute('data-glass-refraction')).toBeNull();
    expect(status.style.getPropertyValue('--ahig-glass-filter')).toBe(
      'url("#ahig-glass-surface-capsule")',
    );

    const actionButton = Array.from(status.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Desfazer'),
    ) as HTMLButtonElement;
    actionButton.click();
    expect(action).toHaveBeenCalled();
  });
});
