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
  AhigAccordionComponent,
  AhigAccordionItemComponent,
  AhigAutocompleteComponent,
  AhigBadgeComponent,
  AhigButtonComponent,
  AhigCalendarComponent,
  AhigCardComponent,
  AhigCheckboxComponent,
  AhigContainerComponent,
  AhigDatePickerComponent,
  AhigDialogService,
  AhigDrawerComponent,
  AhigEmptyStateComponent,
  AhigIconComponent,
  AhigKpiTileComponent,
  AhigMaskDirective,
  AhigNavBarComponent,
  AhigNavItemComponent,
  AhigNavigationBarComponent,
  AhigOptionComponent,
  AhigPageHeaderComponent,
  AhigProgressComponent,
  AhigRadioComponent,
  AhigRadioGroupComponent,
  AhigSegmentedControlComponent,
  AhigSelectComponent,
  AhigSidebarComponent,
  AhigSliderComponent,
  AhigTabComponent,
  AhigTabsComponent,
  AhigTextareaComponent,
  AhigTextFieldComponent,
  AhigToggleComponent,
  type AhigAutocompleteOption,
  type AhigNavItem,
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

type ShowcaseCategory = 'all' | 'controls' | 'dialogs' | 'surfaces' | 'material';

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
    AhigAccordionComponent,
    AhigAccordionItemComponent,
    AhigAutocompleteComponent,
    AhigButtonComponent,
    AhigCalendarComponent,
    AhigCardComponent,
    AhigCheckboxComponent,
    AhigContainerComponent,
    AhigDatePickerComponent,
    AhigDrawerComponent,
    AhigEmptyStateComponent,
    AhigIconComponent,
    AhigKpiTileComponent,
    AhigMaskDirective,
    AhigNavBarComponent,
    AhigNavItemComponent,
    AhigNavigationBarComponent,
    AhigOptionComponent,
    AhigPageHeaderComponent,
    AhigBadgeComponent,
    AhigRadioComponent,
    AhigRadioGroupComponent,
    AhigSelectComponent,
    AhigSidebarComponent,
    AhigTabComponent,
    AhigTabsComponent,
    AhigTextareaComponent,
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

      <!-- Grade Bento dos componentes -->
      <main #cardsGrid class="showcase__grid">
        @if (showSection('controls')) {
          <!-- 1. Botões -->
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08">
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
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08">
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
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08">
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
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08">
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
          <article class="showcase__card b-8" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08">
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
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.08">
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
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06">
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

        @if (showSection('surfaces')) {
          <!-- 5. Card -->
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06">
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
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06">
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
          <article class="showcase__card b-4" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06">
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
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06">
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
          <article class="showcase__card b-6" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06">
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
          <article class="showcase__card b-12" ahigGlass="surface-card" ahigSpotlight [ahigElastic]="0.06">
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

    .showcase__card { display: flex; flex-direction: column; min-width: 0; gap: var(--ahig-space-3); padding: var(--ahig-space-4); border-radius: var(--ahig-radius-xl); contain: layout style; }
    .showcase__card-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--ahig-space-2); }
    .showcase__card-head h2 { font-size: var(--ahig-font-size-headline); font-weight: var(--ahig-font-weight-semibold); }
    .showcase__card-head code { font-family: var(--ahig-font-mono); }

    .sc-split, .showcase__surface-grid, .showcase__empty-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: var(--ahig-space-3); width: 100%; align-items: start; }
    .showcase__surface-grid, .showcase__empty-grid { align-items: stretch; }
    .showcase__progress-row { display: flex; align-items: center; gap: var(--ahig-space-3); }

    .sc-mf { display: flex; flex-direction: column; gap: 6px; }
    .sc-ml { font-size: var(--ahig-font-size-footnote); font-weight: var(--ahig-font-weight-semibold); }
    .sc-mi { min-height: var(--ahig-control-height-regular); padding: 0 var(--ahig-space-3); border-radius: var(--ahig-radius-input); font: inherit; font-size: var(--ahig-font-size-callout); color: inherit; outline: none; }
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
    { value: 'surfaces', label: 'Superfícies' },
    { value: 'material', label: 'Fallback M3' },
  ];

  readonly category = signal<ShowcaseCategory>('all');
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

  onStackCreated(label: string): void {
    this.stackOptions.update((items) => [...items, { label, value: label, subtitle: 'Criado agora', badge: 'Novo' }]);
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
