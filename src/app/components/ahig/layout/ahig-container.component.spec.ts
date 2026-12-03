import { TestBed } from '@angular/core/testing';
import { AhigContainerComponent } from './ahig-container.component';

describe('AhigContainerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigContainerComponent],
    }).compileComponents();
  });

  it('should apply maxWidth presets and fullWidth override', async () => {
    const fixture = TestBed.createComponent(AhigContainerComponent);
    fixture.componentRef.setInput('maxWidth', 'reading');
    await fixture.whenStable();

    const box = fixture.nativeElement.querySelector('.ahig-container') as HTMLElement;
    expect(box.style.maxWidth).toBe('48rem');

    fixture.componentRef.setInput('fullWidth', true);
    await fixture.whenStable();
    expect(box.style.maxWidth).toBe('none');
  });
});
