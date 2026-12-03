import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  AhigBadgeComponent,
  AhigButtonComponent,
  AhigDialogService,
  AhigIconComponent,
  AhigProgressComponent,
  AhigSegmentedControlComponent,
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
import { LoginRecoveryDialogComponent } from './login-recovery-dialog';
import { AhigDemoBadgeComponent } from '../shared/demo-badge.component';

@Component({
  selector: 'ahig-login-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AhigDemoBadgeComponent,
    ElasticGlassDirective,
    LiquidGlassDirective,
    SpotlightBorderDirective,
    AhigButtonComponent,
    AhigIconComponent,
    AhigBadgeComponent,
    AhigTextFieldComponent,
    AhigToggleComponent,
    AhigSegmentedControlComponent,
    AhigProgressComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ahig-page login">
      <!-- Fundo dinâmico GPU (luzes e ondas atrás do vidro para ativar refração) -->
      <div class="ahig-ambient" aria-hidden="true">
        <span class="ahig-ambient__grid"></span>
        <span class="ahig-ambient__orb ahig-ambient__orb--a"></span>
        <span class="ahig-ambient__orb ahig-ambient__orb--b"></span>
        <span class="ahig-ambient__orb ahig-ambient__orb--c"></span>
        <span class="ahig-ambient__ribbon"></span>
      </div>

      <!-- Barra superior flutuante -->
      <header class="login__topbar" ahigGlass="surface-capsule" ahigSpotlight>
        <div class="login__brand">
          <span class="login__apple-dot" aria-hidden="true">
            <ahig-icon name="apple" [size]="18" />
          </span>
          <span class="login__brand-name">AHIG Liquid Glass</span>
          <ahig-badge tone="neutral">Angular SSR</ahig-badge>
          <ahig-demo-badge label="Página de demonstração dos componentes AHIG" />
        </div>

        <div class="login__controls">
          <ahig-button
            size="compact"
            variant="glass"
            [ariaLabel]="prefs.reduceTransparency() ? 'Restaurar transparência' : 'Reduzir transparência'"
            (pressed)="prefs.setReduceTransparency(!prefs.reduceTransparency())"
          >
            <ahig-icon name="layers" [size]="14" />
            {{ prefs.reduceTransparency() ? 'Sólido' : 'Vidro' }}
          </ahig-button>

          <ahig-button
            size="compact"
            variant="glass"
            [ariaLabel]="prefs.reduceMotion() ? 'Ativar animações' : 'Reduzir animações'"
            (pressed)="prefs.setReduceMotion(!prefs.reduceMotion())"
          >
            <ahig-icon name="motion" [size]="14" />
            {{ prefs.reduceMotion() ? 'Sem mola' : 'Mola GPU' }}
          </ahig-button>

          <ahig-button
            size="compact"
            variant="glass"
            [ariaLabel]="prefs.spotlightEnabled() ? 'Desativar spotlight na borda' : 'Ativar spotlight na borda'"
            (pressed)="prefs.toggleSpotlight()"
          >
            <ahig-icon name="sparkles" [size]="14" />
            {{ prefs.spotlightEnabled() ? 'Spotlight' : 'Sem brilho' }}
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
        </div>
      </header>

      <!-- Card principal de Login -->
      <main class="login__stage">
        <section
          #loginCard
          class="login__card"
          ahigGlass="surface-modal"
          ahigSpotlight
          [ahigSpotlightRadius]="280"
          [ahigElastic]="0.08"
          [ahigElasticMaxOffset]="6"
          aria-labelledby="ahig-login-title"
        >
          <div class="login__card-head">
            <div class="login__emblem" ahigGlass="button-icon">
              <ahig-icon name="sparkles" [size]="24" />
            </div>
            <div class="login__heading">
              <h1 id="ahig-login-title" class="login__title">Bem-vindo ao AHIG</h1>
              <p class="login__subtitle">
                Entre para explorar os componentes Liquid Glass com refração e física GPU.
              </p>
            </div>
          </div>

          <ahig-segmented-control
            fullWidth
            ariaLabel="Método de autenticação"
            [options]="authModeOptions"
            [value]="authMode()"
            (valueChange)="switchAuthMode($event)"
          />

          @if (authMode() === 'credentials') {
            <form
              #formGroupEl
              [formGroup]="form"
              class="login__form"
              (ngSubmit)="submit()"
            >
              <ahig-text-field
                class="login__stagger-item"
                label="Conta ou E-mail"
                type="email"
                leadingIcon="mail"
                placeholder="design@apple-hig.dev"
                autocomplete="email"
                formControlName="email"
                required
                [error]="emailError()"
              />

              <ahig-text-field
                class="login__stagger-item"
                label="Senha"
                type="password"
                leadingIcon="lock"
                placeholder="••••••••"
                autocomplete="current-password"
                formControlName="password"
                required
                [error]="passwordError()"
              />

              <div class="login__options login__stagger-item">
                <ahig-toggle
                  label="Manter conectado"
                  formControlName="remember"
                />

                <ahig-button
                  #forgotBtn
                  variant="plain"
                  size="compact"
                  (pressed)="openRecovery(forgotBtn.nativeElement)"
                >
                  Esqueci a senha
                </ahig-button>
              </div>

              @if (authenticating()) {
                <ahig-progress indeterminate />
              }

              <div class="login__actions login__stagger-item">
                <ahig-button
                  type="submit"
                  variant="prominent"
                  fullWidth
                  [loading]="authenticating()"
                >
                  {{ authenticating() ? 'Autenticando...' : 'Entrar no Showcase' }}
                  @if (!authenticating()) {
                    <ahig-icon name="arrow-right" [size]="16" />
                  }
                </ahig-button>
              </div>
            </form>
          } @else {
            <div #passkeyEl class="login__passkey">
              <div class="login__passkey-box" ahigGlass="surface-card">
                <ahig-icon name="shield" [size]="28" />
                <p>
                  Autenticação instantânea sem senha usando chave criptográfica do dispositivo.
                </p>
              </div>

              <ahig-button
                variant="prominent"
                fullWidth
                [loading]="authenticating()"
                (pressed)="enterShowcaseDirectly()"
              >
                <ahig-icon name="sparkles" [size]="16" />
                Continuar com Chave-Senha
              </ahig-button>
            </div>
          }

          <footer class="login__footer">
            <span class="login__footer-hint">Acesso rápido de desenvolvimento</span>
            <div class="login__footer-links">
              <ahig-button variant="glass" size="compact" routerLink="/showcase">
                Ver Showcase
              </ahig-button>
              <ahig-button variant="tinted" size="compact" routerLink="/studio/glass-editor">
                <ahig-icon name="sliders" [size]="14" />
                Editor Base64
              </ahig-button>
            </div>
          </footer>
        </section>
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

    .login {
      position: relative;
      overflow: hidden;
      background-color: var(--ahig-background-primary);
      justify-content: space-between;
    }

    .login__topbar {
      position: relative;
      z-index: 2;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-gap-group);
      padding: var(--ahig-space-2) var(--ahig-space-3);
      border-radius: var(--ahig-radius-pill);
      width: min(100%, 960px);
      margin-inline: auto;
    }

    .login__brand {
      display: flex;
      align-items: center;
      gap: var(--ahig-space-2);
    }

    .login__apple-dot {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      border-radius: var(--ahig-radius-circle);
      background-color: var(--ahig-accent-soft);
      color: var(--ahig-accent);
    }

    .login__brand-name {
      font-size: var(--ahig-font-size-subhead);
      font-weight: var(--ahig-font-weight-semibold);
    }

    .login__controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ahig-space-2);
    }

    .login__stage {
      position: relative;
      z-index: 2;
      display: flex;
      flex: 1 1 auto;
      align-items: center;
      justify-content: center;
      padding-block: var(--ahig-space-4);
    }

    .login__card {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-5);
      width: min(100%, 448px);
      padding: clamp(var(--ahig-space-5), 4vw, var(--ahig-space-8));
      border-radius: var(--ahig-radius-2xl);
      contain: layout style;
    }

    .login__card-head {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--ahig-space-3);
    }

    .login__emblem {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      border-radius: var(--ahig-radius-circle);
      color: var(--ahig-accent);
      background-color: var(--ahig-accent-soft);
    }

    .login__heading {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .login__title {
      font-size: var(--ahig-font-size-title2);
      line-height: var(--ahig-line-height-title2);
      font-weight: var(--ahig-font-weight-bold);
    }

    .login__subtitle {
      font-size: var(--ahig-font-size-footnote);
      line-height: var(--ahig-line-height-footnote);
      color: var(--ahig-label-secondary);
      max-width: 36ch;
    }

    .login__form,
    .login__passkey {
      display: flex;
      flex-direction: column;
      gap: var(--ahig-space-4);
    }

    .login__options {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--ahig-space-2);
    }

    .login__actions {
      display: flex;
      flex-direction: column;
      padding-top: var(--ahig-space-1);
    }

    .login__passkey-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--ahig-space-2);
      padding: var(--ahig-space-5);
      border-radius: var(--ahig-radius-lg);
      color: var(--ahig-accent);
    }

    .login__passkey-box p {
      font-size: var(--ahig-font-size-footnote);
      color: var(--ahig-label-secondary);
    }

    .login__footer {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--ahig-space-2);
      padding-top: var(--ahig-space-3);
      border-top: 1px solid var(--ahig-separator);
    }

    .login__footer-hint {
      font-size: var(--ahig-font-size-caption1);
      color: var(--ahig-label-secondary);
    }

    .login__footer-links {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: var(--ahig-space-2);
    }
  `,
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly dialog = inject(AhigDialogService);
  private readonly gsapPresets = inject(GsapPresetsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  readonly prefs = inject(GlassPreferencesService);

  private readonly loginCardRef = viewChild<ElementRef<HTMLElement>>('loginCard');
  private readonly formGroupRef = viewChild<ElementRef<HTMLElement>>('formGroupEl');
  private readonly passkeyRef = viewChild<ElementRef<HTMLElement>>('passkeyEl');

  readonly authModeOptions: readonly AhigSegmentOption[] = [
    { value: 'credentials', label: 'E-mail e Senha' },
    { value: 'passkey', label: 'Chave-Senha' },
  ];

  readonly authMode = signal<'credentials' | 'passkey'>('credentials');
  readonly authenticating = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: ['designer@ahig.dev', [Validators.required, Validators.email]],
    password: ['liquidglass', [Validators.required, Validators.minLength(4)]],
    remember: [true],
  });

  readonly emailError = computed(() => {
    const ctrl = this.form.controls.email;
    if (!ctrl.touched || ctrl.valid) return '';
    return ctrl.hasError('required') ? 'Informe o e-mail.' : 'Formato de e-mail inválido.';
  });

  readonly passwordError = computed(() => {
    const ctrl = this.form.controls.password;
    if (!ctrl.touched || ctrl.valid) return '';
    return ctrl.hasError('required') ? 'Informe a senha.' : 'Mínimo de 4 caracteres.';
  });

  private activeAnim?: AhigAnimation;

  constructor() {
    afterNextRender(() => {
      // Stagger sutil sem nunca esconder o HTML SSR inicial
      const card = this.loginCardRef()?.nativeElement;
      if (card) {
        this.activeAnim = this.gsapPresets.spring(
          card,
          { scale: 1, y: 0 },
          { spring: 'micro', duration: 0.2 },
        );
      }
    });

    this.destroyRef.onDestroy(() => this.activeAnim?.revert());
  }

  switchAuthMode(mode: string): void {
    const next = mode as 'credentials' | 'passkey';
    if (this.authMode() === next) return;
    this.authMode.set(next);

    if (!this.isBrowser) return;

    queueMicrotask(() => {
      if (next === 'credentials') {
        const items = this.formGroupRef()?.nativeElement.querySelectorAll('.login__stagger-item');
        if (items && items.length > 0) {
          this.activeAnim?.kill();
          this.activeAnim = this.gsapPresets.stagger(
            items,
            {},
            { direction: 'from', y: 10, each: 0.03, duration: 0.34 },
          );
        }
      } else {
        const box = this.passkeyRef()?.nativeElement;
        if (box) {
          this.activeAnim?.kill();
          this.activeAnim = this.gsapPresets.from(
            box,
            { y: 10, opacity: 0 },
            { spring: 'micro', duration: 0.28 },
          );
        }
      }
    });
  }

  openRecovery(triggerEl: HTMLElement): void {
    const ref = this.dialog.open(LoginRecoveryDialogComponent, {
      trigger: triggerEl,
      disableClose: false,
      data: { email: this.form.controls.email.value },
    });

    ref.afterClosed$.subscribe((recoveredEmail) => {
      if (typeof recoveredEmail === 'string' && recoveredEmail) {
        this.form.controls.email.setValue(recoveredEmail);
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enterShowcaseDirectly();
  }

  enterShowcaseDirectly(): void {
    this.authenticating.set(true);
    setTimeout(() => {
      this.authenticating.set(false);
      void this.router.navigate(['/showcase']);
    }, 360);
  }
}
