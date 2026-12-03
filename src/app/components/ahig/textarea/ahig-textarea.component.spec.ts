import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigTextareaComponent } from './ahig-textarea.component';

@Component({
  imports: [ReactiveFormsModule, AhigTextareaComponent],
  template: `
    <ahig-textarea
      label="Observações"
      [formControl]="ctrl"
      [maxLength]="100"
      showCharacterCount
    />
  `,
})
class TextareaCvaHostComponent {
  readonly ctrl = new FormControl('Inicial', { nonNullable: true });
}

describe('AhigTextareaComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigTextareaComponent, TextareaCvaHostComponent],
    }).compileComponents();
  });

  it('should integrate with ReactiveFormsModule via CVA and show character count', async () => {
    const fixture = TestBed.createComponent(TextareaCvaHostComponent);
    await fixture.whenStable();

    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea.value).toBe('Inicial');
    expect(fixture.nativeElement.querySelector('.ahig-textarea__count')?.textContent).toContain('7 / 100');

    textarea.value = 'Novo texto';
    textarea.dispatchEvent(new Event('input'));
    textarea.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(fixture.componentInstance.ctrl.value).toBe('Novo texto');
    expect(fixture.componentInstance.ctrl.touched).toBe(true);
  });

  it('should expose error with role=alert and aria-invalid', async () => {
    const fixture = TestBed.createComponent(AhigTextareaComponent);
    fixture.componentRef.setInput('label', 'Descrição');
    fixture.componentRef.setInput('error', 'Campo obrigatório.');
    await fixture.whenStable();

    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    const alert = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(textarea.getAttribute('aria-invalid')).toBe('true');
    expect(alert.textContent).toContain('Campo obrigatório.');
  });
});
