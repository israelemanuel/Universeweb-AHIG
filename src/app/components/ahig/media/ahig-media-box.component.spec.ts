import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigMediaBoxComponent } from './ahig-media-box.component';

@Component({
  imports: [AhigMediaBoxComponent],
  template: `
    <ahig-media-box
      [type]="type()"
      src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4'%3E%3C/svg%3E"
      alt="Capa do projeto"
      caption="Legenda"
      subtitle="Subtítulo"
      badge="HDR"
      aspectRatio="4 / 3"
      [expandable]="expandable()"
      (expandPressed)="expandedCount.set(expandedCount() + 1)"
    />
  `,
})
class MediaHostComponent {
  readonly type = signal<'image' | 'video'>('image');
  readonly expandable = signal(true);
  readonly expandedCount = signal(0);
}

describe('AhigMediaBox', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MediaHostComponent] }).compileComponents();
  });

  it('should render an image with accessible alt, badge, caption and expand button', async () => {
    const fixture = TestBed.createComponent(MediaHostComponent);
    await fixture.whenStable();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img.alt).toBe('Capa do projeto');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(fixture.nativeElement.textContent).toContain('Legenda');
    expect(fixture.nativeElement.textContent).toContain('Subtítulo');
    expect(fixture.nativeElement.textContent).toContain('HDR');

    const expandBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Ampliar Capa do projeto"]',
    ) as HTMLButtonElement;
    expect(expandBtn).toBeTruthy();
    expandBtn.click();
    expect(fixture.componentInstance.expandedCount()).toBe(1);
  });

  it('should expose iOS video lens controls: play/pause, skip ±10s, mute, rate, fullscreen and scrubber', async () => {
    const fixture = TestBed.createComponent(MediaHostComponent);
    fixture.componentInstance.type.set('video');
    await fixture.whenStable();

    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];
    const labels = buttons.map((button) => button.getAttribute('aria-label') ?? '');

    expect(labels).toContain('Reproduzir vídeo');
    expect(labels).toContain('Voltar 10 segundos');
    expect(labels).toContain('Avançar 10 segundos');
    expect(labels).toContain('Ativar som');
    expect(labels).toContain('Tela cheia');
    expect(labels.some((label) => label.includes('Velocidade de reprodução'))).toBe(true);

    const scrubber = fixture.nativeElement.querySelector('input[type="range"]') as HTMLInputElement;
    expect(scrubber).toBeTruthy();
    expect(scrubber.getAttribute('aria-label')).toBe('Linha do tempo do vídeo');

    const rateBtn = buttons.find((button) =>
      button.getAttribute('aria-label')?.includes('Velocidade de reprodução'),
    ) as HTMLButtonElement;
    expect(rateBtn.textContent?.trim()).toBe('1×');
    rateBtn.click();
    await fixture.whenStable();
    expect(rateBtn.textContent?.trim()).toBe('1.25×');
  });
});
