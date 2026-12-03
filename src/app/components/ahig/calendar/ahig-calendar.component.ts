import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  PLATFORM_ID,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { AhigButtonComponent } from '../button/ahig-button.component';
import { AhigIconComponent } from '../icon/ahig-icon.component';
import {
  type AhigCalendarCell,
  addDays,
  addMonths,
  buildMonthWeeks,
  buildWeekRow,
  formatFullDayLabel,
  formatMonthYear,
  getWeekdayShortLabels,
  parseLocalDate,
  toDayKey,
} from './calendar-date.util';

export type AhigCalendarViewMode = 'month' | 'week' | 'day';
export type AhigCalendarEventTone = 'accent' | 'success' | 'warning' | 'destructive' | 'neutral';

export interface AhigCalendarEvent {
  readonly id: string;
  readonly date: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly startTime?: string;
  readonly tone?: AhigCalendarEventTone;
}

const TONE_COLOR_MAP: Readonly<Record<AhigCalendarEventTone, string>> = {
  accent: 'var(--ahig-accent)',
  success: 'var(--ahig-success)',
  warning: 'var(--ahig-warning)',
  destructive: 'var(--ahig-destructive)',
  neutral: 'var(--ahig-label-secondary)',
};

/**
 * AHIG Calendar — grade de calendário localizada via `Intl.DateTimeFormat`,
 * navegação por setas/Home/End/PageUp/PageDown e suporte a mês/semana/dia.
 */
