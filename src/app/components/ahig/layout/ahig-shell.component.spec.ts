import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type AhigNavItem } from '../navigation/ahig-navigation-bar.component';
import { AhigShellComponent } from './ahig-shell.component';

@Component({
  imports: [AhigShellComponent],
  template: `
    <ahig-shell
      brandName="Portal AHIG"
      [items]="items"
      [(activeValue)]="active"
    >
      <div class="shell-body">Conteúdo principal</div>
    </ahig-shell>
  `,
})
class ShellHostComponent {
  readonly active = signal('home');
  readonly items: readonly AhigNavItem[] = [
    { label: 'Início', value: 'home', icon: 'apple' },
    { label: 'Agenda', value: 'agenda', icon: 'calendar' },
  ];
}

describe('AhigShellComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShellHostComponent],
    }).compileComponents();
  });

  it('should project main content and coordinate sidebar item selection', async () => {
    const fixture = TestBed.createComponent(ShellHostComponent);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.shell-body')?.textContent).toContain('Conteúdo principal');

    const secondItem = el.querySelectorAll('.ahig-sb__nav button')[1] as HTMLButtonElement;
    secondItem.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.active()).toBe('agenda');
  });
});
