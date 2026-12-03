import { TestBed } from '@angular/core/testing';
import { AhigTabComponent } from './ahig-tab.component';

describe('AhigTabComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AhigTabComponent],
    }).compileComponents();
  });

  it('should emit selected output when clicked', async () => {
    const fixture = TestBed.createComponent(AhigTabComponent);
    fixture.componentRef.setInput('value', 'details');
    await fixture.whenStable();

    let picked = '';
    fixture.componentInstance.selected.subscribe((val) => {
      picked = val;
    });

    (fixture.nativeElement.querySelector('button[role="tab"]') as HTMLButtonElement).click();
    expect(picked).toBe('details');
  });
});