@Component({
  selector: 'ahig-calendar',
  imports: [AhigButtonComponent, AhigIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cal" [class.cal--compact]="compact()">
      @if (showHeader()) {
        <header class="cal__head">
          <ahig-button
            icon
            size="compact"
            variant="plain"
            ariaLabel="Mês anterior"
            (pressed)="shiftMonth(-1)"
          >
            <ahig-icon name="chevron-left" [size]="16" />
          </ahig-button>

          <span class="cal__title" aria-live="polite">{{ headerTitle() }}</span>

          <ahig-button
            icon
            size="compact"
            variant="plain"
            ariaLabel="Próximo mês"
            (pressed)="shiftMonth(1)"
          >
            <ahig-icon name="chevron-right" [size]="16" />
          </ahig-button>
        </header>
      }

      @switch (viewMode()) {
        @case ('week') {
          <div class="cal__wgrid">
            @for (cell of weekCells(); track cell.key) {
              <div class="cal__wcol">
                <button
                  type="button"
                  class="cal__cell cal__cell--wk"
                  [class.cal__cell--sel]="cell.key === selectedDay()"
                  [class.cal__cell--today]="cell.isToday && cell.key !== selectedDay()"
                  [disabled]="cell.isDisabled"
                  [attr.aria-label]="ariaCellLabel(cell)"
                  [attr.aria-pressed]="cell.key === selectedDay()"
                  (click)="pickCell(cell)"
                >
                  <span class="cal__wday">{{ weekdayLabelFor(cell.date) }}</span>
                  <span class="cal__num">{{ cell.dayNumber }}</span>
                </button>

                @for (ev of eventsFor(cell.key); track ev.id) {
                  <button
                    type="button"
                    class="cal__ev"
                    [style.--ev-tone]="toneColor(ev.tone)"
                    (click)="eventSelected.emit(ev)"
                  >
                    <span class="cal__ev-title">{{ ev.startTime ? ev.startTime + ' ' : '' }}{{ ev.title }}</span>
                  </button>
                }
              </div>
            }
          </div>
        }

        @case ('day') {
          <div class="cal__daylist">
            @if (selectedDayEvents().length === 0) {
              <p class="cal__empty">Nenhum evento neste dia.</p>
            } @else {
              @for (ev of selectedDayEvents(); track ev.id) {
                <button
                  type="button"
                  class="cal__ev cal__ev--row"
                  [style.--ev-tone]="toneColor(ev.tone)"
                  (click)="eventSelected.emit(ev)"
                >
                  @if (ev.startTime) {
                    <span class="cal__ev-time">{{ ev.startTime }}</span>
                  }
                  <span class="cal__ev-copy">
                    <span class="cal__ev-title">{{ ev.title }}</span>
                    @if (ev.subtitle) {
                      <span class="cal__ev-sub">{{ ev.subtitle }}</span>
                    }
                  </span>
                </button>
              }
            }
          </div>
        }

        @default {
          <div
            #gridEl
            class="cal__grid"
            role="grid"
            [attr.aria-label]="headerTitle()"
          >
            <div class="cal__row" role="row">
              @for (label of weekdayLabels(); track label) {
                <span class="cal__dow" role="columnheader" aria-hidden="false">{{ label }}</span>
              }
            </div>

            @for (week of monthWeeks(); track $index) {
              <div class="cal__row" role="row">
                @for (cell of week; track cell.key) {
                  <div class="cal__gc" role="gridcell" [attr.aria-selected]="cell.key === selectedDay()">
                    <button
                      type="button"
                      class="cal__cell"
                      [class.cal__cell--out]="!cell.isCurrentMonth"
                      [class.cal__cell--wknd]="cell.isWeekend && cell.isCurrentMonth"
                      [class.cal__cell--today]="cell.isToday && cell.key !== selectedDay()"
                      [class.cal__cell--sel]="cell.key === selectedDay()"
                      [disabled]="cell.isDisabled"
                      [attr.data-day-key]="cell.key"
                      [attr.aria-label]="ariaCellLabel(cell)"
                      [attr.aria-current]="cell.isToday ? 'date' : null"
                      [attr.aria-disabled]="cell.isDisabled ? 'true' : null"
                      [tabindex]="cell.key === effectiveFocusedKey() ? 0 : -1"
                      (click)="pickCell(cell)"
                      (focus)="focusedKey.set(cell.key)"
                      (keydown)="onCellKeyDown($event, cell)"
                    >
                      <span class="cal__num">{{ cell.dayNumber }}</span>
                      @if (!compact() && (dayEventCount(cell.key) > 0 || holidaySet().has(cell.key))) {
                        <span class="cal__dots" aria-hidden="true">
                          @for (ev of topEventsFor(cell.key); track ev.id) {
                            <span
                              class="cal__dot"
                              [style.background-color]="cell.key === selectedDay() ? 'var(--ahig-label-on-accent)' : toneColor(ev.tone)"
                            ></span>
                          }
                          @if (holidaySet().has(cell.key) && dayEventCount(cell.key) === 0) {
                            <span
                              class="cal__dot"
                              [style.background-color]="cell.key === selectedDay() ? 'var(--ahig-label-on-accent)' : 'var(--ahig-warning)'"
                            ></span>
                          }
                        </span>
                      }
                    </button>
                  </div>
                }
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; font-family: var(--ahig-font-sans); color: var(--ahig-label-primary); }
    :host([hidden]) { display: none; }
    * { box-sizing: border-box; }
    p { margin: 0; }

    .cal { display: flex; flex-direction: column; gap: var(--ahig-space-2); min-width: 0; font-variant-numeric: tabular-nums; }
    .cal__head { display: flex; align-items: center; justify-content: space-between; gap: var(--ahig-space-2); }
    .cal__title { font-size: var(--ahig-font-size-subhead); font-weight: var(--ahig-font-weight-semibold); text-transform: capitalize; }

    .cal__grid { display: flex; flex-direction: column; gap: 4px; }
    .cal__row, .cal__wgrid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
    .cal__dow { text-align: center; padding: 4px 0; font-size: var(--ahig-font-size-caption2); font-weight: var(--ahig-font-weight-semibold); text-transform: uppercase; color: var(--ahig-label-secondary); }
    .cal__gc { display: flex; min-width: 0; }

    .cal__cell {
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
      width: 100%; min-height: 38px; padding: 4px; border: 1px solid transparent; border-radius: var(--ahig-radius-sm);
      background: transparent; color: var(--ahig-label-primary); font: inherit; cursor: pointer;
      transition: background-color var(--ahig-duration-fast) var(--ahig-ease-out), border-color var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    @media (pointer: coarse) {
      .cal__cell { min-height: var(--ahig-touch-target); }
    }

    .cal--compact .cal__cell { min-height: 34px; padding: 2px; }
    .cal__cell:hover:not(:disabled):not(.cal__cell--sel) { background-color: var(--ahig-fill-tertiary); }
    .cal__cell:focus-visible { outline: 2px solid var(--ahig-focus-ring); outline-offset: 1px; }
    .cal__cell:disabled { opacity: var(--ahig-opacity-disabled); cursor: not-allowed; }
    .cal__cell--wknd { background-color: var(--ahig-fill-quaternary); }
    .cal__cell--out { color: var(--ahig-label-tertiary); }
    .cal__cell--today { border-color: var(--ahig-accent); color: var(--ahig-accent); font-weight: var(--ahig-font-weight-bold); }
    .cal__cell--sel { background-color: var(--ahig-accent); color: var(--ahig-label-on-accent); font-weight: var(--ahig-font-weight-semibold); }

    .cal__num { font-size: var(--ahig-font-size-footnote); line-height: 1.1; }
    .cal__wday { font-size: var(--ahig-font-size-caption2); text-transform: uppercase; color: var(--ahig-label-secondary); }
    .cal__cell--sel .cal__wday { color: var(--ahig-label-on-accent); }
    .cal__dots { display: inline-flex; gap: 2px; height: 5px; align-items: center; }
    .cal__dot { width: 4px; height: 4px; border-radius: var(--ahig-radius-circle); }

    .cal__wcol, .cal__daylist { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .cal__ev {
      display: flex; align-items: center; gap: var(--ahig-space-2); width: 100%; padding: 4px 6px;
      border: 1px solid var(--ahig-separator); border-inline-start: 3px solid var(--ev-tone, var(--ahig-accent));
      border-radius: var(--ahig-radius-xs); background: var(--ahig-fill-quaternary);
      color: var(--ahig-label-primary); font: inherit; text-align: start; cursor: pointer;
    }

    .cal__ev--row { padding: var(--ahig-space-2) var(--ahig-space-3); }
    .cal__ev-time { font-size: var(--ahig-font-size-caption1); font-weight: var(--ahig-font-weight-bold); color: var(--ahig-accent); }
    .cal__ev-copy { display: flex; flex-direction: column; min-width: 0; }
    .cal__ev-title { font-size: var(--ahig-font-size-caption1); font-weight: var(--ahig-font-weight-medium); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .cal__ev-sub, .cal__empty { font-size: var(--ahig-font-size-caption2); color: var(--ahig-label-secondary); }
    .cal__empty { padding: var(--ahig-space-4); text-align: center; }
  `,
})
export class AhigCalendarComponent {
  private readonly injector = inject(Injector);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly gridRef = viewChild<ElementRef<HTMLElement>>('gridEl');

  readonly viewMode = input<AhigCalendarViewMode>('month');
  readonly locale = input<string>('pt-BR');
  readonly weekStartsOn = input<0 | 1>(0);
  readonly minDate = input<string | null>(null);
  readonly maxDate = input<string | null>(null);
  readonly events = input<readonly AhigCalendarEvent[]>([]);
  readonly holidays = input<readonly string[]>([]);
  readonly showHeader = input(true, { transform: booleanAttribute });
  readonly compact = input(false, { transform: booleanAttribute });

  readonly selectedDay = model<string | null>(null);
  readonly anchorDate = model<string>(toDayKey(new Date()));
  readonly eventSelected = output<AhigCalendarEvent>();

  private readonly todayKey = toDayKey(new Date());
  protected readonly focusedKey = signal<string | null>(null);

  protected readonly parsedAnchor = computed(
    () => parseLocalDate(this.anchorDate()) ?? parseLocalDate(this.todayKey)!,
  );

  protected readonly minKey = computed(() => {
    const d = parseLocalDate(this.minDate());
    return d ? toDayKey(d) : null;
  });

  protected readonly maxKey = computed(() => {
    const d = parseLocalDate(this.maxDate());
    return d ? toDayKey(d) : null;
  });

  protected readonly holidaySet = computed(() => new Set(this.holidays()));
  protected readonly headerTitle = computed(() => formatMonthYear(this.parsedAnchor(), this.locale()));
  protected readonly weekdayLabels = computed(() =>
    getWeekdayShortLabels(this.locale(), this.weekStartsOn()),
  );

  protected readonly monthWeeks = computed(() =>
    buildMonthWeeks(
      this.parsedAnchor(),
      this.todayKey,
      this.minKey(),
      this.maxKey(),
      this.weekStartsOn(),
    ),
  );

  protected readonly weekCells = computed(() =>
    buildWeekRow(
      this.parsedAnchor(),
      this.todayKey,
      this.minKey(),
      this.maxKey(),
      this.weekStartsOn(),
    ),
  );

  protected readonly effectiveFocusedKey = computed(() => {
    const explicit = this.focusedKey();
    const cells = this.monthWeeks().flat();
    if (explicit && cells.some((c) => c.key === explicit && !c.isDisabled)) return explicit;
    const sel = this.selectedDay();
    if (sel && cells.some((c) => c.key === sel && !c.isDisabled)) return sel;
    if (cells.some((c) => c.key === this.todayKey && !c.isDisabled)) return this.todayKey;
    return cells.find((c) => c.isCurrentMonth && !c.isDisabled)?.key ?? cells[0]?.key ?? '';
  });

  private readonly eventsByDay = computed(() => {
    const map = new Map<string, AhigCalendarEvent[]>();
    for (const ev of this.events()) {
      const list = map.get(ev.date) ?? [];
      list.push(ev);
      map.set(ev.date, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? ''));
    }
    return map;
  });

  protected readonly selectedDayEvents = computed(() =>
    this.eventsFor(this.selectedDay() ?? this.anchorDate()),
  );

  shiftMonth(delta: number): void {
    const next = addMonths(this.parsedAnchor(), delta);
    this.anchorDate.set(toDayKey(next));
  }

  goToday(): void {
    this.anchorDate.set(this.todayKey);
    this.focusedKey.set(this.todayKey);
  }

  protected pickCell(cell: AhigCalendarCell): void {
    if (cell.isDisabled) return;
    this.selectedDay.set(cell.key);
    this.focusedKey.set(cell.key);
    if (!cell.isCurrentMonth) {
      this.anchorDate.set(cell.key);
    }
  }

  protected onCellKeyDown(event: KeyboardEvent, cell: AhigCalendarCell): void {
    let targetDate: Date | null = null;
    if (event.key === 'ArrowRight') targetDate = addDays(cell.date, 1);
    else if (event.key === 'ArrowLeft') targetDate = addDays(cell.date, -1);
    else if (event.key === 'ArrowDown') targetDate = addDays(cell.date, 7);
    else if (event.key === 'ArrowUp') targetDate = addDays(cell.date, -7);
    else if (event.key === 'PageUp') targetDate = addMonths(cell.date, -1);
    else if (event.key === 'PageDown') targetDate = addMonths(cell.date, 1);
    else if (event.key === 'Home') {
      const offset = (cell.date.getDay() - this.weekStartsOn() + 7) % 7;
      targetDate = addDays(cell.date, -offset);
    } else if (event.key === 'End') {
      const offset = (cell.date.getDay() - this.weekStartsOn() + 7) % 7;
      targetDate = addDays(cell.date, 6 - offset);
    }

    if (!targetDate) return;
    event.preventDefault();

    const nextKey = toDayKey(targetDate);
    this.focusedKey.set(nextKey);

    const anchor = this.parsedAnchor();
    if (
      targetDate.getMonth() !== anchor.getMonth() ||
      targetDate.getFullYear() !== anchor.getFullYear()
    ) {
      this.anchorDate.set(nextKey);
    }

    if (this.isBrowser) {
      afterNextRender(
        () => {
          const btn = this.gridRef()?.nativeElement.querySelector<HTMLButtonElement>(
            `[data-day-key="${nextKey}"]`,
          );
          btn?.focus();
        },
        { injector: this.injector },
      );
    }
  }

  protected weekdayLabelFor(date: Date): string {
    return new Intl.DateTimeFormat(this.locale(), { weekday: 'short' }).format(date).replace(/\.$/, '');
  }

  protected ariaCellLabel(cell: AhigCalendarCell): string {
    const base = formatFullDayLabel(cell.date, this.locale());
    return this.holidaySet().has(cell.key) ? `${base} (feriado)` : base;
  }

  protected eventsFor(key: string): readonly AhigCalendarEvent[] {
    return this.eventsByDay().get(key) ?? [];
  }

  protected dayEventCount(key: string): number {
    return this.eventsFor(key).length;
  }

  protected topEventsFor(key: string): readonly AhigCalendarEvent[] {
    return this.eventsFor(key).slice(0, 3);
  }

  protected toneColor(tone: AhigCalendarEventTone | undefined): string {
    return TONE_COLOR_MAP[tone ?? 'accent'] ?? TONE_COLOR_MAP.accent;
  }
}
