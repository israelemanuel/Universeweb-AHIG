import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import {
  type ActivatedRouteSnapshot,
  NavigationEnd,
  Router,
  provideRouter,
  type ViewTransitionInfo,
} from '@angular/router';
import { Subject } from 'rxjs';
import { GlassPreferencesService } from '../glass/glass-preferences.service';
import { AhigViewTransitionService } from './view-transition-direction';

function fakeRoute(path: string, vtLevel?: number, child?: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  return {
    url: path ? [{ path } as never] : [],
    data: vtLevel !== undefined ? { vtLevel } : {},
    firstChild: child ?? null,
  } as unknown as ActivatedRouteSnapshot;
}

function createTransitionMock(): {
  transition: ViewTransition;
  resolveFinished: () => void;
} {
  let resolveFinished!: () => void;
  const finished = new Promise<void>((resolve) => {
    resolveFinished = resolve;
  });

  const transition = {
    finished,
    ready: Promise.resolve(),
    updateCallbackDone: Promise.resolve(),
    skipTransition: () => undefined,
  } as unknown as ViewTransition;

  return { transition, resolveFinished };
}

describe('AhigViewTransitionService', () => {
  let events$: Subject<unknown>;
  let service: AhigViewTransitionService;
  let prefs: GlassPreferencesService;
  let doc: Document;

  beforeEach(() => {
    events$ = new Subject<unknown>();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: Router,
          useValue: { events: events$.asObservable() },
        },
      ],
    });

    service = TestBed.inject(AhigViewTransitionService);
    prefs = TestBed.inject(GlassPreferencesService);
    doc = TestBed.inject(DOCUMENT);

    prefs.setReduceMotion(false);
    doc.documentElement.removeAttribute('data-reduce-motion');
    doc.documentElement.removeAttribute('data-ahig-vt-direction');
    doc.documentElement.removeAttribute('data-ahig-vt-lens');
    doc.documentElement.style.removeProperty('--ahig-vt-origin-x');
    doc.documentElement.style.removeProperty('--ahig-vt-origin-y');
  });

  afterEach(() => {
    doc.body.innerHTML = '';
    doc.documentElement.removeAttribute('data-reduce-motion');
    doc.documentElement.removeAttribute('data-ahig-vt-direction');
    doc.documentElement.removeAttribute('data-ahig-vt-lens');
    doc.documentElement.style.removeProperty('--ahig-vt-origin-x');
    doc.documentElement.style.removeProperty('--ahig-vt-origin-y');
  });

  it('uses lens with centered 50% origin for non-nested sibling routes and cleans up on finish', async () => {
    const { transition, resolveFinished } = createTransitionMock();
    const from = fakeRoute('', undefined, fakeRoute('login'));
    const to = fakeRoute('', undefined, fakeRoute('showcase'));

    const main = doc.createElement('main');
    const heading = doc.createElement('h1');
    heading.textContent = 'Showcase';
    main.appendChild(heading);
    doc.body.appendChild(main);

    service.handleTransitionCreated({ transition, from, to } as ViewTransitionInfo);

    expect(doc.documentElement.getAttribute('data-ahig-vt-direction')).toBe('lens');
    expect(doc.documentElement.style.getPropertyValue('--ahig-vt-origin-x')).toBe('50%');
    expect(doc.documentElement.style.getPropertyValue('--ahig-vt-origin-y')).toBe('50%');
    expect(doc.documentElement.getAttribute('data-ahig-vt-lens')).toBeNull();

    events$.next(new NavigationEnd(1, '/showcase', '/showcase'));
    expect(doc.documentElement.getAttribute('data-ahig-vt-lens')).toBe('active');

    resolveFinished();
    await transition.finished;
    await Promise.resolve();

    expect(doc.documentElement.getAttribute('data-ahig-vt-lens')).toBeNull();
    expect(doc.documentElement.getAttribute('data-ahig-vt-direction')).toBeNull();
    expect(doc.documentElement.style.getPropertyValue('--ahig-vt-origin-x')).toBe('');
    expect(heading.getAttribute('tabindex')).toBe('-1');
    expect(doc.activeElement).toBe(heading);
  });

  it('applies custom origin once when setOrigin is called (e.g. from future aside)', async () => {
    const { transition, resolveFinished } = createTransitionMock();
    const from = fakeRoute('', undefined, fakeRoute('login'));
    const to = fakeRoute('', undefined, fakeRoute('studio'));

    service.setOrigin(140, 280);
    service.handleTransitionCreated({ transition, from, to } as ViewTransitionInfo);

    expect(doc.documentElement.style.getPropertyValue('--ahig-vt-origin-x')).toBe('140px');
    expect(doc.documentElement.style.getPropertyValue('--ahig-vt-origin-y')).toBe('280px');

    resolveFinished();
    await transition.finished;
    await Promise.resolve();

    const next = createTransitionMock();
    service.handleTransitionCreated({ transition: next.transition, from: to, to: from } as ViewTransitionInfo);
    expect(doc.documentElement.style.getPropertyValue('--ahig-vt-origin-x')).toBe('50%');
    expect(doc.documentElement.style.getPropertyValue('--ahig-vt-origin-y')).toBe('50%');

    next.resolveFinished();
    await next.transition.finished;
  });

  it('uses push/pop when hierarchy level changes and does not activate lens', async () => {
    const { transition, resolveFinished } = createTransitionMock();
    const from = fakeRoute('', 1);
    const to = fakeRoute('', 2);

    service.handleTransitionCreated({ transition, from, to } as ViewTransitionInfo);
    events$.next(new NavigationEnd(1, '/detail', '/detail'));

    expect(doc.documentElement.getAttribute('data-ahig-vt-direction')).toBe('push');
    expect(doc.documentElement.getAttribute('data-ahig-vt-lens')).toBeNull();

    resolveFinished();
    await transition.finished;

    const back = createTransitionMock();
    service.handleTransitionCreated({ transition: back.transition, from: to, to: from } as ViewTransitionInfo);
    expect(doc.documentElement.getAttribute('data-ahig-vt-direction')).toBe('pop');

    back.resolveFinished();
    await back.transition.finished;
  });

  it('skips lens activation when reduceMotion is enabled', async () => {
    prefs.setReduceMotion(true);
    const { transition, resolveFinished } = createTransitionMock();
    const from = fakeRoute('', undefined, fakeRoute('login'));
    const to = fakeRoute('', undefined, fakeRoute('showcase'));

    service.handleTransitionCreated({ transition, from, to } as ViewTransitionInfo);
    events$.next(new NavigationEnd(1, '/showcase', '/showcase'));

    expect(doc.documentElement.getAttribute('data-ahig-vt-lens')).toBeNull();

    resolveFinished();
    await transition.finished;
  });
});
