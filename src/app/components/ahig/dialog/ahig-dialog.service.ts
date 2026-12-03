import { Overlay, type OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ElementRef,
  Injectable,
  InjectionToken,
  Injector,
  PLATFORM_ID,
  type Type,
  inject,
} from '@angular/core';
import { Subject } from 'rxjs';
import { GsapPresetsService } from '../../../core/animations/gsap-presets';

export const AHIG_DIALOG_DATA = new InjectionToken<unknown>('AHIG_DIALOG_DATA');

export interface AhigDialogRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface AhigDialogConfig<D = unknown> {
  /** Elemento ou retângulo do botão responsável pela abertura do dialog. */
  readonly trigger?: HTMLElement | ElementRef<HTMLElement> | DOMRect | AhigDialogRect | null;
  readonly data?: D;
  readonly disableClose?: boolean;
  readonly variant?: 'single' | 'double';
  readonly maxWidth?: string;
  readonly maxHeight?: string;
  readonly ariaLabel?: string;
}

export class AhigDialogRef<R = unknown> {
  private readonly closedSubject = new Subject<R | undefined>();
  readonly afterClosed$ = this.closedSubject.asObservable();

  private closeHandler?: (result?: R) => void;
  private closing = false;

  constructor(
    readonly overlayRef: OverlayRef,
    readonly triggerRect: AhigDialogRect | null,
    readonly disableClose: boolean,
  ) {}

  /** Registrado pelo shell do dialog para animar a saída de volta ao botão gatilho. */
  registerCloseHandler(handler: (result?: R) => void): void {
    this.closeHandler = handler;
  }

  close(result?: R): void {
    if (this.closing) return;
    this.closing = true;
    if (this.closeHandler) {
      this.closeHandler(result);
    } else {
      this.finishClose(result);
    }
  }

  finishClose(result?: R): void {
    this.overlayRef.dispose();
    this.closedSubject.next(result);
    this.closedSubject.complete();
  }
}

@Injectable({ providedIn: 'root' })
export class AhigDialogService {
  private readonly overlay = inject(Overlay);
  private readonly parentInjector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  open<T, D = unknown, R = unknown>(
    component: Type<T>,
    config: AhigDialogConfig<D> = {},
  ): AhigDialogRef<R> {
    const triggerRect = this.resolveTriggerRect(config.trigger);
    const disableClose = config.disableClose ?? false;

    const positionStrategy = this.overlay
      .position()
      .global()
      .centerHorizontally()
      .centerVertically();

    const overlayRef = this.overlay.create({
      positionStrategy,
      hasBackdrop: true,
      backdropClass: 'ahig-dialog-backdrop',
      panelClass:
        config.variant === 'double'
          ? ['ahig-dialog-pane', 'ahig-dialog-pane--double']
          : ['ahig-dialog-pane'],
      scrollStrategy: this.overlay.scrollStrategies.block(),
      maxWidth: config.maxWidth ?? '99dvw',
      maxHeight: config.maxHeight ?? '99dvh',
    });

    const dialogRef = new AhigDialogRef<R>(overlayRef, triggerRect, disableClose);

    const injector = Injector.create({
      parent: this.parentInjector,
      providers: [
        { provide: AhigDialogRef, useValue: dialogRef },
        { provide: AHIG_DIALOG_DATA, useValue: config.data },
      ],
    });

    const portal = new ComponentPortal(component, null, injector);
    overlayRef.attach(portal);

    if (!disableClose) {
      overlayRef.backdropClick().subscribe(() => dialogRef.close());
    }

    overlayRef.keydownEvents().subscribe((event) => {
      if (event.key === 'Escape' && !disableClose) {
        event.preventDefault();
        dialogRef.close();
      }
    });

    // Animação de opacidade pura na GPU para o backdrop (blur fixo no CSS)
    if (this.isBrowser && overlayRef.backdropElement) {
      this.gsapPresets.from(
        overlayRef.backdropElement,
        { opacity: 0 },
        { duration: 0.22, ease: 'power2.out' },
      );
    }

    return dialogRef;
  }

  private resolveTriggerRect(
    trigger: AhigDialogConfig['trigger'],
  ): AhigDialogRect | null {
    if (!this.isBrowser || !trigger) return null;

    if (trigger instanceof ElementRef) {
      return this.toRect(trigger.nativeElement.getBoundingClientRect());
    }

    const view = this.document.defaultView;
    if (view && trigger instanceof view.HTMLElement) {
      return this.toRect(trigger.getBoundingClientRect());
    }

    if (typeof (trigger as HTMLElement).getBoundingClientRect === 'function') {
      return this.toRect((trigger as HTMLElement).getBoundingClientRect());
    }

    if (
      typeof (trigger as AhigDialogRect).left === 'number' &&
      typeof (trigger as AhigDialogRect).top === 'number'
    ) {
      return this.toRect(trigger as AhigDialogRect);
    }

    return null;
  }

  private toRect(rect: AhigDialogRect): AhigDialogRect {
    return {
      left: rect.left,
      top: rect.top,
      width: Math.max(24, rect.width),
      height: Math.max(24, rect.height),
    };
  }
}
