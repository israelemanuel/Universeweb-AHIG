import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Injectable,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';

export type AhigToastTone = 'success' | 'error' | 'info' | 'warning';

export interface AhigToastAction {
  readonly label: string;
  readonly handler: () => void;
}

export interface AhigToastOptions {
  readonly tone?: AhigToastTone;
  /** Duração em ms; `0` mantém o toast até ação/close. Padrão: 4500. */
  readonly duration?: number;
  readonly action?: AhigToastAction;
}

export interface AhigToast {
  readonly id: string;
  readonly message: string;
  readonly tone: AhigToastTone;
  readonly duration: number;
  readonly action?: AhigToastAction;
}

/**
 * Serviço de toasts global — estado por signals e timers limpos no destroy.
 *
 * O container `ahig-toast` deve ser montado uma vez no root do app consumidor.
 * `dismiss(id)` marca o toast como saindo; o item anima a saída e chama
 * `remove(id)`. Há um fallback que remove o toast mesmo se o container não
 * estiver montado.
 */
@Injectable({ providedIn: 'root' })
export class AhigToastService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly toastSignal = signal<readonly AhigToast[]>([]);
  private readonly dismissingSignal = signal<ReadonlySet<string>>(new Set());

  private readonly timers = new Map<string, number>();
  private readonly fallbackTimers = new Map<string, number>();
  private counter = 0;

  readonly toasts = this.toastSignal.asReadonly();
  readonly dismissing = this.dismissingSignal.asReadonly();

  constructor() {
    this.destroyRef.onDestroy(() => this.clear());
  }

  show(message: string, options: AhigToastOptions = {}): string {
    const id = `ahig-toast-${++this.counter}`;
    const toast: AhigToast = {
      id,
      message,
      tone: options.tone ?? 'info',
      duration: options.duration ?? 4500,
      action: options.action,
    };

    this.toastSignal.update((current) => [...current, toast]);

    if (this.isBrowser && toast.duration > 0) {
      const timer = this.document.defaultView?.setTimeout(() => {
        this.timers.delete(id);
        this.dismiss(id);
      }, toast.duration);

      if (timer !== undefined) {
        this.timers.set(id, timer);
      }
    }

    return id;
  }

  success(message: string, options: AhigToastOptions = {}): string {
    return this.show(message, { ...options, tone: 'success' });
  }

  error(message: string, options: AhigToastOptions = {}): string {
    return this.show(message, { ...options, tone: 'error' });
  }

  warning(message: string, options: AhigToastOptions = {}): string {
    return this.show(message, { ...options, tone: 'warning' });
  }

  info(message: string, options: AhigToastOptions = {}): string {
    return this.show(message, { ...options, tone: 'info' });
  }

  /** Inicia a saída animada do toast (o item chama `remove` ao terminar). */
  dismiss(id: string): void {
    if (!this.toastSignal().some((toast) => toast.id === id)) {
      return;
    }

    this.clearTimer(id);

    if (this.dismissingSignal().has(id)) {
      return;
    }

    this.dismissingSignal.update((current) => new Set(current).add(id));

    // Fallback: se o container não estiver montado (ou a animação falhar),
    // remove após 1s para não vazar estado.
    if (this.isBrowser) {
      const timer = this.document.defaultView?.setTimeout(() => {
        this.fallbackTimers.delete(id);
        this.remove(id);
      }, 1000);

      if (timer !== undefined) {
        this.fallbackTimers.set(id, timer);
      }
    }
  }

  /** Remove imediatamente (usado pelo item ao fim da animação). */
  remove(id: string): void {
    this.clearTimer(id);
    this.clearFallback(id);
    this.toastSignal.update((current) => current.filter((toast) => toast.id !== id));
    this.dismissingSignal.update((current) => {
      if (!current.has(id)) {
        return current;
      }
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  }

  /** Remove todos os toasts e timers. */
  clear(): void {
    for (const timer of this.timers.values()) {
      this.document.defaultView?.clearTimeout(timer);
    }
    for (const timer of this.fallbackTimers.values()) {
      this.document.defaultView?.clearTimeout(timer);
    }

    this.timers.clear();
    this.fallbackTimers.clear();
    this.toastSignal.set([]);
    this.dismissingSignal.set(new Set());
  }

  private clearTimer(id: string): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) {
      this.document.defaultView?.clearTimeout(timer);
      this.timers.delete(id);
    }
  }

  private clearFallback(id: string): void {
    const timer = this.fallbackTimers.get(id);
    if (timer !== undefined) {
      this.document.defaultView?.clearTimeout(timer);
      this.fallbackTimers.delete(id);
    }
  }
}
