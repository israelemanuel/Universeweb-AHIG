import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AhigBadgeComponent,
  AhigButtonComponent,
  AhigGlassLevelComponent,
  AhigIconComponent,
  AhigMotionLevelComponent,
  AhigSegmentedControlComponent,
  AhigSliderComponent,
  AhigToggleComponent,
  type AhigSegmentOption,
} from '../../components/ahig';
import { AhigDemoBadgeComponent } from '../shared/demo-badge.component';
import { AhigGlassEditorPreviewComponent } from './glass-editor-preview.component';
import {
  DisplacementMapService,
  ElasticGlassDirective,
  GLASS_PRESETS,
  GlassPreferencesService,
  GlassPresetOverridesService,
  LiquidGlassDirective,
  NEUTRAL_DISPLACEMENT_MAP_DATA_URL,
  SpotlightBorderDirective,
  glassObjectBoxScale,
  type AhigMotionScope,
  type GlassCurvatureProfile,
  type GlassDisplacementMap,
  type GlassGeometry,
  type GlassPreset,
  type GlassPresetId,
} from '../../core/glass';

type PreviewWallpaper = 'mesh' | 'typography' | 'stripes';

interface StudioPreviewMeta {
  readonly label: string;
  readonly appliesTo: string;
  readonly elasticScope: AhigMotionScope;
  readonly wrapperElastic: boolean;
}

const STUDIO_PREVIEW_META: Record<GlassPresetId, StudioPreviewMeta> = {
  'button-pill': {
    label: 'ahig-button (pill)',
    appliesTo: 'Todos os botões pill: glass, tinted, chip e pílulas ativas.',
    elasticScope: 'control',
    wrapperElastic: false,
  },
  'button-icon': {
    label: 'ahig-button ([icon])',
    appliesTo: 'Todos os botões circulares de ícone.',
    elasticScope: 'control',
    wrapperElastic: false,
  },
  'control-thumb': {
    label: 'Controle (thumb)',
    appliesTo: 'Thumbs de toggle e slider durante pressão/arraste.',
    elasticScope: 'control',
    wrapperElastic: false,
  },
  'surface-capsule': {
    label: 'Cápsula',
    appliesTo: 'Segmented control, toolbars compactas, badges e toasts.',
    elasticScope: 'control',
    wrapperElastic: true,
  },
  'surface-tab-bar': {
    label: 'Barra de abas',
    appliesTo: 'Barras de abas flutuantes.',
    elasticScope: 'tab',
    wrapperElastic: true,
  },
  'surface-bar': {
    label: 'Barra',
    appliesTo: 'Navigation bar e toolbars estruturais.',
    elasticScope: 'other',
    wrapperElastic: true,
  },
  'surface-sidebar': {
    label: 'Sidebar',
    appliesTo: 'Painéis laterais e navegação estrutural.',
    elasticScope: 'card',
    wrapperElastic: true,
  },
  'surface-card': {
    label: 'Card',
    appliesTo: 'Cards, listas, accordions e containers de superfície.',
    elasticScope: 'card',
    wrapperElastic: true,
  },
  'surface-input': {
    label: 'Campo / Select',
    appliesTo: 'Text fields, search field, textarea, select e date picker.',
    elasticScope: 'control',
    wrapperElastic: true,
  },
  'surface-sheet': {
    label: 'Sheet',
    appliesTo: 'Bottom sheets, action sheets e drawers.',
    elasticScope: 'drawer',
    wrapperElastic: true,
  },
  'surface-popover': {
    label: 'Popover',
    appliesTo: 'Popovers, menus e context menus.',
    elasticScope: 'overlay',
    wrapperElastic: true,
  },
  'surface-modal': {
    label: 'Modal',
    appliesTo: 'Dialogs, lightbox e confirm dialogs.',
    elasticScope: 'overlay',
    wrapperElastic: true,
  },
  'overlay-control': {
    label: 'Overlay control',
    appliesTo: 'Botões de navegação sobre carousel e lightbox.',
    elasticScope: 'overlay',
    wrapperElastic: false,
  },
  'media-control-circle': {
    label: 'Media control (circle)',
    appliesTo: 'Play/pause, skip e controles circulares do media box.',
    elasticScope: 'player',
    wrapperElastic: false,
  },
  'media-control-capsule': {
    label: 'Media control (capsule)',
    appliesTo: 'Rate, badge e dock de controles do player.',
    elasticScope: 'player',
    wrapperElastic: false,
  },
};

