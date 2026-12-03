import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  PLATFORM_ID,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { RouterLink } from '@angular/router';
import {
  AhigBadgeComponent,
  AhigButtonComponent,
  AhigDialogService,
  AhigIconComponent,
  AhigProgressComponent,
  AhigSegmentedControlComponent,
  AhigSliderComponent,
  AhigTextFieldComponent,
  AhigToggleComponent,
  type AhigSegmentOption,
} from '../../components/ahig';
import { GsapPresetsService, type AhigAnimation } from '../../core/animations';
import {
  ElasticGlassDirective,
  GlassPreferencesService,
  LiquidGlassDirective,
  SpotlightBorderDirective,
} from '../../core/glass';
import {
  ShowcaseDoubleDialogComponent,
  ShowcaseSingleDialogComponent,
} from './showcase-dialogs';
import { AhigDemoBadgeComponent } from '../shared/demo-badge.component';

type ShowcaseCategory = 'all' | 'controls' | 'surfaces' | 'dialogs';

@Component({
  selector: 'ahig-showcase-page',
  imports: [
    FormsModule,
    AhigDemoBadgeComponent,
    RouterLink,
    MatButtonModule,
    MatSlideToggleModule,
    MatProgressBarModule,
    ElasticGlassDirective,
    LiquidGlassDirective,
    SpotlightBorderDirective,
    AhigButtonComponent,
    AhigIconComponent,
    AhigBadgeComponent,
    AhigTextFieldComponent,
    AhigToggleComponent,
    AhigSegmentedControlComponent,
    AhigSliderComponent,
    AhigProgressComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ahig-page showcase">
      <!-- Fundo dinâmico sutil para evidenciar a refração de todos os cards -->
      <div class="showcase__backdrop" aria-hidden="true">
        <span class="showcase__blob showcase__blob--1"></span>
        <span class="showcase__blob showcase__blob--2"></span>
      </div>

      <!-- Barra flutuante superior -->
      <header class="showcase__header" ahigGlass="surface-tab-bar" ahigSpotlight>
        <div class="showcase__title-wrap">
          <span class="showcase__emblem" aria-hidden="true">
            <ahig-icon name="apple" [size]="20" />
          </span>
          <div class="showcase__title-copy">
            <h1 class="showcase__title">AHIG Component Showcase</h1>
            <p class="showcase__subtitle">
              Liquid Glass · Spotlight na borda · GSAP GPU · Fallback Material 3
            </p>
          </div>
          <ahig-badge tone="accent">Core v1</ahig-badge>
          <ahig-demo-badge label="Catálogo de demonstração dos componentes AHIG" />
        </div>

        <div class="showcase__toolbar">
          <ahig-button
            size="compact"
            variant="glass"
            (pressed)="prefs.setReduceTransparency(!prefs.reduceTransparency())"
          >
            <ahig-icon name="layers" [size]="14" />
            {{ prefs.reduceTransparency() ? 'Transparência Off' : 'Liquid Glass' }}
          </ahig-button>

          <ahig-button
            size="compact"
            variant="glass"
            (pressed)="prefs.setReduceMotion(!prefs.reduceMotion())"
          >
            <ahig-icon name="motion" [size]="14" />
            {{ prefs.reduceMotion() ? 'Motion Off' : 'Spring GPU' }}
          </ahig-button>

          <ahig-button
            size="compact"
            variant="glass"
            [ariaLabel]="prefs.spotlightEnabled() ? 'Desativar spotlight na borda' : 'Ativar spotlight na borda'"
            (pressed)="prefs.toggleSpotlight()"
          >
            <ahig-icon name="sparkles" [size]="14" />
            {{ prefs.spotlightEnabled() ? 'Spotlight On' : 'Spotlight Off' }}
          </ahig-button>

          <ahig-button
            icon
            size="compact"
            variant="tinted"
            [ariaLabel]="prefs.isDark() ? 'Tema claro' : 'Tema escuro'"
            (pressed)="prefs.toggleColorScheme()"
          >
            <ahig-icon [name]="prefs.isDark() ? 'sun' : 'moon'" [size]="16" />
          </ahig-button>

          <ahig-button variant="tinted" size="compact" routerLink="/studio/glass-editor">
            <ahig-icon name="sliders" [size]="14" />
            Editor Base64
          </ahig-button>

          <ahig-button variant="glass" size="compact" routerLink="/login">
            <ahig-icon name="lock" [size]="14" />
            Login
          </ahig-button>
        </div>
      </header>

      <!-- Filtro de categorias com Flip + Stagger -->
      <div class="showcase__filters">
        <ahig-segmented-control
          ariaLabel="Filtrar componentes por categoria"
          [options]="categoryOptions"
          [value]="category()"
          (valueChange)="setCategory($event)"
        />
        @if (lastDialogResult() !== null) {
          <ahig-badge tone="success">Último diálogo: {{ lastDialogResult() }}%</ahig-badge>
        }
      </div>

      <!-- Grade Flex-First dos componentes -->
      <main #cardsGrid class="showcase__grid">
        @if (showSection('controls')) {
          <!-- 1. Botões -->
          <article class="showcase__card" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-button</h2>
                <p>Preset <code>button-pill</code> / <code>button-icon</code> · 44px touch / 36px desktop</p>
              </div>
              <ahig-badge tone="accent">GSAP Spring</ahig-badge>
            </div>

            <div class="showcase__demo-row">
              <ahig-button variant="prominent">Prominent</ahig-button>
              <ahig-button variant="glass">Glass</ahig-button>
              <ahig-button variant="tinted">Tinted</ahig-button>
              <ahig-button variant="destructive">Destructive</ahig-button>
              <ahig-button variant="plain">Plain</ahig-button>
            </div>

            <div class="showcase__demo-row">
              <ahig-button icon variant="glass" ariaLabel="Buscar">
                <ahig-icon name="search" [size]="17" />
              </ahig-button>
              <ahig-button icon variant="tinted" ariaLabel="Ajustes">
                <ahig-icon name="sliders" [size]="17" />
              </ahig-button>
              <ahig-button icon variant="prominent" ariaLabel="Confirmar">
                <ahig-icon name="check" [size]="17" />
              </ahig-button>
              <ahig-button variant="glass" size="compact" [loading]="buttonLoading()" (pressed)="toggleLoading()">
                {{ buttonLoading() ? 'Carregando...' : 'Testar Loading' }}
              </ahig-button>
            </div>
          </article>

          <!-- 2. Inputs e Toggles -->
          <article class="showcase__card" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-text-field & ahig-toggle</h2>
                <p>Reactive Forms <code>ControlValueAccessor</code> + thumb <code>control-thumb</code></p>
              </div>
              <ahig-badge tone="success">Form Ready</ahig-badge>
            </div>

            <ahig-text-field
              label="Busca rápida"
              type="search"
              leadingIcon="search"
              placeholder="Filtrar presets ou tokens..."
              clearable
              [(value)]="searchQuery"
              hint="Usa surface-input com spotlight reativo ao ponteiro"
            />

            <ahig-toggle
              label="Modo de foco translúcido"
              description="Thumb elástico com squash/stretch GSAP"
              [(checked)]="focusToggle"
            />
          </article>

          <!-- 3. Slider, Progress, Segmented & Badges -->
          <article class="showcase__card" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-slider, progress & badge</h2>
                <p>Progresso em GPU (<code>scaleX</code>) sem animar <code>width</code></p>
              </div>
              <ahig-badge tone="neutral">{{ sliderValue() }}%</ahig-badge>
            </div>

            <ahig-slider
              label="Progresso interativo"
              unit="%"
              [min]="0"
              [max]="100"
              [(value)]="sliderValue"
            />

            <div class="showcase__progress-row">
              <ahig-progress mode="linear" [value]="sliderValue()" />
              <ahig-progress mode="circular" [value]="sliderValue()" />
            </div>

            <div class="showcase__demo-row">
              <ahig-badge tone="accent">Accent</ahig-badge>
              <ahig-badge tone="success">Success</ahig-badge>
              <ahig-badge tone="warning">Warning</ahig-badge>
              <ahig-badge tone="destructive">Destructive</ahig-badge>
              <ahig-badge tone="neutral">Neutral</ahig-badge>
            </div>
          </article>
        }

        @if (showSection('dialogs')) {
          <!-- 4. Dialog & Dialog Double ancorados -->
          <article class="showcase__card showcase__card--wide" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-dialog & ahig-dialog-double</h2>
                <p>Abertura e fechamento animam na GPU a partir do <code>DOMRect</code> do botão clicado</p>
              </div>
              <ahig-badge tone="accent">Origin Morph</ahig-badge>
            </div>

            <div class="showcase__dialog-triggers">
              <ahig-button #btnLeft variant="glass" (pressed)="openSingleDialog(btnLeft.nativeElement)">
                <ahig-icon name="sparkles" [size]="15" />
                Abrir Dialog (Esquerda)
              </ahig-button>

              <ahig-button #btnDouble variant="prominent" (pressed)="openDoubleDialog(btnDouble.nativeElement)">
                <ahig-icon name="panel-right" [size]="15" />
                Abrir Dialog Double (Aside)
              </ahig-button>

              <ahig-button #btnRight variant="tinted" (pressed)="openSingleDialog(btnRight.nativeElement)">
                <ahig-icon name="arrow-right" [size]="15" />
                Abrir Dialog (Direita)
              </ahig-button>
            </div>
          </article>
        }

        @if (showSection('surfaces')) {
          <!-- 5. Ponte Material 3 Fallback -->
          <article class="showcase__card showcase__card--wide" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06">
            <div class="showcase__card-head">
              <div>
                <h2>Ponte Fallback Material 3 (<code>_material-bridge.scss</code>)</h2>
                <p>Componentes M3 consomem <code>--mat-sys-*</code> alimentados por <code>--ahig-*</code></p>
              </div>
              <ahig-badge tone="warning">Fallback Temporário</ahig-badge>
            </div>

            <div class="showcase__m3-row">
              <button mat-flat-button type="button">Mat Flat Button</button>
              <button mat-stroked-button type="button">Mat Stroked</button>
              <mat-slide-toggle [(ngModel)]="m3Toggle">Mat Slide Toggle</mat-slide-toggle>
            </div>

            <mat-progress-bar mode="determinate" [value]="sliderValue()" />
          </article>
        }
      </main>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      min-height: 100dvh;
    }

    .showcase {
      position: relative;
      background-color: var(--ahig-background-primary);
      overflow-x: hidden;
    }

    .showcase__backdrop {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      overflow: hidden;
      background:
        radial-gradient(ellipse 75% 50% at 50% 8%, color-mix(in srgb, var(--ahig-accent) 22%, transparent), transparent 65%),
        radial-gradient(ellipse 65% 50% at 85% 75%, color-mix(in srgb, var(--ahig-warning) 16%, transparent), transparent 65%);
    }

    .showcase__backdrop::before {
      content: '';
      position: absolute;
      inset: 0;
      opacity: 0.2;
      background-image:
        linear-gradient(to right, var(--ahig-separator) 1px, transparent 1px),
        linear-gradient(to bottom, var(--ahig-separator) 1px, transparent 1px);
      background-size: 56px 56px;
    }

    .showcase__blob {
      position: absolute;
      border-radius: 50%;
      filter: blur(64px);
      opacity: 0.56;
    }

    .showcase__blob--1 {
      width: 520px;
      height: 520px;
      top: -40px;
      right: 16%;
      background: radial-gradient(circle, var(--ahig-accent), transparent 68%);
    }

    .showcase__blob--2 {
      width: 480px;
      height: 480px;
      bottom: -40px;
      left: 12%;
      background: radial-gradient(circle, var(--ahig-success), transparent 68%);
    }

    :host-context([data-reduce-transparency='true']) .showcase__backdrop {
      display: none;
    }

    @media (prefers-reduced-transparency: reduce) {
      .showcase__backdrop {
        display: none;
      }
    }

    .showcase__header {
      position: relative;
      z-index: 2;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-gap-group);
      padding: var(--ahig-space-3) var(--ahig-space-4);
      border-radius: var(--ahig-radius-xl);
    }

    .showcase__title-wrap {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ahig-space-3);
      min-width: 0;
    }

    .showcase__emblem {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: var(--ahig-radius-sm);
      background-color: var(--ahig-accent-soft);
      color: var(--ahig-accent);
    }

    .showcase__title-copy {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .showcase__title {
      font-size: var(--ahig-font-size-title3);
      line-height: var(--ahig-line-height-title3);
    }

    .showcase__subtitle {
      font-size: var(--ahig-font-size-caption1);
      color: var(--ahig-label-secondary);
    }

    .showcase__toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ahig-gap-tight);
    }

    .showcase__filters {
      position: relative;
      z-index: 2;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-gap-group);
    }

    .showcase__grid {
      position: relative;
      z-index: 2;
      display: flex;
      flex-wrap: wrap;
      gap: var(--ahig-gap-section);
      align-items: stretch;
    }

    .showcase__card {
      display: flex;
      flex-direction: column;
      flex: 1 1 360px;
      min-width: 0;
      gap: var(--ahig-space-4);
      padding: var(--ahig-space-5);
      border-radius: var(--ahig-radius-xl);
      contain: layout style;
    }

    .showcase__card--wide {
      flex: 1 1 520px;
    }

    .showcase__card-head {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--ahig-space-2);
    }

    .showcase__card-head h2 {
      font-size: var(--ahig-font-size-headline);
      font-weight: var(--ahig-font-weight-semibold);
    }

    .showcase__card-head p {
      font-size: var(--ahig-font-size-caption1);
      color: var(--ahig-label-secondary);
    }

    .showcase__card-head code {
      font-family: var(--ahig-font-mono);
      color: var(--ahig-label-primary);
    }

    .showcase__demo-row,
    .showcase__m3-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ahig-space-2);
    }

    .showcase__progress-row {
      display: flex;
      align-items: center;
      gap: var(--ahig-space-3);
    }

    .showcase__dialog-triggers {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-space-3);
      padding-top: var(--ahig-space-2);
    }
  `,
})
export class ShowcasePage {
  private readonly dialog = inject(AhigDialogService);
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  readonly prefs = inject(GlassPreferencesService);

  private readonly cardsGridRef = viewChild<ElementRef<HTMLElement>>('cardsGrid');

  readonly categoryOptions: readonly AhigSegmentOption[] = [
    { value: 'all', label: 'Todos' },
    { value: 'controls', label: 'Controles' },
    { value: 'dialogs', label: 'Diálogos' },
    { value: 'surfaces', label: 'Ponte M3' },
  ];

  readonly category = signal<ShowcaseCategory>('all');
  readonly sliderValue = signal(64);
  readonly searchQuery = signal('');
  readonly focusToggle = signal(true);
  readonly m3Toggle = signal(true);
  readonly buttonLoading = signal(false);
  readonly lastDialogResult = signal<number | null>(null);

  private staggerAnim?: AhigAnimation;

  showSection(target: Exclude<ShowcaseCategory, 'all'>): boolean {
    const active = this.category();
    return active === 'all' || active === target;
  }

  constructor() {
    this.destroyRef.onDestroy(() => this.staggerAnim?.revert());
  }

  setCategory(next: string): void {
    this.category.set(next as ShowcaseCategory);

    if (!this.isBrowser) return;

    queueMicrotask(() => {
      const cards = this.cardsGridRef()?.nativeElement.querySelectorAll('.showcase__card');
      if (cards && cards.length > 0) {
        this.staggerAnim?.kill();
        this.staggerAnim = this.gsapPresets.stagger(
          cards,
          {},
          { direction: 'from', y: 12, each: 0.035, duration: 0.36 },
        );
      }
    });
  }

  toggleLoading(): void {
    this.buttonLoading.set(true);
    setTimeout(() => this.buttonLoading.set(false), 1200);
  }

  openSingleDialog(triggerEl: HTMLElement): void {
    const ref = this.dialog.open(ShowcaseSingleDialogComponent, {
      trigger: triggerEl,
      disableClose: false,
    });

    ref.afterClosed$.subscribe((value) => {
      if (typeof value === 'number') {
        this.lastDialogResult.set(value);
        this.sliderValue.set(value);
      }
    });
  }

  openDoubleDialog(triggerEl: HTMLElement): void {
    this.dialog.open(ShowcaseDoubleDialogComponent, {
      trigger: triggerEl,
      variant: 'double',
      disableClose: true,
    });
  }
}
