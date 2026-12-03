import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ElasticGlassDirective } from '../../../core/glass/elastic-glass.directive';
import { GlassPreferencesService } from '../../../core/glass/glass-preferences.service';
import { LiquidGlassDirective } from '../../../core/glass/liquid-glass.directive';
import { SpotlightBorderDirective } from '../../../core/glass/spotlight-border.directive';
import { AhigIconComponent } from '../icon/ahig-icon.component';

export type AhigMediaType = 'image' | 'video';

let nextMediaBoxId = 0;
const PLAYBACK_RATES = [1, 1.25, 1.5, 2] as const;

/**
 * AHIG Media Box — player de vídeo estilo iOS Liquid Glass (botões large
 * com refração óptica evidente, skip ±10s, scrubber flutuante, velocidade e
 * tela cheia) e moldura de imagem com destaque especular e ação de expandir.
 */
@Component({
  selector: 'ahig-media-box',
  imports: [LiquidGlassDirective, SpotlightBorderDirective, ElasticGlassDirective, AhigIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `

    <figure
      class="mb-root"
      [class.mb-root--video]="type() === 'video'"
      [class.mb-root--image]="type() === 'image'"
      ahigGlass="surface-card"
      ahigSpotlight
    >
      <div
        #stage
        class="mb-stage"
        [class.mb-hud-off]="type() === 'video' && playing() && !hudActive()"
        [class.mb-fs]="isFullscreen()"
        [style.aspect-ratio]="isFullscreen() ? null : aspectRatio()"
        (pointerenter)="revealHud()"
        (pointermove)="revealHud()"
        (focusin)="revealHud()"
        (mouseleave)="scheduleHudHide()"
        (keydown)="onStageKeydown($event)"
      >
        @if (type() === 'video') {
          <video
            #video
            class="mb-media mb-video"
            width="1280"
            height="720"
            [src]="src()"
            [poster]="poster()"
            [muted]="muted()"
            [loop]="loop()"
            [attr.loading]="lazy() ? 'lazy' : null"
            playsinline
            preload="metadata"
            [attr.aria-label]="alt()"
            (loadedmetadata)="syncVideoState()"
            (durationchange)="syncVideoState()"
            (timeupdate)="onTimeUpdate()"
            (progress)="onProgress()"
            (ratechange)="syncVideoState()"
            (play)="onVideoPlay()"
            (pause)="onVideoPause()"
            (ended)="onEnded()"
            (click)="onStageTap()"
          ></video>

          <div class="mb-scrim" aria-hidden="true"></div>

          <div class="mb-top">
            <div class="mb-group">
              @if (badge()) {
                <span
                  class="mb-pill mb-badge"
                  ahigGlass="media-control-capsule"
                  >
                  {{ badge() }}
                </span>
              }

              <button
                type="button"
                class="mb-pill mb-rate"
                ahigGlass="media-control-capsule"
                ahigSpotlight
                [ahigSpotlightRadius]="120"
                [ahigElastic]="0.16"
                [attr.aria-label]="'Velocidade de reprodução ' + playbackRate() + 'x'"
                (click)="cyclePlaybackRate()"
              >
                {{ playbackRate() }}×
              </button>
            </div>

            <div class="mb-group">
              <button
                type="button"
                class="mb-btn mb-btn--md"
                ahigGlass="media-control-circle"
                ahigSpotlight
                [ahigSpotlightRadius]="120"
                [ahigElastic]="0.22"
                [attr.aria-label]="muted() ? 'Ativar som' : 'Silenciar vídeo'"
                [attr.aria-pressed]="muted()"
                (click)="toggleMute()"
              >
                <span class="mb-glyph">
                  <ahig-icon [name]="muted() ? 'volume-x' : 'volume'" [size]="20" />
                </span>
              </button>

              <button
                type="button"
                class="mb-btn mb-btn--md"
                ahigGlass="media-control-circle"
                ahigSpotlight
                [ahigSpotlightRadius]="120"
                [ahigElastic]="0.22"
                [attr.aria-label]="isFullscreen() ? 'Sair da tela cheia' : 'Tela cheia'"
                [attr.aria-pressed]="isFullscreen()"
                (click)="toggleFullscreen()"
              >
                <span class="mb-glyph">
                  <ahig-icon [name]="isFullscreen() ? 'minimize' : 'maximize'" [size]="19" />
                </span>
              </button>
            </div>
          </div>

          <div class="mb-center">
            <button
              type="button"
              class="mb-btn mb-btn--skip"
              ahigGlass="media-control-circle"
              ahigSpotlight
              [ahigSpotlightRadius]="130"
              [ahigElastic]="0.24"
              aria-label="Voltar 10 segundos"
              (click)="seekBy(-10)"
            >
              <span class="mb-skip">
                <ahig-icon name="rotate-ccw" [size]="30" />
                <span class="mb-skip-n" aria-hidden="true">10</span>
              </span>
            </button>

            <button
              type="button"
              class="mb-btn mb-btn--hero"
              ahigGlass="media-control-circle"
              ahigSpotlight
              [ahigSpotlightRadius]="160"
              [ahigElastic]="0.26"
              [ahigElasticMaxOffset]="7"
              [attr.aria-label]="playing() ? 'Pausar vídeo' : 'Reproduzir vídeo'"
              (click)="togglePlay()"
            >
              <span class="mb-glyph mb-glyph--play">
                <ahig-icon [name]="playing() ? 'pause' : 'play'" [size]="30" />
              </span>
            </button>

            <button
              type="button"
              class="mb-btn mb-btn--skip"
              ahigGlass="media-control-circle"
              ahigSpotlight
              [ahigSpotlightRadius]="130"
              [ahigElastic]="0.24"
              aria-label="Avançar 10 segundos"
              (click)="seekBy(10)"
            >
              <span class="mb-skip">
                <ahig-icon name="rotate-cw" [size]="30" />
                <span class="mb-skip-n" aria-hidden="true">10</span>
              </span>
            </button>
          </div>

          <div
            class="mb-dock"
            ahigGlass="media-control-capsule"
            ahigSpotlight
            [ahigSpotlightRadius]="220"
          >
            <span class="mb-time" aria-hidden="true">{{ formattedElapsed() }}</span>

            <div class="mb-track-wrap" [class.mb-scrub]="scrubbing()">
              <div class="mb-track">
                <div class="mb-buf" [style.transform]="'scaleX(' + bufferedRatio() + ')'"></div>
                <div class="mb-fill" [style.transform]="'scaleX(' + progressRatio() + ')'"></div>
              </div>

              <span class="mb-thumb" [style.left.%]="progressRatio() * 100" aria-hidden="true"></span>

              <input
                type="range"
                class="mb-range"
                [attr.id]="rangeId"
                [attr.name]="rangeId"
                min="0"
                [max]="duration() > 0 ? duration() : 100"
                step="0.1"
                [value]="currentTime()"
                [disabled]="duration() <= 0"
                aria-label="Linha do tempo do vídeo"
                [attr.aria-valuetext]="formattedElapsed() + ' de ' + formattedDuration()"
                (pointerdown)="onScrubStart()"
                (pointerup)="onScrubEnd()"
                (pointercancel)="onScrubEnd()"
                (input)="onScrubInput($event)"
              />
            </div>

            <span class="mb-time mb-time--end" aria-hidden="true">{{ formattedRemaining() }}</span>
          </div>
        } @else if (type() === 'image' && src()) {
          <img
            class="mb-media mb-img"
            [class.mb-img--zoom]="expandable()"
            [src]="src()"
            [alt]="alt()"
            [attr.loading]="lazy() ? 'lazy' : null"
            decoding="async"
            (click)="onImageClick()"
          />

          @if (badge() || expandable()) {
            <div class="mb-top">
              <div class="mb-group">
                @if (badge()) {
                  <span
                    class="mb-pill mb-badge"
                    ahigGlass="media-control-capsule"
                      >
                    {{ badge() }}
                  </span>
                }
              </div>

              @if (expandable()) {
                <div class="mb-group">
                  <button
                    type="button"
                    class="mb-btn mb-btn--md"
                    ahigGlass="media-control-circle"
                        ahigSpotlight
                    [ahigSpotlightRadius]="120"
                    [ahigElastic]="0.22"
                    [attr.aria-label]="'Ampliar ' + alt()"
                    (click)="expandPressed.emit()"
                  >
                    <span class="mb-glyph">
                      <ahig-icon name="maximize" [size]="18" />
                    </span>
                  </button>
                </div>
              }
            </div>
          }
        }
      </div>

      @if (caption() || subtitle()) {
        <figcaption class="mb-cap">
          @if (caption()) {
            <span class="mb-cap-title">{{ caption() }}</span>
          }
          @if (subtitle()) {
            <span class="mb-cap-sub">{{ subtitle() }}</span>
          }
        </figcaption>
      }
    </figure>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      font-family: var(--ahig-font-sans);
      color: var(--ahig-label-primary);
    }

    :host([hidden]) {
      display: none;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    .mb-root {
      position: relative;
      display: flex;
      flex-direction: column;
      width: 100%;
      margin: 0;
      overflow: hidden;
      border-radius: var(--ahig-radius-xl);
      background-color: var(--ahig-surface-elevated);
    }

    .mb-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      overflow: hidden;
      background-color: var(--ahig-scrim);
      container-type: inline-size;
      isolation: isolate;
    }

    .mb-fs {
      height: 100%;
    }

    .mb-media {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .mb-media[src=''] {
      display: none;
    }

    .mb-video {
      cursor: pointer;
    }

    .mb-track-wrap {
      position: relative;
      z-index: 2;
      flex: 1 1 auto;
      display: flex;
      align-items: center;
      height: 28px;
      min-width: 0;
    }

    .mb-track {
      position: relative;
      width: 100%;
      height: 6px;
      border-radius: var(--ahig-radius-pill);
      background-color: color-mix(in srgb, var(--ahig-label-on-accent) 28%, transparent);
      overflow: hidden;
      transition: height var(--ahig-duration-fast) var(--ahig-ease-out);
    }

    .mb-track-wrap:hover .mb-track,
    .mb-scrub .mb-track {
      height: 8px;
    }

    .mb-buf, .mb-fill {
      position: absolute;
      inset: 0;
      transform-origin: left center;
      border-radius: inherit;
    }

    .mb-buf { background-color: color-mix(in srgb, var(--ahig-label-on-accent) 34%, transparent); }
    .mb-fill { background-color: var(--ahig-label-on-accent); }

    .mb-thumb {
      position: absolute;
      top: 50%;
      width: 14px;
      height: 14px;
      margin-inline-start: -7px;
      margin-block-start: -7px;
      border-radius: var(--ahig-radius-circle);
      background-color: var(--ahig-label-on-accent);
      box-shadow: 0 2px 8px color-mix(in srgb, var(--ahig-scrim) 60%, transparent);
      pointer-events: none;
      transform: scale3d(0.78, 0.78, 1);
      opacity: 0.9;
      transition: transform var(--ahig-duration-fast) var(--ahig-ease-spring);
    }

    .mb-track-wrap:hover .mb-thumb,
    .mb-scrub .mb-thumb {
      transform: scale3d(1.18, 1.18, 1);
      opacity: 1;
    }

    .mb-range {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      opacity: 0;
      cursor: pointer;
    }

    .mb-range:disabled { cursor: default; }

    .mb-range:focus-visible + .mb-thumb,
    .mb-track-wrap:has(.mb-range:focus-visible) .mb-track {
      outline: 2px solid var(--ahig-focus-ring);
      outline-offset: 2px;
    }

    .mb-cap {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: var(--ahig-space-1) var(--ahig-space-3);
      padding: var(--ahig-space-3) var(--ahig-space-4);
      border-block-start: 1px solid color-mix(in srgb, var(--ahig-separator) 45%, transparent);
      font-size: var(--ahig-font-size-footnote);
      line-height: var(--ahig-line-height-footnote);
    }

    .mb-cap-title { font-weight: var(--ahig-font-weight-medium); }
    .mb-cap-sub {
      font-size: var(--ahig-font-size-caption1);
      color: var(--ahig-label-secondary);
      font-variant-numeric: tabular-nums;
    }

    @container (max-width: 400px) {
      .mb-center { gap: var(--ahig-space-3); }
      .mb-btn--hero { width: 62px; }
      .mb-btn--skip { width: 46px; }
      .mb-dock {
        inset-inline: var(--ahig-space-2);
        inset-block-end: var(--ahig-space-2);
        min-height: 44px;
        padding-inline: var(--ahig-space-3);
        gap: var(--ahig-space-2);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .mb-img, .mb-scrim, .mb-top, .mb-center, .mb-dock, .mb-thumb {
        transition: none;
      }
    }
  `,
})
export class AhigMediaBoxComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly prefs = inject(GlassPreferencesService);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly videoRef = viewChild<ElementRef<HTMLVideoElement>>('video');
  private readonly stageRef = viewChild<ElementRef<HTMLElement>>('stage');

  private readonly uid = ++nextMediaBoxId;
  protected readonly rangeId = `ahig-media-range-${this.uid}`;

  readonly type = input<AhigMediaType>('image');
  readonly src = input<string>('');
  readonly poster = input<string>('');
  readonly alt = input<string>('Mídia');
  readonly caption = input<string>('');
  readonly subtitle = input<string>('');
  readonly badge = input<string>('');
  readonly aspectRatio = input<string>('16 / 9');
  readonly loop = input(true, { transform: booleanAttribute });
  readonly autoPlay = input(false, { transform: booleanAttribute });
  readonly lazy = input(true, { transform: booleanAttribute });
  readonly expandable = input(false, { transform: booleanAttribute });
  readonly muted = model(true);

  readonly expandPressed = output<void>();

  readonly playing = signal(false);
  readonly currentTime = signal(0);
  readonly duration = signal(0);
  readonly bufferedTime = signal(0);
  readonly playbackRate = signal(1);
  readonly isFullscreen = signal(false);
  readonly scrubbing = signal(false);
  readonly hudActive = signal(true);

  protected readonly progressRatio = computed(() => {
    const total = this.duration();
    if (!Number.isFinite(total) || total <= 0) {
      return 0;
    }
    return Math.min(1, Math.max(0, this.currentTime() / total));
  });

  protected readonly bufferedRatio = computed(() => {
    const total = this.duration();
    if (!Number.isFinite(total) || total <= 0) {
      return 0;
    }
    return Math.min(1, Math.max(0, this.bufferedTime() / total));
  });

  protected readonly formattedElapsed = computed(() => this.formatTime(this.currentTime()));
  protected readonly formattedDuration = computed(() => this.formatTime(this.duration()));
  protected readonly formattedRemaining = computed(() => {
    const total = this.duration();
    if (!Number.isFinite(total) || total <= 0) {
      return '0:00';
    }
    const remaining = Math.max(0, total - this.currentTime());
    return `-${this.formatTime(remaining)}`;
  });

  private hudTimer: number | null = null;

  constructor() {
    afterNextRender(() => {
      if (!this.isBrowser) {
        return;
      }

      const onFullscreenChange = (): void => {
        const stage = this.stageRef()?.nativeElement ?? null;
        this.isFullscreen.set(this.document.fullscreenElement === stage);
      };
      this.document.addEventListener('fullscreenchange', onFullscreenChange);
      this.destroyRef.onDestroy(() => {
        this.document.removeEventListener('fullscreenchange', onFullscreenChange);
      });

      if (this.type() === 'video' && this.autoPlay() && !this.prefs.reduceMotion()) {
        const video = this.videoRef()?.nativeElement;
        if (video) {
          video.muted = true;
          this.muted.set(true);
          this.playVideo(video);
        }
      }
    });

    effect(() => {
      if (this.prefs.reduceMotion() && this.playing()) {
        const video = this.videoRef()?.nativeElement;
        if (video && this.autoPlay()) {
          video.pause();
          this.playing.set(false);
        }
      }
    });

    this.destroyRef.onDestroy(() => this.clearHudTimer());
  }

  togglePlay(): void {
    const video = this.videoRef()?.nativeElement;
    if (!video || !this.isBrowser) {
      return;
    }

    this.revealHud();
    if (video.paused) {
      this.playVideo(video);
    } else {
      video.pause();
      this.playing.set(false);
      this.clearHudTimer();
      this.hudActive.set(true);
    }
  }

  toggleMute(): void {
    const video = this.videoRef()?.nativeElement;
    const next = !this.muted();
    this.muted.set(next);
    if (video) {
      video.muted = next;
    }
    this.revealHud();
  }

  seekBy(deltaSeconds: number): void {
    const video = this.videoRef()?.nativeElement;
    if (!video || !this.isBrowser) {
      return;
    }

    const total = Number.isFinite(video.duration) ? video.duration : this.duration();
    const upper = Number.isFinite(total) && total > 0 ? total : Number.MAX_SAFE_INTEGER;
    const nextTime = Math.min(upper, Math.max(0, video.currentTime + deltaSeconds));
    video.currentTime = nextTime;
    this.currentTime.set(nextTime);
    this.revealHud();
  }

  cyclePlaybackRate(): void {
    const video = this.videoRef()?.nativeElement;
    const currentIndex = PLAYBACK_RATES.indexOf(
      this.playbackRate() as (typeof PLAYBACK_RATES)[number],
    );
    const nextRate = PLAYBACK_RATES[(currentIndex + 1) % PLAYBACK_RATES.length];
    this.playbackRate.set(nextRate);
    if (video) {
      video.playbackRate = nextRate;
    }
    this.revealHud();
  }

  toggleFullscreen(): void {
    if (!this.isBrowser) {
      return;
    }
    const stage = this.stageRef()?.nativeElement;
    if (!stage) {
      return;
    }

    this.revealHud();
    if (this.document.fullscreenElement === stage) {
      void this.document.exitFullscreen?.();
    } else if (typeof stage.requestFullscreen === 'function') {
      void stage.requestFullscreen().catch(() => {});
    }
  }

  protected onStageTap(): void {
    if (this.playing() && !this.hudActive()) {
      this.revealHud();
      return;
    }
    this.togglePlay();
  }

  protected onImageClick(): void {
    if (this.expandable()) {
      this.expandPressed.emit();
    }
  }

  protected onScrubStart(): void {
    this.scrubbing.set(true);
    this.clearHudTimer();
    this.hudActive.set(true);
  }

  protected onScrubInput(event: Event): void {
    const nextTime = Number((event.target as HTMLInputElement).value);
    const video = this.videoRef()?.nativeElement;
    if (Number.isFinite(nextTime)) {
      this.currentTime.set(nextTime);
      if (video) {
        video.currentTime = nextTime;
      }
    }
  }

  protected onScrubEnd(): void {
    this.scrubbing.set(false);
    this.revealHud();
  }

  protected syncVideoState(): void {
    const video = this.videoRef()?.nativeElement;
    if (!video) {
      return;
    }
    if (Number.isFinite(video.duration) && video.duration > 0) {
      this.duration.set(video.duration);
    }
    if (Number.isFinite(video.currentTime)) {
      this.currentTime.set(video.currentTime);
    }
    if (Number.isFinite(video.playbackRate) && video.playbackRate > 0) {
      this.playbackRate.set(video.playbackRate);
    }
  }

  protected onTimeUpdate(): void {
    const video = this.videoRef()?.nativeElement;
    if (!video || this.scrubbing()) {
      return;
    }
    if (Number.isFinite(video.currentTime)) {
      this.currentTime.set(video.currentTime);
    }
    if (Number.isFinite(video.duration) && video.duration > 0) {
      this.duration.set(video.duration);
    }
  }

  protected onProgress(): void {
    const video = this.videoRef()?.nativeElement;
    if (!video || !video.buffered || video.buffered.length === 0) {
      return;
    }
    try {
      const end = video.buffered.end(video.buffered.length - 1);
      if (Number.isFinite(end)) {
        this.bufferedTime.set(end);
      }
    } catch {
      // Ignora índices transitórios de buffer
    }
  }

  protected onVideoPlay(): void {
    this.playing.set(true);
    this.scheduleHudHide();
  }

  protected onVideoPause(): void {
    this.playing.set(false);
    this.clearHudTimer();
    this.hudActive.set(true);
  }

  protected onEnded(): void {
    if (!this.loop()) {
      this.playing.set(false);
      this.clearHudTimer();
      this.hudActive.set(true);
    }
  }

  protected onStageKeydown(event: KeyboardEvent): void {
    if (this.type() !== 'video') {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.tagName === 'INPUT') {
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.seekBy(-5);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.seekBy(5);
    } else if (event.key === 'm' || event.key === 'M') {
      event.preventDefault();
      this.toggleMute();
    } else if (event.key === 'f' || event.key === 'F') {
      event.preventDefault();
      this.toggleFullscreen();
    }
  }

  protected revealHud(): void {
    if (this.type() !== 'video') {
      return;
    }
    this.hudActive.set(true);
    this.scheduleHudHide();
  }

  protected scheduleHudHide(): void {
    this.clearHudTimer();
    if (!this.isBrowser || this.type() !== 'video' || !this.playing() || this.scrubbing()) {
      return;
    }
    const view = this.document.defaultView;
    if (!view) {
      return;
    }
    this.hudTimer = view.setTimeout(() => {
      if (this.playing() && !this.scrubbing()) {
        this.hudActive.set(false);
      }
    }, 2800);
  }

  private clearHudTimer(): void {
    if (this.hudTimer !== null) {
      const view = this.document.defaultView;
      view?.clearTimeout(this.hudTimer);
      this.hudTimer = null;
    }
  }

  private playVideo(video: HTMLVideoElement): void {
    try {
      const result = video.play();
      if (result && typeof result.then === 'function') {
        void result
          .then(() => {
            this.playing.set(true);
            this.scheduleHudHide();
          })
          .catch(() => {
            this.playing.set(false);
            this.hudActive.set(true);
          });
      }
    } catch {
      this.playing.set(false);
      this.hudActive.set(true);
    }
  }

  private formatTime(seconds: number): string {
    if (!Number.isFinite(seconds) || seconds < 0) {
      return '0:00';
    }
    const whole = Math.floor(seconds);
    const mins = Math.floor(whole / 60);
    const secs = whole % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