@Component({
  selector: 'ahig-glass-editor-page',
  imports: [
    RouterLink,
    CdkDrag,
    CdkDragHandle,
    ElasticGlassDirective,
    LiquidGlassDirective,
    SpotlightBorderDirective,
    AhigButtonComponent,
    AhigGlassLevelComponent,
    AhigIconComponent,
    AhigMotionLevelComponent,
    AhigBadgeComponent,
    AhigSegmentedControlComponent,
    AhigSliderComponent,
    AhigToggleComponent,
    AhigDemoBadgeComponent,
    AhigGlassEditorPreviewComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ahig-page studio">
      <!-- Top Bar -->
      <header class="studio__topbar" ahigGlass="surface-capsule" ahigSpotlight>
        <div class="studio__brand">
          <span class="studio__brand-badge" aria-hidden="true">
            <ahig-icon name="layers" [size]="18" />
          </span>
          <div class="studio__brand-text">
            <h1 class="studio__title">Displacement Studio</h1>
            <p class="studio__subtitle">Editor procedural de mapas Base64 e presets Liquid Glass</p>
          </div>
          <ahig-badge tone="accent">Base64 + SVG</ahig-badge>
          <ahig-demo-badge text="Ferramenta" label="Ferramenta interna de calibração da biblioteca AHIG" />
        </div>

        <nav class="studio__nav" aria-label="Navegação do estúdio">
          <ahig-button variant="glass" size="compact" routerLink="/login">
            <ahig-icon name="lock" [size]="15" />
            Login
          </ahig-button>
          <ahig-button variant="glass" size="compact" routerLink="/showcase">
            <ahig-icon name="sparkles" [size]="15" />
            Showcase
          </ahig-button>
          <ahig-button
            icon
            size="compact"
            variant="tinted"
            [ariaLabel]="prefs.isDark() ? 'Ativar tema claro' : 'Ativar tema escuro'"
            (pressed)="prefs.toggleColorScheme()"
          >
            <ahig-icon [name]="prefs.isDark() ? 'sun' : 'moon'" [size]="16" />
          </ahig-button>
        </nav>
      </header>

      <!-- Workspace Flex-First -->
      <div class="studio__workspace">
        <!-- Left: Live Preview & Base64 Map -->
        <section class="studio__stage" ahigGlass="surface-card" ahigSpotlight>
          <div class="studio__stage-header">
            <div class="ahig-row">
              <h2 class="studio__section-title">Preview Óptico</h2>
              <ahig-badge tone="neutral">{{ presetId() }}</ahig-badge>
              <ahig-button variant="plain" size="compact" (pressed)="resetCardPosition()">
                Centralizar
              </ahig-button>
            </div>
            <ahig-segmented-control
              ariaLabel="Fundo de teste"
              [options]="wallpaperOptions"
              [value]="wallpaper()"
              (valueChange)="setWallpaper($event)"
            />
          </div>

          <!-- Metadados do preset selecionado -->
          <div class="studio__editing-meta">
            <strong>Editando: {{ previewMeta().label }}</strong>
            <span>{{ previewMeta().appliesTo }}</span>
          </div>

          <!-- SVG Filter local exclusivo do Studio para preview em tempo real -->
          <svg width="0" height="0" class="studio__svg-defs" aria-hidden="true">
            <defs>
              <filter
                id="ahig-studio-live-filter"
                x="0%"
                y="0%"
                width="100%"
                height="100%"
                primitiveUnits="objectBoundingBox"
                color-interpolation-filters="sRGB"
              >
                <feImage
                  x="0"
                  y="0"
                  width="1"
                  height="1"
                  preserveAspectRatio="none"
                  result="studio-map"
                  [attr.href]="generatedDataUrl()"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="studio-map"
                  xChannelSelector="R"
                  yChannelSelector="G"
                  [attr.scale]="studioScaleR()"
                  result="disp-r"
                />
                <feColorMatrix
                  in="disp-r"
                  type="matrix"
                  values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                  result="chan-r"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="studio-map"
                  xChannelSelector="R"
                  yChannelSelector="G"
                  [attr.scale]="studioScaleG()"
                  result="disp-g"
                />
                <feColorMatrix
                  in="disp-g"
                  type="matrix"
                  values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                  result="chan-g"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="studio-map"
                  xChannelSelector="R"
                  yChannelSelector="G"
                  [attr.scale]="studioScaleB()"
                  result="disp-b"
                />
                <feColorMatrix
                  in="disp-b"
                  type="matrix"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                  result="chan-b"
                />
                <feBlend in="chan-r" in2="chan-g" mode="screen" result="chan-rg" />
                <feBlend in="chan-rg" in2="chan-b" mode="screen" />
              </filter>
            </defs>
          </svg>

          <!-- Cena de Teste com Refração Real (Fundo scrollável + Card arrastável) -->
          <div class="studio__canvas-stage">
            <div class="studio__bg-scroll" aria-label="Fundo scrollável de teste" tabindex="0">
              <div
                class="studio__bg-track"
                [class.is-mesh]="wallpaper() === 'mesh'"
                [class.is-typography]="wallpaper() === 'typography'"
                [class.is-stripes]="wallpaper() === 'stripes'"
              >
                @if (wallpaper() === 'typography') {
                  <div class="studio__bg-copy" aria-hidden="true">
                    <span>Liquid Glass · Core Animation · Fresnel Rim · Snell Refraction · AHIG ·</span>
                    <span>Backdrop Filter · Displacement Map R/G · Spring Physics · 120Hz GPU ·</span>
                    <span>Safari Fallback · Reduce Transparency · Reduce Motion · Flexbox ·</span>
                    <span>Arraste o card ou role o fundo para testar todas as 4 bordas ·</span>
                    <span>Curvature Profile · Bevel Thickness · Chromatic RGB · Spotlight ·</span>
                  </div>
                }
              </div>
            </div>

            <!-- Componente real do preset selecionado + arraste livre sobre o palco -->
            <div class="studio__preview-samples">
              <div
                #previewDrag="cdkDrag"
                cdkDrag
                cdkDragBoundary=".studio__canvas-stage"
                class="studio__drag-wrap"
              >
                <div
                  class="studio__drag-frame"
                  [ahigElastic]="previewMeta().wrapperElastic ? elasticity() : 0"
                  [ahigElasticScope]="previewMeta().elasticScope"
                >
                  <button
                    type="button"
                    cdkDragHandle
                    class="studio__drag-handle"
                    aria-label="Arrastar preview sobre o fundo"
                  >
                    <ahig-icon name="layers" [size]="13" />
                    <span>Arraste pela cena ou role o fundo</span>
                  </button>

                  <ahig-glass-editor-preview
                    [presetId]="presetId()"
                    [livePreset]="livePreset()"
                    [glassLevel]="prefs.glassLevel()"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Inspeção do Mapa R/G + Acessibilidade rápida -->
          <div class="studio__inspector">
            <div class="studio__map-card" ahigGlass="surface-input">
              <img
                class="studio__map-img"
                [src]="generatedDataUrl()"
                alt="Mapa de deslocamento RGBA gerado em Base64"
                width="88"
                height="88"
              />
              <div class="studio__map-meta">
                <strong>Mapa Base64 ({{ mapSize() }}×{{ mapSize() }})</strong>
                <span>Canal R = X · Canal G = Y · 128 = neutro</span>
                <div class="ahig-row">
                  <ahig-button variant="tinted" size="compact" (pressed)="copyBase64()">
                    <ahig-icon name="copy" [size]="14" />
                    {{ copiedTarget() === 'base64' ? 'Base64 copiado!' : 'Copiar Base64' }}
                  </ahig-button>
                  <ahig-button variant="glass" size="compact" (pressed)="copyPresetJson()">
                    <ahig-icon name="download" [size]="14" />
                    {{ copiedTarget() === 'json' ? 'Preset JSON copiado!' : 'Copiar Preset JSON' }}
                  </ahig-button>
                </div>
                <div class="ahig-row">
                  <ahig-button variant="prominent" size="compact" (pressed)="applyToSystem()">
                    <ahig-icon name="check-circle" [size]="14" />
                    Aplicar ao sistema
                  </ahig-button>
                  <ahig-button
                    variant="glass"
                    size="compact"
                    [disabled]="!systemApplied()"
                    (pressed)="clearSystemOverride()"
                  >
                    Remover do sistema
                  </ahig-button>
                  <span class="studio__label">
                    {{ systemApplied() ? 'Aplicado globalmente e persistido' : 'Somente preview local' }}
                  </span>
                </div>
                @if (persistenceError()) {
                  <p class="studio__label" role="alert">{{ persistenceError() }}</p>
                }
              </div>
            </div>

            <div class="studio__a11y-toggles" ahigGlass="surface-input">
              <ahig-glass-level
                ariaLabel="Grau de vidro do sistema"
                [value]="prefs.glassLevel()"
                (valueChange)="prefs.setGlassLevel($event)"
              />
              <ahig-motion-level
                ariaLabel="Grau de movimento do sistema"
                [value]="prefs.motionLevel()"
                (valueChange)="prefs.setMotionLevel($event)"
              />
              <ahig-toggle
                label="Spotlight na Borda"
                description="Brilho radial seguindo a proximidade do cursor"
                [checked]="prefs.spotlightEnabled()"
                (checkedChange)="prefs.setSpotlightEnabled($event)"
              />
            </div>
          </div>
        </section>

        <!-- Right: Controls Panel -->
        <aside class="studio__controls" ahigGlass="surface-card" ahigSpotlight>
          <div class="studio__controls-head">
            <h2 class="studio__section-title">Parâmetros do Preset</h2>
            <ahig-button variant="plain" size="compact" (pressed)="resetPreset()">
              Restaurar
            </ahig-button>
          </div>

          <!-- Seleção de preset base -->
          <div class="studio__group">
            <span class="studio__label">Preset AHIG Base</span>
            <div class="studio__preset-chips">
              @for (item of allPresets; track item.id) {
                <button
                  type="button"
                  class="studio__chip"
                  [class.is-active]="presetId() === item.id"
                  (click)="loadPreset(item.id)"
                >
                  {{ item.id }}
                </button>
              }
            </div>
          </div>

          <div class="studio__group">
            <span class="studio__label">Geometria</span>
            <ahig-segmented-control
              fullWidth
              ariaLabel="Geometria do mapa"
              [options]="geometryOptions"
              [value]="geometry()"
              (valueChange)="setGeometry($event)"
            />
          </div>

          <div class="studio__group">
            <span class="studio__label">Perfil de Curvatura</span>
            <ahig-segmented-control
              fullWidth
              ariaLabel="Curvatura do mapa"
              [options]="curvatureOptions"
              [value]="curvature()"
              (valueChange)="setCurvature($event)"
            />
          </div>

          <div class="studio__sliders">
            <ahig-slider
              label="Espessura da borda (bevel)"
              [min]="4"
              [max]="60"
              [step]="1"
              unit="%"
              [value]="Math.round(bevel() * 100)"
              (valueChange)="bevel.set($event / 100)"
            />
            <ahig-slider
              label="Suavidade do bevel"
              [min]="5"
              [max]="100"
              [step]="5"
              unit="%"
              [value]="Math.round(edgeSoftness() * 100)"
              (valueChange)="edgeSoftness.set($event / 100)"
            />
            <ahig-slider
              label="Escala de refração (SVG scale)"
              [min]="0"
              [max]="72"
              [step]="1"
              unit="px"
              [value]="displacementScale()"
              (valueChange)="displacementScale.set($event)"
            />
            <ahig-slider
              label="Micro-ruído líquido"
              [min]="0"
              [max]="15"
              [step]="1"
              unit="%"
              [value]="Math.round(noise() * 100)"
              (valueChange)="noise.set($event / 100)"
            />
            <ahig-slider
              label="Blur do material"
              [min]="0"
              [max]="40"
              [step]="2"
              unit="px"
              [value]="blur()"
              (valueChange)="blur.set($event)"
            />
            <ahig-slider
              label="Saturação"
              [min]="100"
              [max]="240"
              [step]="10"
              unit="%"
              [value]="saturate()"
              (valueChange)="saturate.set($event)"
            />
            <ahig-slider
              label="Opacidade do Tint"
              [min]="10"
              [max]="90"
              [step]="2"
              unit="%"
              [value]="Math.round(tintOpacity() * 100)"
              (valueChange)="tintOpacity.set($event / 100)"
            />
            <ahig-slider
              label="Ângulo da luz Fresnel"
              [min]="0"
              [max]="360"
              [step]="5"
              unit="°"
              [value]="rimAngle()"
              (valueChange)="rimAngle.set($event)"
            />
            <ahig-slider
              label="Elasticidade líquida (desliga em Reduce Motion)"
              [min]="0"
              [max]="45"
              [step]="1"
              unit="%"
              [value]="Math.round(elasticity() * 100)"
              (valueChange)="elasticity.set($event / 100)"
            />
          </div>
        </aside>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      min-height: 100dvh;
    }

    .studio {
      gap: var(--ahig-gap-section);
      background:
        radial-gradient(circle at 12% 10%, var(--ahig-accent-soft), transparent 44%),
        var(--ahig-background-primary);
    }

    .studio__topbar,
    .studio__stage-header,
    .studio__controls-head,
    .studio__brand,
    .studio__nav,
    .studio__preset-chips {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .studio__topbar,
    .studio__stage-header,
    .studio__controls-head {
      justify-content: space-between;
    }

    .studio__topbar,
    .studio__stage,
    .studio__controls {
      border-radius: var(--ahig-radius-xl);
    }

    .studio__topbar {
      padding: 12px 16px;
    }

    .studio__brand-badge {
      display: inline-flex;
      place-items: center;
      place-content: center;
      width: 36px;
      height: 36px;
      border-radius: var(--ahig-radius-sm);
      background: var(--ahig-accent-soft);
      color: var(--ahig-accent);
    }

    .studio__brand-text,
    .studio__stage,
    .studio__controls,
    .studio__bg-copy,
    .studio__map-meta,
    .studio__a11y-toggles,
    .studio__group,
    .studio__sliders {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: var(--ahig-space-3);
    }

    .studio__brand-text {
      gap: 2px;
    }

    .studio__title {
      font-size: var(--ahig-font-size-title3);
    }

    .studio__subtitle,
    .studio__map-meta,
    .studio__label {
      font-size: var(--ahig-font-size-caption1);
      color: var(--ahig-label-secondary);
    }

    .studio__workspace,
    .studio__inspector {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      min-width: 0;
    }

    .studio__workspace {
      align-items: flex-start;
      flex: 1 1 auto;
    }

    .studio__stage,
    .studio__controls {
      padding: 16px;
    }

    .studio__stage {
      flex: 1 1 540px;
    }

    .studio__controls {
      flex: 1 1 360px;
    }

    .studio__section-title {
      font-size: var(--ahig-font-size-headline);
    }

    .studio__svg-defs {
      position: absolute;
      width: 0;
      height: 0;
      overflow: hidden;
    }

    .studio__canvas-stage {
      position: relative;
      display: flex;
      place-items: center;
      place-content: center;
      min-height: clamp(360px, 48dvh, 480px);
      padding: 20px;
      border-radius: var(--ahig-radius-lg);
      overflow: hidden;
      background: var(--ahig-background-secondary);
    }

    .studio__bg-scroll {
      position: absolute;
      inset: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
    }

    .studio__bg-track {
      min-height: 760px;
      width: 100%;
    }

    .studio__bg-track.is-mesh {
      background:
        radial-gradient(circle at 20% 25%, var(--ahig-accent), transparent 44%),
        radial-gradient(circle at 80% 35%, var(--ahig-warning), transparent 44%),
        radial-gradient(circle at 45% 80%, var(--ahig-success), transparent 48%),
        var(--ahig-background-secondary);
    }

    .studio__bg-track.is-stripes {
      background:
        linear-gradient(90deg, var(--ahig-destructive) 2px, transparent 2px) 0 0/24px 24px,
        linear-gradient(0deg, var(--ahig-accent) 2px, transparent 2px) 0 0/24px 24px,
        var(--ahig-background-secondary);
    }

    .studio__bg-copy {
      gap: 32px;
      padding: 20px;
      font: 700 var(--ahig-font-size-title3)/1.3 var(--ahig-font-sans);
      color: var(--ahig-accent);
      opacity: 0.48;
    }

    .studio__editing-meta {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .studio__editing-meta strong {
      font-size: var(--ahig-font-size-footnote);
      color: var(--ahig-label-primary);
    }

    .studio__editing-meta span {
      font-size: var(--ahig-font-size-caption1);
      color: var(--ahig-label-secondary);
    }

    .studio__preview-samples {
      position: relative;
      z-index: 1;
      display: flex;
      justify-content: center;
      width: 100%;
      pointer-events: none;
    }

    .studio__drag-wrap {
      max-width: 480px;
      width: 100%;
      pointer-events: auto;
    }

    .studio__drag-frame {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      width: 100%;
    }

    .studio__drag-handle {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: var(--ahig-radius-pill);
      border: 1px solid color-mix(in srgb, var(--ahig-glass-rim-color) 40%, var(--ahig-separator));
      background: color-mix(in srgb, var(--ahig-surface-elevated) 82%, transparent);
      color: var(--ahig-label-secondary);
      font-size: var(--ahig-font-size-caption2);
      font-weight: 600;
      cursor: grab;
      touch-action: none;
    }

    .studio__drag-handle:active {
      cursor: grabbing;
    }

    .studio__map-card,
    .studio__a11y-toggles {
      flex: 1 1 260px;
      padding: 12px;
      border-radius: var(--ahig-radius-md);
    }

    .studio__map-card {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .studio__map-img {
      width: 72px;
      height: 72px;
      flex: none;
      border-radius: var(--ahig-radius-sm);
      border: 1px solid var(--ahig-separator);
      image-rendering: pixelated;
    }

    .studio__map-meta {
      gap: 4px;
    }

    .studio__map-meta strong {
      font-size: var(--ahig-font-size-footnote);
      color: var(--ahig-label-primary);
    }

    .studio__label {
      font-weight: 600;
    }

    .studio__chip {
      padding: 5px 10px;
      border-radius: var(--ahig-radius-pill);
      border: 1px solid var(--ahig-separator);
      background: var(--ahig-fill-quaternary);
      color: var(--ahig-label-secondary);
      font-size: var(--ahig-font-size-caption1);
    }

    .studio__chip.is-active {
      background: var(--ahig-accent-soft);
      border-color: var(--ahig-accent);
      color: var(--ahig-accent);
      font-weight: 600;
    }

  `,
})
export class GlassEditorPage {
  private readonly maps = inject(DisplacementMapService);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  readonly prefs = inject(GlassPreferencesService);
  private readonly presetOverrides = inject(GlassPresetOverridesService);

  protected readonly Math = Math;
  private readonly previewDrag = viewChild<CdkDrag>('previewDrag');
  readonly allPresets: readonly GlassPreset[] = GLASS_PRESETS;

  readonly wallpaperOptions: readonly AhigSegmentOption[] = [
    { value: 'mesh', label: 'Mesh' },
    { value: 'stripes', label: 'Grades' },
    { value: 'typography', label: 'Texto' },
  ];

  readonly geometryOptions: readonly AhigSegmentOption[] = [
    { value: 'pill', label: 'Pill' },
    { value: 'squircle', label: 'Squircle' },
    { value: 'circle', label: 'Circle' },
    { value: 'capsule-bar', label: 'Capsule' },
  ];

  readonly curvatureOptions: readonly AhigSegmentOption[] = [
    { value: 'flat-bevel', label: 'Flat' },
    { value: 'convex-lens', label: 'Convex' },
    { value: 'liquid-dome', label: 'Dome' },
    { value: 'concave-edge', label: 'Concave' },
  ];

  readonly wallpaper = signal<PreviewWallpaper>('mesh');
  readonly presetId = signal<GlassPresetId>('surface-card');
  readonly geometry = signal<GlassGeometry>('squircle');
  readonly curvature = signal<GlassCurvatureProfile>('flat-bevel');
  readonly bevel = signal(0.16);
  readonly edgeSoftness = signal(0.45);
  readonly displacementScale = signal(14);
  readonly noise = signal(0.02);
  readonly blur = signal(6);
  readonly saturate = signal(195);
  readonly tintOpacity = signal(0.26);
  readonly rimAngle = signal(135);
  readonly chromaticAberration = signal(0.24);
  readonly elasticity = signal(0.22);
  readonly mapSize = signal(128);
  readonly copiedTarget = signal<'base64' | 'json' | null>(null);
  readonly systemApplied = computed(() => this.presetOverrides.hasOverride(this.presetId()));
  readonly persistenceError = this.presetOverrides.persistenceError;
  private readonly hydrated = signal(false);

  readonly studioScaleR = computed(() =>
    glassObjectBoxScale(this.displacementScale(), this.chromaticAberration(), 1),
  );

  readonly studioScaleG = computed(() => glassObjectBoxScale(this.displacementScale()));

  readonly studioScaleB = computed(() =>
    glassObjectBoxScale(this.displacementScale(), this.chromaticAberration(), -1),
  );

  readonly previewMeta = computed<StudioPreviewMeta>(() => STUDIO_PREVIEW_META[this.presetId()]);

  readonly resolvedRadius = computed(() => {
    const base = this.presetOverrides.effectivePreset(this.presetId());
    if (this.geometry() === base.geometry) {
      return base.radius;
    }

    switch (this.geometry()) {
      case 'pill':
      case 'capsule-bar':
        return '999px';
      case 'circle':
        return '50%';
      default:
        return base.radius;
    }
  });

  readonly livePreset = computed<GlassPreset>(() => {
    const base = this.presetOverrides.effectivePreset(this.presetId());
    return {
      ...base,
      geometry: this.geometry(),
      curvature: this.curvature(),
      bevel: this.bevel(),
      edgeSoftness: this.edgeSoftness(),
      displacementScale: this.displacementScale(),
      noise: this.noise(),
      chromaticAberration: this.chromaticAberration(),
      blur: this.blur(),
      saturate: this.saturate(),
      tintOpacity: this.tintOpacity(),
      rimAngle: this.rimAngle(),
      radius: this.resolvedRadius(),
    };
  });

  readonly generatedDataUrl = computed(() => {
    if (!this.hydrated()) {
      return NEUTRAL_DISPLACEMENT_MAP_DATA_URL;
    }

    return (
      this.maps.generate({
        size: this.mapSize(),
        geometry: this.geometry(),
        curvature: this.curvature(),
        bevel: this.bevel(),
        edgeSoftness: this.edgeSoftness(),
        noise: this.noise(),
      }) ?? NEUTRAL_DISPLACEMENT_MAP_DATA_URL
    );
  });

  constructor() {
    this.loadPreset('surface-card');

    effect(() => {
      const override = this.presetOverrides.overrides()[this.presetId()];
      if (override) {
        this.applyControls(override);
      }
    });

    afterNextRender(() => this.hydrated.set(true));
  }

  loadPreset(id: GlassPresetId): void {
    const preset = this.presetOverrides.effectivePreset(id);
    this.presetId.set(preset.id);
    this.applyControls(preset);
  }

  private applyControls(preset: GlassPreset): void {
    this.geometry.set(preset.geometry);
    this.curvature.set(preset.curvature);
    this.bevel.set(preset.bevel);
    this.edgeSoftness.set(preset.edgeSoftness);
    this.displacementScale.set(preset.displacementScale);
    this.noise.set(preset.noise);
    this.blur.set(preset.blur);
    this.saturate.set(preset.saturate);
    this.tintOpacity.set(preset.tintOpacity);
    this.rimAngle.set(preset.rimAngle);
    this.chromaticAberration.set(preset.chromaticAberration);
    if (preset.map) {
      this.mapSize.set(preset.map.width);
    }
  }

  applyToSystem(): void {
    const map: GlassDisplacementMap = {
      dataUrl: this.generatedDataUrl(),
      width: this.mapSize(),
      height: this.mapSize(),
    };

    this.presetOverrides.apply({ ...this.livePreset(), map }, map);
  }

  clearSystemOverride(): void {
    this.presetOverrides.clear(this.presetId());
    this.loadPreset(this.presetId());
  }

  resetPreset(): void {
    this.loadPreset(this.presetId());
  }

  resetCardPosition(): void {
    this.previewDrag()?.reset();
  }

  setWallpaper(value: string): void {
    this.wallpaper.set(value as PreviewWallpaper);
  }

  setGeometry(value: string): void {
    this.geometry.set(value as GlassGeometry);
  }

  setCurvature(value: string): void {
    this.curvature.set(value as GlassCurvatureProfile);
  }

  async copyBase64(): Promise<void> {
    await this.writeClipboard(this.generatedDataUrl(), 'base64');
  }

  async copyPresetJson(): Promise<void> {
    const base = this.presetOverrides.effectivePreset(this.presetId());
    const payload: GlassPreset = {
      ...base,
      geometry: this.geometry(),
      curvature: this.curvature(),
      bevel: Number(this.bevel().toFixed(3)),
      edgeSoftness: Number(this.edgeSoftness().toFixed(3)),
      displacementScale: this.displacementScale(),
      noise: Number(this.noise().toFixed(3)),
      chromaticAberration: Number(this.chromaticAberration().toFixed(3)),
      blur: this.blur(),
      saturate: this.saturate(),
      tintOpacity: Number(this.tintOpacity().toFixed(3)),
      rimAngle: this.rimAngle(),
      map: {
        dataUrl: this.generatedDataUrl(),
        width: this.mapSize(),
        height: this.mapSize(),
      },
    };
    await this.writeClipboard(JSON.stringify(payload, null, 2), 'json');
  }

  private async writeClipboard(text: string, target: 'base64' | 'json'): Promise<void> {
    if (!this.isBrowser) return;
    const clipboard = this.document.defaultView?.navigator?.clipboard;
    if (!clipboard) return;
    try {
      await clipboard.writeText(text);
      this.copiedTarget.set(target);
      this.document.defaultView?.setTimeout(() => {
        if (this.copiedTarget() === target) {
          this.copiedTarget.set(null);
        }
      }, 1800);
    } catch {
      // Silencioso caso permissão de clipboard seja negada pelo contexto
    }
  }
}
