import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  AhigBadgeComponent,
  AhigButtonComponent,
  AhigCardComponent,
  AhigCarouselComponent,
  AhigCarouselSlideComponent,
  AhigChipComponent,
  AhigDialogComponent,
  AhigDrawerComponent,
  AhigIconComponent,
  AhigMediaBoxComponent,
  AhigNavigationBarComponent,
  AhigPopoverComponent,
  AhigSearchFieldComponent,
  AhigSegmentedControlComponent,
  AhigSidebarComponent,
  AhigSliderComponent,
  AhigTextFieldComponent,
  AhigToggleComponent,
  type AhigNavItem,
  type AhigSegmentOption,
} from '../../components/ahig';
import {
  AHIG_GLASS_PREVIEW_SCOPE,
  LiquidGlassDirective,
  SpotlightBorderDirective,
  type AhigGlassLevel,
  type GlassPreset,
  type GlassPresetId,
} from '../../core/glass';

interface PreviewSampleOption {
  readonly id: string;
  readonly label: string;
}

const PRESET_SAMPLE_OPTIONS: Readonly<Partial<Record<GlassPresetId, readonly PreviewSampleOption[]>>> =
  {
    'button-pill': [
      { id: 'glass', label: 'Glass' },
      { id: 'tinted', label: 'Tinted' },
      { id: 'chip', label: 'Chip' },
    ],
    'button-icon': [
      { id: 'glass', label: 'Glass' },
      { id: 'tinted', label: 'Tinted' },
    ],
    'control-thumb': [
      { id: 'toggle', label: 'Toggle' },
      { id: 'slider', label: 'Slider' },
    ],
    'surface-capsule': [
      { id: 'segmented', label: 'Segmented' },
      { id: 'badge', label: 'Badge' },
    ],
    'surface-input': [
      { id: 'text', label: 'Text Field' },
      { id: 'search', label: 'Search' },
    ],
  };

