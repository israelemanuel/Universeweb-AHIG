import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AhigProgressComponent } from './ahig-progress.component';

@Component({
  imports: [AhigProgressComponent],
  template: `<ahig-progress [value]="40" ariaLabel="Upload" />`,
})
class ProgressHostComponent {}

describe('AhigProgress', () => {
  it('should expose an accessible progressbar name and value', async () => {
    await TestBed.configureTestingModule({ imports: [ProgressHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ProgressHostComponent);
    await fixture.whenStable();

    const bar = fixture.nativeElement.querySelector('[role="progressbar"]') as HTMLElement;
    expect(bar.getAttribute('aria-label')).toBe('Upload');
    expect(bar.getAttribute('aria-valuenow')).toBe('40');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
  });
});
