import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { GlassPreferencesService } from '../../../core/glass/glass-preferences.service';

interface AhigCounterCell {
  readonly char: string;
  readonly digit: number | null;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/**
 * AHIG Counter — número com dígitos em rolagem vertical (`translate3d`).
 * Sob `reduceMotion`, a rolagem é desativada e o valor final aparece direto.
 */
@Component({
  selector: 'ahig-counter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ahig-counter"
      [class.ahig-counter--instant]="prefs.reduceMotion()"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      [attr.aria-label]="formatted()"
    >
      <span class="ahig-counter__visual" aria-hidden="true">
        @for (cell of cells(); track $index) {
          @if (cell.digit !== null) {
            <span class="ahig-counter__digit">
              <span
                class="ahig-counter__strip"
                [style.transform]="'translate3d(0,' + -cell.digit * 10 + '%,0)'"
              >
                @for (digit of digits; track digit) {
                  <span class="ahig-counter__value">{{ digit }}</span>
                }
              </span>
            </span>
          } @else {
            <span class="ahig-counter__separator">{{ cell.char }}</span>
          }
        }
      </span>
    </span>
  `,
  styles: `
    :host {
      display: inline-block;
      vertical-align: middle;
      font-family: var(--ahig-font-mono, var(--ahig-font-sans));
      color: var(--ahig-label-primary);
    }

    :host([hidden]) {
      display: none;
    }

    :host,
    :host *,
    :host *::before,
    :host *::after {
      box-sizing: border-box;
    }

    .ahig-counter {
      display: inline-flex;
      align-items: baseline;
      font-variant-numeric: tabular-nums;
      font-weight: var(--ahig-font-weight-bold);
      letter-spacing: var(--ahig-tracking-tight);
      line-height: 1;
      white-space: pre;
    }

    .ahig-counter__visual {
      display: inline-flex;
      align-items: baseline;
      overflow: hidden;
    }

    .ahig-counter__digit {
      display: inline-block;
      height: 1em;
      width: 0.62em;
      overflow: hidden;
      vertical-align: baseline;
    }

    .ahig-counter__strip {
      display: flex;
      flex-direction: column;
      transition: transform 700ms var(--ahig-ease-spring);
    }

    .ahig-counter__value {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 1em;
      line-height: 1;
    }

    .ahig-counter__separator {
      display: inline-block;
      line-height: 1;
    }

    .ahig-counter--instant .ahig-counter__strip {
      transition: none;
    }
  `,
})
export class AhigCounterComponent {
  readonly prefs = inject(GlassPreferencesService);

  readonly value = input<number>(0);
  readonly locale = input<string>('pt-BR');
  readonly decimals = input<number>(0);
  readonly prefix = input<string>('');
  readonly suffix = input<string>('');

  readonly digits = DIGITS;

  readonly formatted = computed(() => {
    const decimals = Math.max(0, Math.min(6, Math.trunc(this.decimals())));
    const number = new Intl.NumberFormat(this.locale(), {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(this.value());

    return `${this.prefix()}${number}${this.suffix()}`;
  });

  readonly cells = computed<readonly AhigCounterCell[]>(() =>
    [...this.formatted()].map((char) => {
      const digit = /\d/.test(char) ? Number(char) : null;
      return { char, digit };
    }),
  );
}
