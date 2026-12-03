import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  PLATFORM_ID,
  computed,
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
  AhigAccordionComponent,
  AhigAccordionItemComponent,
  AhigAutocompleteComponent,
  AhigBadgeComponent,
  AhigButtonComponent,
  AhigGlassLevelComponent,
  AhigCalendarComponent,
  AhigActionSheetComponent,
  AhigCardComponent,
  AhigCarouselComponent,
  AhigCarouselSlideComponent,
  AhigCheckboxComponent,
  AhigChipComponent,
  AhigChipGroupComponent,
  AhigColorWellComponent,
  AhigConfirmDialogService,
  AhigContextMenuComponent,
  AhigContextMenuItemComponent,
  AhigContainerComponent,
  AhigCounterComponent,
  AhigDatePickerComponent,
  AhigDialogService,
  AhigDrawerComponent,
  AhigEmptyStateComponent,
  AhigIconComponent,
  AhigKpiTileComponent,
  AhigLightboxComponent,
  AhigListComponent,
  AhigListRowComponent,
  AhigMaskDirective,
  AhigMediaBoxComponent,
  AhigMotionLevelComponent,
  AhigMenuComponent,
  AhigMenuItemComponent,
  AhigMenuTriggerDirective,
  AhigNavBarComponent,
  AhigNavItemComponent,
  AhigNavigationBarComponent,
  AhigOptionComponent,
  AhigPageHeaderComponent,
  AhigPopoverComponent,
  AhigPopoverTriggerDirective,
  AhigProgressComponent,
  AhigRadioComponent,
  AhigRadioGroupComponent,
  AhigSearchFieldComponent,
  AhigSegmentedControlComponent,
  AhigSelectComponent,
  AhigSidebarComponent,
  AhigSliderComponent,
  AhigSplitButtonComponent,
  AhigStepperComponent,
  AhigTabComponent,
  AhigTabsComponent,
  AhigTextareaComponent,
  AhigToastComponent,
  AhigTextFieldComponent,
  AhigToastService,
  AhigToggleComponent,
  AhigToolbarComponent,
  type AhigAutocompleteOption,
  type AhigChipValue,
  type AhigColorWellColor,
  type AhigLightboxItem,
  type AhigNavItem,
  type AhigSegmentOption,
  type AhigStep,
} from '../../components/ahig';
import {
  AhigRevealDirective,
  AhigScrollHideDirective,
  AhigTextAnimateDirective,
  GsapPresetsService,
  type AhigAnimation,
} from '../../core/animations';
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

type ShowcaseCategory = 'all' | 'controls' | 'dialogs' | 'overlays' | 'advanced' | 'media' | 'surfaces' | 'material';
type ShowcaseBackdropMode = 'default' | 'mesh' | 'stripes' | 'typography';