const MEDIA_POSTER_DATA_URL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="45%" stop-color="#1d4ed8"/>
          <stop offset="100%" stop-color="#ec4899"/>
        </linearGradient>
        <radialGradient id="orb1" cx="25%" cy="30%" r="45%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="orb2" cx="78%" cy="68%" r="45%">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill="url(#bg)"/>
      <rect width="640" height="360" fill="url(#orb1)"/>
      <rect width="640" height="360" fill="url(#orb2)"/>
      <g stroke="rgba(255,255,255,0.22)" stroke-width="2">
        <line x1="0" y1="90" x2="640" y2="90"/>
        <line x1="0" y1="180" x2="640" y2="180"/>
        <line x1="0" y1="270" x2="640" y2="270"/>
        <line x1="160" y1="0" x2="160" y2="360"/>
        <line x1="320" y1="0" x2="320" y2="360"/>
        <line x1="480" y1="0" x2="480" y2="360"/>
      </g>
    </svg>`,
  );

@Component({
  selector: 'ahig-glass-editor-preview',
  imports: [
    LiquidGlassDirective,
    SpotlightBorderDirective,
    AhigBadgeComponent,
    AhigButtonComponent,
    AhigCardComponent,
    AhigCarouselComponent,
    AhigCarouselSlideComponent,
    AhigChipComponent,
    AhigDialogComponent,
    AhigDrawerComponent,
    AhigIconComponent,
    AhigMediaBoxComponent,
    AhigNavigationBarComponent,
    AhigPopoverComponent,
    AhigSearchFieldComponent,
    AhigSegmentedControlComponent,
    AhigSidebarComponent,
    AhigSliderComponent,
    AhigTextFieldComponent,
    AhigToggleComponent,
  ],
  providers: [
    {
      provide: AHIG_GLASS_PREVIEW_SCOPE,
      useFactory: () => {
        const host = inject(AhigGlassEditorPreviewComponent);
        return {
          preset: host.livePreset,
          filterUrl: 'url(#ahig-studio-live-filter)',
        };
      },
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-glass-preview]': "glassLevel() === 1 ? 'full' : null",
  },
  template: `
    <div class="ge-preview">
      @if (sampleOptions().length > 1 || presetId() === 'control-thumb') {
        <div class="ge-preview__toolbar">
          @if (sampleOptions().length > 1) {
            <ahig-segmented-control
              ariaLabel="Variante do componente em preview"
              [options]="segmentedSampleOptions()"
              [value]="activeSample()"
              (valueChange)="activeSample.set($event)"
            />
          }
          @if (presetId() === 'control-thumb') {
            <button
              type="button"
              class="ge-preview__state-btn"
              [class.is-active]="thumbGlassActive()"
              (click)="thumbGlassActive.set(!thumbGlassActive())"
            >
              {{ thumbGlassActive() ? 'Vidro ativo (toque simulado)' : 'Estado em repouso' }}
            </button>
          }
        </div>
      }

      <div class="ge-preview__specimen">
        @switch (presetId()) {
          @case ('button-pill') {
            @if (activeSample() === 'chip') {
              <div class="ge-preview__row">
                <ahig-chip variant="accent" [selected]="true" icon="sparkles">Liquid Glass</ahig-chip>
                <ahig-chip variant="neutral" icon="layers">Superfície</ahig-chip>
              </div>
            } @else {
              <div class="ge-preview__row">
                <ahig-button [variant]="activeSample() === 'tinted' ? 'tinted' : 'glass'">
                  <ahig-icon name="sparkles" [size]="16" />
                  Ação Principal
                </ahig-button>
                <ahig-button [variant]="activeSample() === 'tinted' ? 'tinted' : 'glass'" size="compact">
                  Compacto
                </ahig-button>
              </div>
            }
          }

          @case ('button-icon') {
            <div class="ge-preview__row">
              <ahig-button
                icon
                [variant]="activeSample() === 'tinted' ? 'tinted' : 'glass'"
                ariaLabel="Favoritar"
              >
                <ahig-icon name="sparkles" [size]="18" />
              </ahig-button>
              <ahig-button
                icon
                size="compact"
                [variant]="activeSample() === 'tinted' ? 'tinted' : 'glass'"
                ariaLabel="Ajustes"
              >
                <ahig-icon name="sliders" [size]="16" />
              </ahig-button>
            </div>
          }

          @case ('control-thumb') {
            @if (activeSample() === 'slider') {
              <div class="ge-preview__box ge-preview__box--sm">
                <ahig-slider
                  label="Intensidade óptica"
                  unit="%"
                  [min]="0"
                  [max]="100"
                  [forceGlassThumb]="thumbGlassActive()"
                  [(value)]="sampleSliderValue"
                />
              </div>
            } @else {
              <div class="ge-preview__box ge-preview__box--sm">
                <ahig-toggle
                  label="Refração líquida"
                  description="Thumb vítreo ao pressionar"
                  [forceGlassThumb]="thumbGlassActive()"
                  [(checked)]="sampleToggleChecked"
                />
              </div>
            }
          }

          @case ('surface-capsule') {
            @if (activeSample() === 'badge') {
              <div class="ge-preview__row">
                <ahig-badge tone="neutral">Cápsula Neutra</ahig-badge>
                <ahig-badge tone="accent">Liquid Glass</ahig-badge>
              </div>
            } @else {
              <ahig-segmented-control
                ariaLabel="Abas em cápsula"
                [options]="capsuleDemoOptions"
                [(value)]="sampleSegment"
              />
            }
          }

          @case ('surface-tab-bar') {
            <nav
              class="ge-preview__tabbar"
              aria-label="Barra de abas flutuante"
              ahigGlass="surface-tab-bar"
              ahigSpotlight
            >
              @for (tab of navItems; track tab.value) {
                <button
                  type="button"
                  class="ge-preview__tabbar-item"
                  [class.is-active]="sampleNavValue() === tab.value"
                  (click)="sampleNavValue.set(tab.value)"
                >
                  <ahig-icon [name]="tab.icon" [size]="16" />
                  <span>{{ tab.label }}</span>
                </button>
              }
            </nav>
          }

          @case ('surface-bar') {
            <div class="ge-preview__box ge-preview__box--lg">
              <ahig-navigation-bar
                brandTitle="AHIG"
                brandInitial="A"
                variant="bar"
                [items]="navItems"
                [(activeValue)]="sampleNavValue"
              />
            </div>
          }

          @case ('surface-sidebar') {
            <div class="ge-preview__sidebar-frame">
              <ahig-sidebar
                brandName="AHIG Studio"
                brandSubtitle="Superfícies"
                mode="detached"
                [showCollapseToggle]="false"
                [items]="navItems"
                [(activeValue)]="sampleNavValue"
              />
            </div>
          }

          @case ('surface-card') {
            <div class="ge-preview__box ge-preview__box--md">
              <ahig-card variant="glass" padding="regular">
                <strong ahigCardHeader>Refração nas 4 bordas, centro nítido</strong>
                <p class="ge-preview__copy">
                  Superfície real de card usando o preset selecionado sobre o fundo do palco.
                </p>
                <div ahigCardFooter class="ge-preview__row">
                  <ahig-button variant="prominent" size="compact">Ação Principal</ahig-button>
                  <ahig-button variant="glass" size="compact">Secundária</ahig-button>
                </div>
              </ahig-card>
            </div>
          }

          @case ('surface-input') {
            <div class="ge-preview__box ge-preview__box--sm">
              @if (activeSample() === 'search') {
                <ahig-search-field
                  placeholder="Buscar presets ou componentes..."
                  ariaLabel="Campo de busca"
                  [(value)]="sampleSearchValue"
                />
              } @else {
                <ahig-text-field
                  label="Campo de entrada"
                  placeholder="Digite para testar legibilidade..."
                  leadingIcon="mail"
                  [(value)]="sampleInputValue"
                />
              }
            </div>
          }

          @case ('surface-sheet') {
            <div class="ge-preview__sheet-frame">
              <ahig-drawer
                [contained]="true"
                [open]="true"
                [hasBackdrop]="false"
                [trapFocus]="false"
                [showClose]="false"
                position="bottom"
                size="sm"
                title="Sheet / Drawer"
              >
                <p class="ge-preview__copy">
                  Folha inferior contida exibindo curvatura e desfoque sobre o fundo.
                </p>
                <div ahigDrawerFooter class="ge-preview__row">
                  <ahig-button variant="glass" size="compact">Cancelar</ahig-button>
                  <ahig-button variant="prominent" size="compact">Confirmar</ahig-button>
                </div>
              </ahig-drawer>
            </div>
          }

          @case ('surface-popover') {
            <ahig-popover [inline]="true" ariaLabel="Opções do popover">
              <strong class="ge-preview__popover-title">Opções rápidas</strong>
              <p class="ge-preview__copy">Painel flutuante inline para calibrar bevel e blur.</p>
              <div class="ge-preview__row">
                <ahig-button variant="glass" size="compact">Redefinir</ahig-button>
                <ahig-button variant="tinted" size="compact">Aplicar</ahig-button>
              </div>
            </ahig-popover>
          }

          @case ('surface-modal') {
            <div class="ge-preview__box ge-preview__box--md">
              <ahig-dialog
                [inline]="true"
                [showClose]="true"
                icon="layers"
                title="Diálogo Liquid Glass"
                subtitle="Calibração de modal e inspetor"
              >
                <p class="ge-preview__copy">
                  Visualização inline do modal preservando nitidez central e refração na moldura.
                </p>
                <ng-container ahigDialogActions>
                  <ahig-button variant="glass" size="compact">Fechar</ahig-button>
                  <ahig-button variant="prominent" size="compact">Confirmar</ahig-button>
                </ng-container>
              </ahig-dialog>
            </div>
          }

          @case ('overlay-control') {
            <div class="ge-preview__box ge-preview__box--md">
              <ahig-carousel ariaLabel="Preview de controles sobre slide" [showDots]="true">
                <ahig-carousel-slide>
                  <div class="ge-preview__slide ge-preview__slide--one">
                    <span>Slide 1 · Controles Overlay</span>
                  </div>
                </ahig-carousel-slide>
                <ahig-carousel-slide>
                  <div class="ge-preview__slide ge-preview__slide--two">
                    <span>Slide 2 · Refração Circular</span>
                  </div>
                </ahig-carousel-slide>
              </ahig-carousel>
            </div>
          }

          @case ('media-control-circle') {
            <div class="ge-preview__box ge-preview__box--lg">
              <ahig-media-box
                type="video"
                [poster]="mediaPosterUrl"
                alt="Cena de mídia de demonstração"
                badge="HDR"
                [expandable]="true"
              />
            </div>
          }

          @case ('media-control-capsule') {
            <div class="ge-preview__box ge-preview__box--lg">
              <ahig-media-box
                type="video"
                [poster]="mediaPosterUrl"
                alt="Cena de mídia de demonstração"
                badge="4K · 60fps"
                [expandable]="true"
              />
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      justify-content: center;
      width: 100%;
    }

    .ge-preview {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      width: 100%;
    }

    .ge-preview__toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .ge-preview__state-btn {
      padding: 5px 10px;
      border-radius: var(--ahig-radius-pill);
      border: 1px solid var(--ahig-separator);
      background: var(--ahig-surface-elevated);
      color: var(--ahig-label-secondary);
      font-size: var(--ahig-font-size-caption1);
      font-weight: 600;
      cursor: pointer;
    }

    .ge-preview__state-btn.is-active {
      border-color: var(--ahig-accent);
      background: var(--ahig-accent-soft);
      color: var(--ahig-accent);
    }

    .ge-preview__specimen {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
    }

    .ge-preview__row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 10px;
    }

    .ge-preview__box {
      width: 100%;
    }

    .ge-preview__box--sm {
      max-width: 300px;
    }

    .ge-preview__box--md {
      max-width: 380px;
    }

    .ge-preview__box--lg {
      max-width: 440px;
    }

    .ge-preview__copy {
      margin: 0;
      font-size: var(--ahig-font-size-footnote);
      line-height: 1.4;
      color: var(--ahig-label-secondary);
    }

    .ge-preview__muted {
      font-size: var(--ahig-font-size-caption1);
      font-weight: 600;
      color: var(--ahig-label-secondary);
    }

    .ge-preview__popover-title {
      font-size: var(--ahig-font-size-subhead);
      color: var(--ahig-label-primary);
    }

    .ge-preview__tabbar {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 6px;
      border-radius: var(--ahig-radius-xl);
    }

    .ge-preview__tabbar-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 36px;
      padding: 6px 12px;
      border: 0;
      border-radius: var(--ahig-radius-pill);
      background: transparent;
      color: var(--ahig-label-secondary);
      font: inherit;
      font-size: var(--ahig-font-size-footnote);
      font-weight: 600;
      cursor: pointer;
    }

    .ge-preview__tabbar-item.is-active {
      background: var(--ahig-accent-soft);
      color: var(--ahig-accent);
    }

    .ge-preview__sidebar-frame {
      height: 256px;
    }

    .ge-preview__sheet-frame {
      position: relative;
      width: 100%;
      max-width: 360px;
      height: 230px;
      border-radius: var(--ahig-radius-lg);
      overflow: hidden;
      border: 1px dashed color-mix(in srgb, var(--ahig-separator) 60%, transparent);
    }

    .ge-preview__slide {
      display: flex;
      align-items: flex-end;
      justify-content: center;
      height: 180px;
      padding: 16px;
      font-size: var(--ahig-font-size-footnote);
      font-weight: 700;
      color: var(--ahig-label-on-accent);
    }

    .ge-preview__slide--one {
      background:
        radial-gradient(circle at 20% 25%, var(--ahig-accent), transparent 55%),
        radial-gradient(circle at 80% 70%, var(--ahig-warning), transparent 55%),
        var(--ahig-surface-elevated-solid);
    }

    .ge-preview__slide--two {
      background:
        radial-gradient(circle at 75% 25%, var(--ahig-success), transparent 55%),
        radial-gradient(circle at 25% 75%, var(--ahig-destructive), transparent 55%),
        var(--ahig-surface-elevated-solid);
    }
  `,
})
export class AhigGlassEditorPreviewComponent {
  readonly presetId = input.required<GlassPresetId>();
  readonly livePreset = input.required<GlassPreset>();
  readonly glassLevel = input.required<AhigGlassLevel>();

  protected readonly mediaPosterUrl = MEDIA_POSTER_DATA_URL;
  protected readonly activeSample = signal('');
  protected readonly thumbGlassActive = signal(true);
  protected readonly sampleToggleChecked = signal(true);
  protected readonly sampleSliderValue = signal(62);
  protected readonly sampleSegment = signal('overview');
  protected readonly sampleNavValue = signal('overview');
  protected readonly sampleInputValue = signal('');
  protected readonly sampleSearchValue = signal('');

  protected readonly capsuleDemoOptions: readonly AhigSegmentOption[] = [
    { value: 'overview', label: 'Visão' },
    { value: 'agenda', label: 'Agenda' },
    { value: 'ajustes', label: 'Ajustes' },
  ];

  protected readonly navItems: readonly AhigNavItem[] = [
    { value: 'overview', label: 'Visão', icon: 'sparkles' },
    { value: 'layers', label: 'Camadas', icon: 'layers', badge: '3' },
    { value: 'sliders', label: 'Ajustes', icon: 'sliders' },
  ];

  protected readonly sampleOptions = computed<readonly PreviewSampleOption[]>(
    () => PRESET_SAMPLE_OPTIONS[this.presetId()] ?? [],
  );

  protected readonly segmentedSampleOptions = computed<readonly AhigSegmentOption[]>(() =>
    this.sampleOptions().map((option) => ({ value: option.id, label: option.label })),
  );

  constructor() {
    effect(() => {
      const options = this.sampleOptions();
      this.activeSample.set(options[0]?.id ?? '');
    });
  }
}