function showcaseArtwork(
  title: string,
  from: string,
  to: string,
  accent = '#ffffff',
): string {
  const titleNode = title
    ? `<text x="56" y="616" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="700" letter-spacing="-0.02em" fill="#fff" fill-opacity="0.92">${title}</text>`
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${from}"/>
        <stop offset="55%" stop-color="${to}"/>
        <stop offset="100%" stop-color="#090d16"/>
      </linearGradient>
      <radialGradient id="orb1" cx="50%" cy="46%" r="42%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.72"/>
        <stop offset="45%" stop-color="${from}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${to}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="beam" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stop-color="#fff" stop-opacity="0"/>
        <stop offset="50%" stop-color="#fff" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#fff" stroke-opacity="0.14" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="1200" height="675" fill="url(#bg)"/>
    <rect width="1200" height="675" fill="url(#grid)"/>
    <polygon points="0,540 1200,120 1200,260 0,675" fill="url(#beam)"/>
    <circle cx="600" cy="320" r="340" fill="url(#orb1)"/>
    <circle cx="600" cy="320" r="210" fill="none" stroke="#fff" stroke-opacity="0.34" stroke-width="2.5"/>
    <circle cx="600" cy="320" r="140" fill="none" stroke="#fff" stroke-opacity="0.48" stroke-width="2"/>
    <circle cx="600" cy="320" r="74" fill="none" stroke="${accent}" stroke-opacity="0.55" stroke-width="2.5"/>
    <circle cx="980" cy="145" r="130" fill="#fff" fill-opacity="0.14"/>
    <circle cx="220" cy="520" r="170" fill="${accent}" fill-opacity="0.18"/>
    <path d="M0 490 Q 320 390 600 450 T 1200 380 L 1200 675 L 0 675 Z" fill="#000" fill-opacity="0.24"/>
    ${titleNode}
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

@Component({
  selector: 'ahig-showcase-page',
  imports: [
    FormsModule,
    AhigDemoBadgeComponent,
    ElasticGlassDirective,
    AhigRevealDirective,
    AhigScrollHideDirective,
    AhigTextAnimateDirective,
    RouterLink,
    MatButtonModule,
    MatSlideToggleModule,
    MatProgressBarModule,
      LiquidGlassDirective,
    SpotlightBorderDirective,
    AhigAccordionComponent,
    AhigAccordionItemComponent,
    AhigAutocompleteComponent,
    AhigButtonComponent,
    AhigGlassLevelComponent,
    AhigCalendarComponent,
    AhigActionSheetComponent,
    AhigCardComponent,
    AhigCarouselComponent,
    AhigCarouselSlideComponent,
    AhigCheckboxComponent,
    AhigChipComponent,
    AhigChipGroupComponent,
    AhigColorWellComponent,
    AhigContainerComponent,
    AhigContextMenuComponent,
    AhigContextMenuItemComponent,
    AhigCounterComponent,
    AhigDatePickerComponent,
    AhigDrawerComponent,
    AhigEmptyStateComponent,
    AhigIconComponent,
    AhigKpiTileComponent,
    AhigLightboxComponent,
    AhigListComponent,
    AhigListRowComponent,
    AhigMaskDirective,
    AhigMediaBoxComponent,
    AhigMotionLevelComponent,
  AhigMotionLevelComponent,
    AhigMenuComponent,
    AhigMenuItemComponent,
    AhigMenuTriggerDirective,
    AhigNavBarComponent,
    AhigNavItemComponent,
    AhigNavigationBarComponent,
    AhigOptionComponent,
    AhigPageHeaderComponent,
    AhigPopoverComponent,
    AhigPopoverTriggerDirective,
    AhigBadgeComponent,
    AhigRadioComponent,
    AhigRadioGroupComponent,
    AhigSearchFieldComponent,
    AhigSelectComponent,
    AhigSidebarComponent,
    AhigSplitButtonComponent,
    AhigStepperComponent,
    AhigTabComponent,
    AhigTabsComponent,
    AhigTextareaComponent,
    AhigToastComponent,
    AhigTextFieldComponent,
    AhigToggleComponent,
    AhigToolbarComponent,
    AhigSegmentedControlComponent,
    AhigSliderComponent,
    AhigProgressComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ahig-toast />
    <div class="ahig-page showcase" [class.showcase--cards-hidden]="hideCardsActive()">
      <!-- Fundo dinâmico sutil para evidenciar a refração de todos os cards -->
      <div
        class="showcase__backdrop"
        [class.is-mesh]="effectiveBackdrop() === 'mesh'"
        [class.is-stripes]="effectiveBackdrop() === 'stripes'"
        [class.is-typography]="effectiveBackdrop() === 'typography'"
        aria-hidden="true"
      >
        @if (effectiveBackdrop() === 'default') {
          <span class="showcase__blob showcase__blob--1"></span>
          <span class="showcase__blob showcase__blob--2"></span>
        } @else if (effectiveBackdrop() === 'typography') {
          <div class="showcase__backdrop-copy">
            @for (line of backdropCopyLines; track $index) {
              <span>{{ line }}</span>
            }
          </div>
        }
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
          <ahig-glass-level
            ariaLabel="Grau de vidro"
            [value]="prefs.glassLevel()"
            (valueChange)="prefs.setGlassLevel($event)"
          />

          <ahig-motion-level
            ariaLabel="Grau de movimento"
            [value]="prefs.motionLevel()"
            (valueChange)="prefs.setMotionLevel($event)"
          />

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

          <a class="ahig-demo-link ahig-demo-link--tinted" routerLink="/studio/glass-editor">
            <ahig-icon name="sliders" [size]="14" />
            Editor Base64
          </a>

          <a class="ahig-demo-link" routerLink="/login">
            <ahig-icon name="lock" [size]="14" />
            Login
          </a>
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
        @if (prefs.glassLevel() === 2) {
          <div class="showcase__sim-controls">
            <ahig-toggle
              label="Ocultar cards de fundo"
              [(checked)]="hideBackdropCards"
            />
            @if (hideBackdropCards()) {
              <ahig-segmented-control
                ariaLabel="Fundo de simulação"
                [options]="backdropOptions"
                [value]="backdropMode()"
                (valueChange)="setBackdropMode($event)"
              />
            }
          </div>
        }
        @if (lastDialogResult() !== null) {
          <ahig-badge tone="success">Último diálogo: {{ lastDialogResult() }}%</ahig-badge>
        }
      </div>

      <!-- Grade Bento dos componentes -->
      <main #cardsGrid class="showcase__grid">
        @if (showSection('controls')) {
          <!-- 1. Botões -->
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08" ahigElasticScope="card">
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
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08" ahigElasticScope="card">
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

          <!-- 2b. Textarea, Checkbox & Radio Group -->
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-textarea, checkbox & radio</h2>
                <p>Formulários CVA · indeterminado + roving tabindex</p>
              </div>
              <ahig-badge tone="accent">Passo 2</ahig-badge>
            </div>

            <ahig-textarea
              label="Notas do lançamento"
              placeholder="Descreva alterações ou contexto..."
              [rows]="3"
              [maxLength]="160"
              showCharacterCount
              autoResize
              [(value)]="textareaNotes"
              hint="Auto-resize CSS com spotlight reativo"
            />

            <div class="showcase__demo-row">
              <ahig-checkbox
                label="Aceitar termos"
                description="Micro-spring GSAP no check"
                [(checked)]="termsAccepted"
              />
              <ahig-checkbox
                label="Seleção mista"
                [indeterminate]="mixedIndeterminate()"
                [(checked)]="mixedAll"
                (changed)="mixedIndeterminate.set(false)"
              />
            </div>

            <ahig-radio-group
              label="Canal de entrega"
              orientation="horizontal"
              [(value)]="deliveryTier"
            >
              <ahig-radio value="stable" label="Stable" />
              <ahig-radio value="beta" label="Beta" />
              <ahig-radio value="canary" label="Canary" />
            </ahig-radio-group>
          </article>

          <!-- 2c. Select & Autocomplete -->
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-select & ahig-autocomplete</h2>
                <p>Popover <code>surface-popover</code> via <code>@angular/cdk/overlay</code></p>
              </div>
              <ahig-badge tone="accent">Overlay</ahig-badge>
            </div>

            <ahig-select
              label="Preset de vidro"
              searchable
              [(value)]="selectedPreset"
              hint="Suporta busca interna, teclado e CVA"
            >
              <ahig-option value="surface-card" label="Surface Card" icon="layers" badge="Base" />
              <ahig-option value="surface-popover" label="Surface Popover" icon="sparkles" />
              <ahig-option value="surface-modal" label="Surface Modal" icon="shield" />
              <ahig-option value="button-pill" label="Button Pill" icon="sliders" />
            </ahig-select>

            <ahig-autocomplete
              label="Tecnologia principal"
              allowCreate
              panelHeaderTitle="Stack AHIG"
              [options]="stackOptions()"
              [(value)]="selectedStack"
              (created)="onStackCreated($event)"
              hint="Combobox ARIA + criação rápida via allowCreate"
            />
          </article>

          <!-- 2d. Date Picker, Calendar & Mask -->
          <article class="showcase__card b-8" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-date-picker, calendar & ahigMask</h2>
                <p>Calendário localizado via <code>Intl.DateTimeFormat</code> + máscaras BR</p>
              </div>
              <ahig-badge tone="success">Intl + A11y</ahig-badge>
            </div>

            <div class="sc-split">
              <div class="sc-mf" style="gap: var(--ahig-space-3)">
                <ahig-date-picker
                  label="Agendamento de deploy"
                  enableTime
                  [(value)]="scheduledDate"
                  hint="Suporta seleção de hora e navegação por setas"
                />

                <label class="sc-mf">
                  <span class="sc-ml">Telefone com [ahigMask]</span>
                  <input
                    type="tel"
                    class="sc-mi"
                    ahigGlass="surface-input"
                    ahigMask="phone"
                    placeholder="(11) 99999-9999"
                    [ngModel]="maskedPhone()"
                    (ngModelChange)="maskedPhone.set($event)"
                  />
                </label>
              </div>

              <ahig-calendar compact [(selectedDay)]="calendarDay" />
            </div>
          </article>

          <!-- 3. Slider, Progress, Segmented & Badges -->
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08" ahigElasticScope="card">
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
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-dialog & ahig-dialog-double</h2>
                <p>Abertura e fechamento animam na GPU a partir do <code>DOMRect</code> do botão clicado</p>
              </div>
              <ahig-badge tone="accent">Origin Morph</ahig-badge>
            </div>

            <div class="showcase__demo-row">
              <ahig-button #btnLeft variant="glass" (pressed)="openSingleDialog(btnLeft.nativeElement)">
                <ahig-icon name="sparkles" [size]="15" />
                Dialog (Esq)
              </ahig-button>

              <ahig-button #btnDouble variant="prominent" (pressed)="openDoubleDialog(btnDouble.nativeElement)">
                <ahig-icon name="panel-right" [size]="15" />
                Dialog Double (Aside)
              </ahig-button>

              <ahig-button #btnRight variant="tinted" (pressed)="openSingleDialog(btnRight.nativeElement)">
                <ahig-icon name="arrow-right" [size]="15" />
                Dialog (Dir)
              </ahig-button>
            </div>
          </article>
        }

        @if (showSection('overlays')) {
          <!-- 5. Menu & Split Button -->
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-menu & ahig-split-button</h2>
                <p>CDK Overlay com <code>role="menu"</code>, setas/Home/End/Esc e split button composto</p>
              </div>
              <ahig-badge tone="accent">Overlay</ahig-badge>
            </div>

            <div class="showcase__demo-row">
              <ahig-button variant="glass" [ahigMenuTriggerFor]="actionsMenu">
                <ahig-icon name="sliders" [size]="15" />
                Ações do item
              </ahig-button>

              <ahig-menu #actionsMenu ariaLabel="Ações do item">
                <ahig-menu-item (activated)="notify('Editar selecionado', 'info')">
                  <ahig-icon name="sliders" [size]="15" />
                  Editar
                </ahig-menu-item>
                <ahig-menu-item (activated)="notify('Item duplicado')">
                  <ahig-icon name="copy" [size]="15" />
                  Duplicar
                </ahig-menu-item>
                <ahig-menu-item [disabled]="true">
                  <ahig-icon name="trash" [size]="15" />
                  Excluir (bloqueado)
                </ahig-menu-item>
              </ahig-menu>

              <ahig-split-button variant="prominent" (mainPressed)="notify('Publicado')">
                <span ahigSplitMain>Publicar</span>
                <ahig-menu-item ahigSplitMenu (activated)="notify('Agendado', 'info')">
                  Agendar
                </ahig-menu-item>
                <ahig-menu-item ahigSplitMenu (activated)="notify('Rascunho salvo')">
                  Salvar rascunho
                </ahig-menu-item>
              </ahig-split-button>
            </div>

            <p class="showcase__subtitle">
              O menu devolve o foco ao gatilho; o split usa duas metades de <code>ahig-button</code>.
            </p>
          </article>

          <!-- 6. Confirm Dialog & Toast -->
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-confirm-dialog & ahig-toast</h2>
                <p>Confirmação com <code>Promise&lt;boolean&gt;</code> e notificações globais</p>
              </div>
              <ahig-badge tone="neutral">Feedback</ahig-badge>
            </div>

            <div class="showcase__demo-row">
              <ahig-button variant="destructive" (pressed)="confirmDelete()">
                <ahig-icon name="trash" [size]="15" />
                Excluir com confirmação
              </ahig-button>
              <ahig-button variant="glass" (pressed)="notify('Operação concluída')">
                Toast sucesso
              </ahig-button>
              <ahig-button variant="glass" (pressed)="notify('Falha simulada', 'error')">
                Toast erro
              </ahig-button>
            </div>

            <p class="showcase__subtitle">
              O toast é um <code>role="status"</code> com auto-dismiss limpo e ação opcional.
            </p>
          </article>

          <!-- 7. Chips -->
          <article class="showcase__card b-12" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-chip & ahig-chip-group</h2>
                <p>Seleção <code>single</code>/<code>multiple</code>/<code>none</code>, remoção, contagem e CVA</p>
              </div>
              <ahig-badge tone="success">Interativo</ahig-badge>
            </div>

            <div class="showcase__chip-grid">
              <section class="showcase__chip-demo" aria-label="Chips seleção única">
                <h3 class="showcase__subtitle">single</h3>
                <ahig-chip-group selectionMode="single" [(value)]="chipSingle" ariaLabel="Filtro único">
                  <ahig-chip value="angular" label="Angular" icon="apple" />
                  <ahig-chip value="ssr" label="SSR" />
                  <ahig-chip value="gsap" label="GSAP" count="12" />
                </ahig-chip-group>
                <p class="showcase__subtitle">Selecionado: {{ chipSingle() }}</p>
              </section>

              <section class="showcase__chip-demo" aria-label="Chips seleção múltipla">
                <h3 class="showcase__subtitle">multiple + removable</h3>
                <ahig-chip-group
                  selectionMode="multiple"
                  [(value)]="chipMultiple"
                  (removed)="onChipRemoved($event)"
                  ariaLabel="Filtros múltiplos"
                >
                  <ahig-chip value="glass" label="Liquid Glass" removable />
                  <ahig-chip value="a11y" label="A11y" removable />
                  <ahig-chip value="cdk" label="CDK" />
                </ahig-chip-group>
                <p class="showcase__subtitle">Selecionados: {{ chipMultiple() }}</p>
              </section>

              <section class="showcase__chip-demo" aria-label="Chips de ação">
                <h3 class="showcase__subtitle">none (ações)</h3>
                <ahig-chip-group selectionMode="none" ariaLabel="Ações rápidas">
                  <ahig-chip value="filter" label="Filtrar" icon="search" (pressed)="notify('Filtro aberto', 'info')" />
                  <ahig-chip value="export" label="Exportar" icon="download" (pressed)="notify('Exportação iniciada', 'info')" />
                  <ahig-chip value="delete" label="Excluir" icon="trash" variant="outline" (pressed)="confirmDelete()" />
                </ahig-chip-group>
              </section>
            </div>
          </article>
        }

        @if (showSection('advanced')) {
          <!-- Avançados · Toolbar + List -->
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-toolbar & ahig-list</h2>
                <p>Composição de ações e linhas com seleção, slots e densidade</p>
              </div>
              <ahig-badge tone="neutral">Layout</ahig-badge>
            </div>

            <ahig-toolbar ariaLabel="Ações da lista de projetos">
              <span ahigToolbarStart>
                <ahig-badge tone="neutral">3 itens</ahig-badge>
              </span>
              <ahig-button variant="tinted" size="compact" (pressed)="notify('Novo projeto', 'info')">
                <ahig-icon name="plus" [size]="14" />
                Novo
              </ahig-button>
              <div ahigToolbarEnd>
                <ahig-button icon size="compact" variant="glass" ariaLabel="Filtrar" (pressed)="notify('Filtro', 'info')">
                  <ahig-icon name="search" [size]="14" />
                </ahig-button>
                <ahig-button icon size="compact" variant="glass" ariaLabel="Ajustes" (pressed)="notify('Ajustes', 'info')">
                  <ahig-icon name="sliders" [size]="14" />
                </ahig-button>
              </div>
            </ahig-toolbar>

            <ahig-list ariaLabel="Projetos" divided>
              <ahig-list-row
                interactive
                [selected]="rowSelectedA()"
                (selectedChange)="rowSelectedA.set($event)"
                ariaLabel="Projeto Aurora"
              >
                <span ahigListLeading><ahig-icon name="layers" [size]="18" /></span>
                <div style="display:flex;flex-direction:column;gap:2px;min-width:0">
                  <strong>Aurora</strong>
                  <span class="showcase__subtitle">Atualizado há 2 horas</span>
                </div>
                <span ahigListTrailing><ahig-badge tone="success">Ativo</ahig-badge></span>
              </ahig-list-row>

              <ahig-list-row
                interactive
                [selected]="rowSelectedB()"
                (selectedChange)="rowSelectedB.set($event)"
                ariaLabel="Projeto Base64"
              >
                <span ahigListLeading><ahig-icon name="sliders" [size]="18" /></span>
                <div style="display:flex;flex-direction:column;gap:2px;min-width:0">
                  <strong>Base64 Studio</strong>
                  <span class="showcase__subtitle">Rascunho salvo ontem</span>
                </div>
                <span ahigListTrailing><ahig-badge tone="warning">Rascunho</ahig-badge></span>
              </ahig-list-row>

              <ahig-list-row ariaLabel="Projeto arquivado" [disabled]="true">
                <span ahigListLeading><ahig-icon name="inbox" [size]="18" /></span>
                <div style="display:flex;flex-direction:column;gap:2px;min-width:0">
                  <strong>Arquivo 2025</strong>
                  <span class="showcase__subtitle">Somente leitura</span>
                </div>
                <span ahigListTrailing><ahig-badge tone="neutral">Arquivado</ahig-badge></span>
              </ahig-list-row>
            </ahig-list>
          </article>

          <!-- Avançados · Popover + Context menu -->
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-popover & ahig-context-menu</h2>
                <p>Light dismiss ancorado e menu de contexto por coordenadas</p>
              </div>
              <ahig-badge tone="accent">Overlays</ahig-badge>
            </div>

            <div class="showcase__demo-row">
              <ahig-button variant="glass" [ahigPopoverTriggerFor]="filtersPopover">
                <ahig-icon name="sliders" [size]="15" />
                Abrir filtros
              </ahig-button>
            </div>

            <ahig-popover #filtersPopover ariaLabel="Filtros do catálogo">
              <strong>Filtrar por tecnologia</strong>
              <ahig-chip-group selectionMode="multiple" [(value)]="chipMultiple" ariaLabel="Tecnologias">
                <ahig-chip value="glass" label="Liquid Glass" />
                <ahig-chip value="a11y" label="A11y" />
                <ahig-chip value="cdk" label="CDK" />
              </ahig-chip-group>
              <ahig-button variant="tinted" size="compact" (pressed)="notify('Filtros aplicados')">
                Aplicar filtros
              </ahig-button>
            </ahig-popover>

            <div style="display:flex;align-items:center;gap:var(--ahig-space-2);min-height:var(--ahig-touch-target);padding:var(--ahig-space-3);border:1px dashed var(--ahig-separator);border-radius:var(--ahig-radius-card);color:var(--ahig-label-secondary);font-size:var(--ahig-font-size-footnote);cursor:context-menu" (contextmenu)="openContextMenu($event, ctxMenu)">
              <ahig-icon name="menu" [size]="18" />
              <span>Clique com o botão direito para abrir o menu de contexto</span>
            </div>

            <ahig-context-menu #ctxMenu ariaLabel="Ações do projeto">
              <ahig-context-menu-item (activated)="notify('Renomear', 'info')">
                <ahig-icon name="sliders" [size]="14" />
                Renomear
              </ahig-context-menu-item>
              <ahig-context-menu-item (activated)="notify('Duplicado')">
                <ahig-icon name="copy" [size]="14" />
                Duplicar
              </ahig-context-menu-item>
              <ahig-context-menu-item destructive (activated)="notify('Remover', 'error')">
                <ahig-icon name="trash" [size]="14" />
                Remover
              </ahig-context-menu-item>
            </ahig-context-menu>
          </article>

          <!-- Avançados · Action sheet -->
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-action-sheet</h2>
                <p>Folha inferior com focus trap e light dismiss</p>
              </div>
              <ahig-badge tone="neutral">Sheet</ahig-badge>
            </div>

            <ahig-button variant="tinted" (pressed)="actionSheetOpen.set(true)">
              Abrir action sheet
            </ahig-button>

            <ahig-action-sheet
              [(open)]="actionSheetOpen"
              title="Compartilhar projeto"
              description="Escolha como deseja compartilhar o link."
              ariaLabel="Ações de compartilhamento"
            >
              <ahig-button ahigActionSheetActions variant="glass" (pressed)="actionSheetOpen.set(false); notify('Link copiado')">
                <ahig-icon name="copy" [size]="15" />
                Copiar link
              </ahig-button>
              <ahig-button ahigActionSheetActions variant="glass" (pressed)="actionSheetOpen.set(false); notify('Convite enviado')">
                <ahig-icon name="mail" [size]="15" />
                Enviar convite
              </ahig-button>
              <ahig-button ahigActionSheetActions variant="glass" (pressed)="actionSheetOpen.set(false)">
                Cancelar
              </ahig-button>
            </ahig-action-sheet>

            <p class="showcase__subtitle">WAI-ARIA dialog + aria-modal, Esc/backdrop e retorno de foco.</p>
          </article>

          <!-- Avançados · Inputs de composição -->
          <article class="showcase__card b-8" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-search-field · ahig-stepper · ahig-color-well</h2>
                <p>Busca com CVA, etapas navegáveis e seletor de cor acessível</p>
              </div>
              <ahig-badge tone="success">Formulário</ahig-badge>
            </div>

            <ahig-search-field
              [value]="searchDemo()"
              (valueChange)="searchDemo.set($event)"
              placeholder="Buscar componentes…"
              ariaLabel="Buscar componentes"
            />

            <ahig-stepper
              [steps]="stepperSteps"
              [active]="stepActive()"
              (activeChange)="stepActive.set($event)"
              ariaLabel="Etapas de configuração"
            />

            <div class="showcase__demo-row">
              <ahig-color-well
                [colors]="colorOptions"
                [value]="colorValue()"
                (valueChange)="colorValue.set($event)"
                [columns]="6"
                ariaLabel="Cor do destaque"
              />
              <span class="showcase__subtitle">Amostra: {{ colorValue() }}</span>
            </div>
          </article>
        }

        @if (showSection('media')) {
          <!-- 8. Carousel -->
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-carousel</h2>
                <p>Swipe, lentes de navegação, cápsula de pontos e autoplay pausável</p>
              </div>
              <ahig-badge tone="accent">Mídia</ahig-badge>
            </div>

            <ahig-carousel ariaLabel="Destaques do design system" [autoplay]="7000">
              <ahig-carousel-slide>
                <div class="sc-slide" [style.background-image]="'url(' + carouselSlides[0] + ')'">
                  <span class="sc-slide__eyebrow">01 · Superfícies</span>
                  <h3>Liquid Glass em camadas</h3>
                  <p>Profundidade, refração óptica e bordas especulares em componentes nativos.</p>
                </div>
              </ahig-carousel-slide>
              <ahig-carousel-slide>
                <div class="sc-slide" [style.background-image]="'url(' + carouselSlides[1] + ')'">
                  <span class="sc-slide__eyebrow">02 · Movimento</span>
                  <h3>Física com propósito</h3>
                  <p>Spring, Flip e micro-interações que respeitam reduceMotion.</p>
                </div>
              </ahig-carousel-slide>
              <ahig-carousel-slide>
                <div class="sc-slide" [style.background-image]="'url(' + carouselSlides[2] + ')'">
                  <span class="sc-slide__eyebrow">03 · Acessibilidade</span>
                  <h3>Teclado primeiro</h3>
                  <p>ARIA, foco visível e alvos de toque de 44px em toda a biblioteca.</p>
                </div>
              </ahig-carousel-slide>
            </ahig-carousel>
          </article>

          <!-- 9. Lightbox & Galeria de Imagens -->
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-lightbox</h2>
                <p>Galeria de imagens, overlay fullscreen, filmstrip e zoom em GPU</p>
              </div>
              <ahig-badge tone="neutral">Imagens</ahig-badge>
            </div>

            <div class="sc-gallery">
              @for (item of lightboxItems; track item.src; let i = $index) {
                <button
                  type="button"
                  class="sc-thumb"
                  [attr.aria-label]="'Abrir ' + (item.title ?? 'imagem') + ' no visualizador'"
                  (click)="openLightbox(i)"
                >
                  <img [src]="item.src" [alt]="item.alt ?? ''" loading="lazy" decoding="async" />
                  <span class="sc-thumb__overlay">
                    <span class="sc-thumb__title">{{ item.title }}</span>
                    <span class="sc-thumb__icon" aria-hidden="true">
                      <ahig-icon name="maximize" [size]="14" />
                    </span>
                  </span>
                </button>
              }
            </div>

            <div class="showcase__demo-row">
              <ahig-button variant="glass" (pressed)="openLightbox(0)">
                <ahig-icon name="eye" [size]="15" />
                Abrir visualizador
              </ahig-button>
              <ahig-badge tone="accent">{{ lightboxItems.length }} imagens · Filmstrip</ahig-badge>
            </div>

            <ahig-lightbox
              [items]="lightboxItems"
              [(open)]="lightboxOpen"
              [initialIndex]="lightboxIndex()"
            />
          </article>

          <!-- 10. Media box (Imagens & Player de Vídeo iOS) -->
          <article class="showcase__card b-12" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-media-box</h2>
                <p>Seção de imagens expansíveis e player estilo iOS com botões large e refração de lente</p>
              </div>
              <div class="showcase__demo-row">
                <ahig-badge tone="accent">Imagens</ahig-badge>
                <ahig-badge tone="success">Player iOS</ahig-badge>
              </div>
            </div>

            <div class="sc-media-grid">
              <ahig-media-box
                type="image"
                [src]="mediaPoster"
                alt="Composição óptica do AHIG Design System"
                badge="ProRAW · 16:9"
                caption="Imagem editorial com moldura especular"
                subtitle="Clique ou amplie no Lightbox"
                aspectRatio="16 / 9"
                expandable
                (expandPressed)="openLightbox(0)"
              />
              <ahig-media-box
                type="video"
                src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
                [poster]="videoPoster"
                alt="Vídeo de demonstração com player estilo iOS"
                badge="Liquid Lens"
                caption="Player de vídeo iOS com lentes large"
                subtitle="Play/Pause 76px · Skip ±10s · Scrubber · 1×–2×"
                aspectRatio="16 / 9"
              />
            </div>
          </article>

          <!-- 11. Counter -->
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-counter</h2>
                <p>Dígitos em rolagem vertical com <code>translate3d</code></p>
              </div>
              <ahig-badge tone="neutral">Data display</ahig-badge>
            </div>

            <div class="sc-counter">
              <ahig-counter [value]="counterValue()" suffix=" ms" />
            </div>

            <div class="showcase__demo-row">
              <ahig-button variant="glass" (pressed)="adjustCounter(-100)">−100</ahig-button>
              <ahig-button variant="tinted" (pressed)="adjustCounter(100)">+100</ahig-button>
              <ahig-button variant="glass" (pressed)="adjustCounter(1000)">+1000</ahig-button>
            </div>

            <div class="showcase__demo-row">
              <ahig-badge tone="neutral">Intl.NumberFormat</ahig-badge>
              <ahig-badge tone="accent">translate3d</ahig-badge>
              <ahig-badge tone="success">reduceMotion</ahig-badge>
            </div>
          </article>

          <!-- 12. Scroll & reveal -->
          <article class="showcase__card b-12" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>[ahigScrollHide] · [ahigReveal] · [ahigTextAnimate]</h2>
                <p>Scroll passivo fora da NgZone, IntersectionObserver e entrada sem ocultar o HTML SSR</p>
              </div>
              <ahig-badge tone="success">Micro-interações</ahig-badge>
            </div>

            <div class="sc-scroll" id="showcase-scroll-demo">
              <header
                class="sc-scroll__header"
                ahigGlass="surface-bar"
                ahigSpotlight
                [ahigScrollHide]="true"
                ahigScrollHideContainer="#showcase-scroll-demo"
              >
                <strong>Role para esconder esta barra</strong>
                <span>Volte para cima para revelar</span>
              </header>

              <div class="sc-scroll__body">
                <p class="showcase__subtitle" ahigTextAnimate="fade-up">
                  Este bloco usa <code>[ahigTextAnimate]</code> sem dividir nós do Angular.
                </p>
                @for (row of [1, 2, 3, 4, 5]; track row) {
                  <div class="sc-scroll__row" ahigReveal="fade-up">
                    <span class="sc-scroll__index">0{{ row }}</span>
                    <span>Conteúdo revelado por IntersectionObserver, com fallback visível no SSR.</span>
                  </div>
                }
              </div>
            </div>
          </article>
        }

        @if (showSection('surfaces')) {
          <!-- 5. Card -->
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-card</h2>
                <p>Contêiner estrutural Flex-First com slots <code>header</code>/<code>content</code>/<code>footer</code></p>
              </div>
              <ahig-badge tone="accent">Estrutural</ahig-badge>
            </div>

            <div class="showcase__surface-grid">
              <ahig-card variant="glass" padding="compact" interactive ariaLabel="Card de vidro interativo">
                <div ahigCardHeader><strong>Glass Card</strong></div>
                <p>Refração padrão com spotlight e micro-elasticidade.</p>
                <div ahigCardFooter>
                  <ahig-badge tone="accent">surface-card</ahig-badge>
                </div>
              </ahig-card>

              <ahig-card variant="tinted" padding="compact">
                <div ahigCardHeader><strong>Tinted Card</strong></div>
                <p>Realce sutil com tint de acento.</p>
                <div ahigCardFooter>
                  <ahig-badge tone="neutral">tinted</ahig-badge>
                </div>
              </ahig-card>

              <ahig-card variant="elevated" padding="compact">
                <div ahigCardHeader><strong>Elevated</strong></div>
                <p>Superfície sólida com elevação.</p>
              </ahig-card>

              <ahig-card variant="outlined" padding="compact">
                <div ahigCardHeader><strong>Outlined</strong></div>
                <p>Sem blur para áreas de alta densidade.</p>
              </ahig-card>
            </div>
          </article>

          <!-- 6. Empty State -->
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-empty-state</h2>
                <p>Estado vazio com ícone, descrição, ação projetada e entrada GPU</p>
              </div>
              <ahig-badge tone="neutral">Feedback</ahig-badge>
            </div>

            <div class="showcase__empty-grid">
              <ahig-empty-state
                icon="inbox"
                title="Nenhum item selecionado"
                description="Crie um novo bloco ou redefina os filtros para visualizar itens aqui."
              >
                <ahig-button size="compact" variant="tinted">
                  <ahig-icon name="plus" [size]="14" />
                  Novo item
                </ahig-button>
              </ahig-empty-state>

              <ahig-empty-state
                compact
                icon="search"
                title="Busca sem resultados"
                description="Ajuste os termos ou limpe os filtros para tentar novamente."
              >
                <ahig-button size="compact" variant="plain">
                  Limpar filtros
                </ahig-button>
              </ahig-empty-state>
            </div>
          </article>

          <!-- 7. Accordion -->
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-accordion</h2>
                <p>Painéis expansíveis com foco, teclado (Setas/Home/End) e transição GPU</p>
              </div>
              <ahig-badge tone="neutral">Disclosure</ahig-badge>
            </div>

            <ahig-accordion ariaLabel="Perguntas frequentes">
              <ahig-accordion-item title="Como o vidro refrata sem pesar na GPU?" [expanded]="true">
                Cada preset registra um único filtro SVG no root; animações usam apenas transform e opacity.
              </ahig-accordion-item>
              <ahig-accordion-item title="Funciona no Safari e Firefox?">
                Sim, com fallback automático via blur e saturação mantendo contraste AA/AAA.
              </ahig-accordion-item>
              <ahig-accordion-item title="Respeita redução de movimento?">
                Sim, transições e física de mola são reduzidas ou desativadas sob reduceMotion.
              </ahig-accordion-item>
            </ahig-accordion>
          </article>

          <!-- 8. KPI Tile -->
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>ahig-kpi-tile</h2>
                <p>Métricas Bento Grid em Liquid Glass com doughnut SVG e barra segmentada</p>
              </div>
              <ahig-badge tone="success">Data Display</ahig-badge>
            </div>

            <div style="display:flex;flex-direction:column;gap:var(--ahig-space-3)">
              <ahig-kpi-tile
                layout="feature"
                category="Conversão"
                label="Pedidos concluídos"
                [value]="128"
                hint="Distribuição atualizada em tempo real"
                tone="success"
                liveBadge="Ao vivo"
                showProgress
                [progress]="82"
                progressCaption="Meta"
                [breakdown]="[
                  { label: 'Entregues', value: 82, tone: 'success' },
                  { label: 'Em rota', value: 12, tone: 'accent' },
                  { label: 'Pendentes', value: 6, tone: 'warning' }
                ]"
              />

              <ahig-kpi-tile
                layout="wide"
                category="Performance"
                label="Tempo médio de frame"
                [value]="17"
                valueSuffix="ms"
                hint="Compositor GPU estável em 60Hz"
                tone="accent"
                icon="motion"
              />
            </div>
          </article>

          <!-- 9. Navegação, Tabs, Header & Drawer (Passo 3) -->
          <article
            class="showcase__card b-6"
            ahigGlass="surface-card"
            ahigSpotlight
            [ahigElastic]="0.06"
            ahigElasticScope="card"
            [style.backdrop-filter]="prefs.glassLevel() === 1 ? 'none' : null"
            [style.background-color]="
              prefs.glassLevel() === 1
                ? 'color-mix(in srgb, var(--ahig-glass-tint-color) 46%, transparent)'
                : null
            "
          >
            <div class="showcase__card-head">
              <div>
                <h2>ahig-navigation-bar, tabs, sidebar & drawer</h2>
                <p>Layout e navegação preparados para <code>AhigViewTransitionService</code> (<code>lens</code>)</p>
              </div>
              <ahig-badge tone="accent">Passo 3</ahig-badge>
            </div>

            <ahig-navigation-bar
              variant="floating"
              [sticky]="false"
              brandTitle="AHIG Portal"
              brandInitial="AH"
              [items]="navDemoItems"
              [(activeValue)]="navRoute"
            />

            <div class="sc-split">
              <ahig-sidebar
                brandName="Console"
                brandSubtitle="v1.0"
                [items]="navDemoItems"
                [(activeValue)]="navRoute"
                [(collapsed)]="sidebarCollapsed"
              />

              <div class="sc-mf" style="gap: var(--ahig-space-3)">
                <ahig-container maxWidth="full" padding="none">
                  <ahig-page-header
                    eyebrow="Navegação"
                    title="Abas & Drawer"
                    subtitle="Flip GPU + sheet via CDK Overlay"
                  >
                    <ahig-button size="compact" variant="tinted" (pressed)="drawerOpen.set(true)">
                      <ahig-icon name="panel-right" [size]="15" />
                      Abrir Drawer
                    </ahig-button>
                  </ahig-page-header>
                </ahig-container>

                <ahig-tabs [(activeTab)]="showcaseTab">
                  <ahig-tab value="overview" icon="sparkles">Visão Geral</ahig-tab>
                  <ahig-tab value="nav" icon="menu" badge="3">Navegação</ahig-tab>
                  <ahig-tab value="security" icon="shield">Auditoria</ahig-tab>
                </ahig-tabs>
                <div class="showcase__demo-row">
                  <ahig-badge tone="neutral">Aba ativa: {{ showcaseTab() }}</ahig-badge>
                  <ahig-button size="compact" variant="glass" (pressed)="navDockMinimized.set(!navDockMinimized())">
                    {{ navDockMinimized() ? 'Expandir Dock' : 'Minimizar Dock' }}
                  </ahig-button>
                </div>

                <ahig-nav-bar
                  orientation="horizontal"
                  size="sm"
                  fullWidth
                  searchable
                  ariaLabel="Dock horizontal"
                  [(activeValue)]="navRoute"
                  [(minimized)]="navDockMinimized"
                >
                  @for (item of navDemoItems; track item.value) {
                    <ahig-nav-item [value]="item.value" [icon]="item.icon" [label]="item.label" [badge]="item.badge ?? null" />
                  }
                </ahig-nav-bar>
              </div>
            </div>

            <ahig-drawer title="Navegação rápida" position="right" size="sm" [(open)]="drawerOpen">
              <p>Painel lateral em <code>surface-sheet</code> com trap de foco e tecla Esc.</p>
              <nav style="display:flex;flex-direction:column;align-items:flex-start;gap:6px" aria-label="Atalhos do drawer">
                @for (item of navDemoItems; track item.value) {
                  <ahig-button
                    [variant]="navRoute() === item.value ? 'tinted' : 'plain'"
                    (pressed)="navRoute.set(item.value); drawerOpen.set(false)"
                  >
                    <ahig-icon [name]="item.icon" [size]="16" />
                    {{ item.label }}
                    @if (item.badge) {
                      <ahig-badge [tone]="navRoute() === item.value ? 'accent' : 'neutral'" size="sm">{{ item.badge }}</ahig-badge>
                    }
                  </ahig-button>
                }
              </nav>
            </ahig-drawer>
          </article>
        }

        @if (showSection('material')) {
          <!-- 7. Ponte Material 3 Fallback -->
          <article class="showcase__card b-12" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06" ahigElasticScope="card">
            <div class="showcase__card-head">
              <div>
                <h2>Ponte Fallback Material 3 (<code>_material-bridge.scss</code>)</h2>
                <p>Componentes M3 consomem <code>--mat-sys-*</code> alimentados por <code>--ahig-*</code></p>
              </div>
              <ahig-badge tone="warning">Fallback Temporário</ahig-badge>
            </div>

            <div class="sc-split" style="align-items: center">
              <div class="showcase__demo-row">
                <button mat-flat-button type="button">Mat Flat Button</button>
                <button mat-stroked-button type="button">Mat Stroked</button>
                <mat-slide-toggle [(ngModel)]="m3Toggle">Mat Slide Toggle</mat-slide-toggle>
              </div>
              <mat-progress-bar mode="determinate" [value]="sliderValue()" />
            </div>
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

    .showcase__backdrop.is-mesh {
      background:
        radial-gradient(circle at 18% 20%, var(--ahig-accent), transparent 42%),
        radial-gradient(circle at 82% 30%, var(--ahig-warning), transparent 42%),
        radial-gradient(circle at 46% 78%, var(--ahig-success), transparent 46%),
        var(--ahig-background-secondary);
    }

    .showcase__backdrop.is-stripes {
      background:
        linear-gradient(90deg, var(--ahig-destructive) 2px, transparent 2px) 0 0 / 24px 24px,
        linear-gradient(0deg, var(--ahig-accent) 2px, transparent 2px) 0 0 / 24px 24px,
        var(--ahig-background-secondary);
    }

    .showcase__backdrop.is-typography {
      background: var(--ahig-background-secondary);
    }

    .showcase__backdrop.is-mesh::before,
    .showcase__backdrop.is-stripes::before,
    .showcase__backdrop.is-typography::before {
      display: none;
    }

    .showcase__backdrop-copy {
      display: flex;
      flex-direction: column;
      gap: 28px;
      padding: 24px;
      font: 700 var(--ahig-font-size-title3)/1.3 var(--ahig-font-sans);
      color: var(--ahig-accent);
      opacity: 0.42;
      white-space: nowrap;
    }

    :host-context([data-reduce-transparency='true']) .showcase__backdrop {
      display: none;
    }

    @media (prefers-reduced-transparency: reduce) {
      .showcase__backdrop {
        display: none;
      }
    }

    .showcase__header, .showcase__filters {
      position: relative; z-index: 2; display: flex; flex-wrap: wrap; align-items: center;
      justify-content: space-between; gap: var(--ahig-gap-group);
    }

    .showcase__header { padding: var(--ahig-space-3) var(--ahig-space-4); border-radius: var(--ahig-radius-xl); }
    .showcase__title-wrap, .showcase__toolbar, .showcase__demo-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ahig-space-2); min-width: 0; }
    .showcase__title-wrap { gap: var(--ahig-space-3); }

    .showcase__emblem {
      display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px;
      border-radius: var(--ahig-radius-sm); background-color: var(--ahig-accent-soft); color: var(--ahig-accent);
    }

    .showcase__title-copy { display: flex; flex-direction: column; min-width: 0; }
    .showcase__title { font-size: var(--ahig-font-size-title3); line-height: var(--ahig-line-height-title3); }
    .showcase__subtitle, .showcase__card-head p { font-size: var(--ahig-font-size-caption1); color: var(--ahig-label-secondary); }

    .showcase__grid { position: relative; z-index: 2; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--ahig-gap-section); align-items: stretch; }
    @media (min-width: 720px) { .showcase__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .b-8, .b-12 { grid-column: 1 / -1; } }
    @media (min-width: 1120px) {
      .showcase__grid { grid-template-columns: repeat(12, minmax(0, 1fr)); grid-auto-flow: dense; }
      .b-4 { grid-column: span 4; }
      .b-6 { grid-column: span 6; }
      .b-8 { grid-column: span 8; }
      .b-12 { grid-column: 1 / -1; }
    }

    .showcase__sim-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ahig-space-3);
    }

    .showcase--cards-hidden .showcase__card[ahigGlass] {
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
      background-color: transparent;
      border-color: transparent;
      box-shadow: none;
    }

    .showcase--cards-hidden .showcase__card::before,
    .showcase--cards-hidden .showcase__card.ahig-spotlight::after {
      display: none;
    }

    .showcase__card { display: flex; flex-direction: column; min-width: 0; gap: var(--ahig-space-3); padding: var(--ahig-space-4); border-radius: var(--ahig-radius-xl); contain: layout style; }
    .showcase__card-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--ahig-space-2); }
    .showcase__card-head h2 { font-size: var(--ahig-font-size-headline); font-weight: var(--ahig-font-weight-semibold); }
    .showcase__card-head code { font-family: var(--ahig-font-mono); }

    .sc-split, .showcase__surface-grid, .showcase__empty-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: var(--ahig-space-3); width: 100%; align-items: start; }
    .showcase__surface-grid, .showcase__empty-grid { align-items: stretch; }
    .showcase__progress-row { display: flex; align-items: center; gap: var(--ahig-space-3); }
    .showcase__chip-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
    .showcase__chip-demo { display: flex; flex-direction: column; gap: var(--ahig-space-2); }

    .sc-mf { display: flex; flex-direction: column; gap: 6px; }
    .sc-ml { font-size: var(--ahig-font-size-footnote); font-weight: var(--ahig-font-weight-semibold); }
    .sc-mi { min-height: var(--ahig-control-height-regular); padding: 0 var(--ahig-space-3); border-radius: var(--ahig-radius-input); font: inherit; font-size: var(--ahig-font-size-callout); color: inherit; outline: none; }
  `,
})
export class ShowcasePage {
  private readonly dialog = inject(AhigDialogService);
  private readonly confirmDialog = inject(AhigConfirmDialogService);
  private readonly toast = inject(AhigToastService);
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
    { value: 'overlays', label: 'Overlays' },
    { value: 'advanced', label: 'Avançados' },
    { value: 'media', label: 'Mídia' },
    { value: 'surfaces', label: 'Superfícies' },
    { value: 'material', label: 'Fallback M3' },
  ];

  readonly backdropOptions: readonly AhigSegmentOption[] = [
    { value: 'default', label: 'Suave' },
    { value: 'mesh', label: 'Mesh' },
    { value: 'stripes', label: 'Grades' },
    { value: 'typography', label: 'Texto' },
  ];

  readonly backdropCopyLines: readonly string[] = [
    'Liquid Glass · Core Animation · Fresnel Rim · Snell Refraction · AHIG · Liquid Glass ·',
    'Backdrop Filter · Displacement Map R/G · Spring Physics · 120Hz GPU · Backdrop Filter ·',
    'Safari Fallback · Reduce Transparency · Reduce Motion · Flexbox · Safari Fallback ·',
    'Curvature Profile · Bevel Thickness · Chromatic RGB · Spotlight · Curvature Profile ·',
    'Liquid Glass · Core Animation · Fresnel Rim · Snell Refraction · AHIG · Liquid Glass ·',
    'Backdrop Filter · Displacement Map R/G · Spring Physics · 120Hz GPU · Backdrop Filter ·',
    'Safari Fallback · Reduce Transparency · Reduce Motion · Flexbox · Safari Fallback ·',
    'Curvature Profile · Bevel Thickness · Chromatic RGB · Spotlight · Curvature Profile ·',
  ];

  readonly category = signal<ShowcaseCategory>('all');
  readonly hideBackdropCards = signal(false);
  readonly backdropMode = signal<ShowcaseBackdropMode>('mesh');
  readonly hideCardsActive = computed(
    () => this.prefs.glassLevel() === 2 && this.hideBackdropCards(),
  );
  readonly effectiveBackdrop = computed<ShowcaseBackdropMode>(() =>
    this.hideCardsActive() ? this.backdropMode() : 'default',
  );
  readonly sliderValue = signal(64);
  readonly searchQuery = signal('');
  readonly textareaNotes = signal('');
  readonly termsAccepted = signal(true);
  readonly mixedIndeterminate = signal(true);
  readonly mixedAll = signal(false);
  readonly deliveryTier = signal('stable');
  readonly selectedPreset = signal('surface-card');
  readonly selectedStack = signal('ng');
  readonly scheduledDate = signal<string | null>('2026-12-03T10:30');
  readonly calendarDay = signal<string | null>('2026-12-03');
  readonly maskedPhone = signal('');
  readonly showcaseTab = signal('overview');
  readonly navRoute = signal('home');
  readonly navDockMinimized = signal(false);
  readonly sidebarCollapsed = signal(false);
  readonly drawerOpen = signal(false);
  readonly navDemoItems: readonly AhigNavItem[] = [
    { label: 'Visão Geral', value: 'home', icon: 'apple' },
    { label: 'Agenda', value: 'schedule', icon: 'calendar', badge: 2 },
    { label: 'Ajustes', value: 'settings', icon: 'sliders' },
  ];
  readonly stackOptions = signal<readonly AhigAutocompleteOption<string>[]>([
    { label: 'Angular 22 Signals', value: 'ng', subtitle: 'Zoneless + SSR', icon: 'apple', badge: 'Core' },
    { label: 'GSAP Motion', value: 'gsap', subtitle: 'Spring + Flip GPU', icon: 'motion' },
    { label: 'CDK Overlay', value: 'cdk', subtitle: 'Acessibilidade & Popovers', icon: 'layers' },
  ]);
  readonly focusToggle = signal(true);
  readonly m3Toggle = signal(true);
  readonly buttonLoading = signal(false);
  readonly lastDialogResult = signal<number | null>(null);
  readonly chipSingle = signal<AhigChipValue>('angular');
  readonly chipMultiple = signal<AhigChipValue>(['ssr']);
  readonly chipRemoved = signal<string | null>(null);
  readonly lightboxOpen = signal(false);
  readonly lightboxIndex = signal(0);
  readonly counterValue = signal(1284);
  readonly lightboxItems: readonly AhigLightboxItem[] = [
    {
      src: showcaseArtwork('', '#1d4ed8', '#7c3aed', '#38bdf8'),
      alt: 'Composição abstrata em vidro azul e prisma',
      title: 'Camadas de vidro',
      description: 'Bordas especulares, refração e profundidade em uma composição AHIG.',
    },
    {
      src: showcaseArtwork('', '#0f766e', '#059669', '#5eead4'),
      alt: 'Composição abstrata em verde esmeralda',
      title: 'Física em movimento',
      description: 'Spring, Flip e aceleração por GPU em harmonia com os tokens de movimento.',
    },
    {
      src: showcaseArtwork('', '#9333ea', '#db2777', '#fda4af'),
      alt: 'Composição abstrata em magenta e violeta',
      title: 'Sistema de tokens',
      description: 'Cores, espaçamento e tipografia derivados de uma única fonte de verdade.',
    },
  ];
  readonly carouselSlides: readonly string[] = [
    showcaseArtwork('', '#0284c7', '#4f46e5', '#7dd3fc'),
    showcaseArtwork('', '#047857', '#0891b2', '#6ee7b7'),
    showcaseArtwork('', '#c2410c', '#be185d', '#fdba74'),
  ];
  readonly mediaPoster = showcaseArtwork('Optical Frame', '#1d4ed8', '#0891b2', '#67e8f9');
  readonly videoPoster = showcaseArtwork('', '#be185d', '#4338ca', '#fbbf24');
  readonly rowSelectedA = signal(true);
  readonly rowSelectedB = signal(false);
  readonly actionSheetOpen = signal(false);
  readonly searchDemo = signal('');
  readonly stepActive = signal(1);
  readonly stepperSteps: readonly AhigStep[] = [
    { label: 'Conta', description: 'Dados básicos' },
    { label: 'Preferências', description: 'Tema e motion' },
    { label: 'Revisão', description: 'Confirmar' },
  ];
  readonly colorValue = signal('#2563eb');
  readonly colorOptions: readonly AhigColorWellColor[] = [
    { value: '#2563eb', label: 'Azul' },
    { value: '#0f766e', label: 'Verde' },
    { value: '#9333ea', label: 'Roxo' },
    { value: '#ec4899', label: 'Rosa' },
    { value: '#f59e0b', label: 'Âmbar' },
    { value: '#64748b', label: 'Cinza' },
  ];

  private staggerAnim?: AhigAnimation;

  showSection(target: Exclude<ShowcaseCategory, 'all'>): boolean {
    const active = this.category();
    return active === 'all' || active === target;
  }

  constructor() {
    this.destroyRef.onDestroy(() => this.staggerAnim?.revert());
  }

  setBackdropMode(next: string): void {
    this.backdropMode.set(next as ShowcaseBackdropMode);
  }

  setCategory(next: string): void {
    this.category.set(next as ShowcaseCategory);

    if (!this.isBrowser) return;

    queueMicrotask(() => {
      const cards = this.cardsGridRef()?.nativeElement.querySelectorAll('.showcase__card');
      if (cards && cards.length > 0 && this.prefs.motionAllowed('card')) {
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

  onStackCreated(label: string): void {
    this.stackOptions.update((items) => [...items, { label, value: label, subtitle: 'Criado agora', badge: 'Novo' }]);
  }

  openContextMenu(event: MouseEvent, menu: AhigContextMenuComponent): void {
    event.preventDefault();
    menu.open(event.clientX, event.clientY);
  }

  openLightbox(index: number): void {
    this.lightboxIndex.set(index);
    this.lightboxOpen.set(true);
  }

  adjustCounter(delta: number): void {
    this.counterValue.update((value) => Math.max(0, value + delta));
  }

  notify(message: string, tone: 'success' | 'info' | 'warning' | 'error' = 'success'): void {
    this.toast.show(message, { tone });
  }

  async confirmDelete(): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Excluir item',
      message: 'Esta ação não pode ser desfeita. O item será removido do catálogo.',
      confirmLabel: 'Excluir',
      cancelLabel: 'Cancelar',
      tone: 'destructive',
    });

    this.notify(confirmed ? 'Item excluído' : 'Ação cancelada', confirmed ? 'success' : 'info');
  }

  onChipRemoved(value: string): void {
    this.chipRemoved.set(value);
    this.notify(`Chip "${value}" removido`, 'info');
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
