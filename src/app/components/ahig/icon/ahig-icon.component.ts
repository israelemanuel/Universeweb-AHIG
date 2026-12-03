import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type AhigIconName =
  | 'apple'
  | 'sparkles'
  | 'lock'
  | 'mail'
  | 'user'
  | 'eye'
  | 'eye-off'
  | 'check'
  | 'close'
  | 'chevron-right'
  | 'chevron-left'
  | 'chevron-down'
  | 'sun'
  | 'moon'
  | 'sliders'
  | 'layers'
  | 'motion'
  | 'copy'
  | 'download'
  | 'search'
  | 'info'
  | 'alert'
  | 'plus'
  | 'minus'
  | 'panel-right'
  | 'arrow-right'
  | 'shield'
  | 'inbox'
  | 'clipboard-list'
  | 'calendar'
  | 'menu'
  | 'check-circle'
  | 'alert-circle'
  | 'trash'
  | 'play'
  | 'pause'
  | 'volume'
  | 'volume-x'
  | 'rotate-ccw'
  | 'rotate-cw'
  | 'maximize'
  | 'minimize'
  | 'pip';

const ICON_PATHS: Record<AhigIconName, string> = {
  apple:
    'M15.1 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.6 0-1.6-.8-2.7-.7-1.4 0-2.7.8-3.4 2.1-1.5 2.5-.4 6.3 1 8.4.7 1 1.5 2.1 2.6 2.1 1 0 1.4-.7 2.7-.7s1.6.7 2.7.7c1.1 0 1.8-1 2.5-2 .8-1.2 1.1-2.3 1.1-2.4-.1-.1-2.2-.9-2.2-3.4Zm-2.1-6.2c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2Z',
  sparkles:
    'M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Zm6.5 11l.9 2.5 2.5.9-2.5.9-.9 2.5-.9-2.5-2.5-.9 2.5-.9.9-2.5ZM5.5 14l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h1Zm2 0h6V7a3 3 0 0 0-6 0v3Z',
  mail: 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Zm2 0 6 4.5L18 6H6Zm12 2.4-5.4 4.05a1 1 0 0 1-1.2 0L6 8.4V18h12V8.4Z',
  user: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z',
  eye: 'M12 5C6.5 5 2.3 8.4 1 12c1.3 3.6 5.5 7 11 7s9.7-3.4 11-7c-1.3-3.6-5.5-7-11-7Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm0-6a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
  'eye-off':
    'M3.3 2.3 2 3.6l3 3C3.1 8 1.7 9.9 1 12c1.3 3.6 5.5 7 11 7 2 0 3.9-.5 5.6-1.3l3.1 3.1 1.3-1.3L3.3 2.3ZM12 17c-4.1 0-7.6-2.4-8.9-5 .6-1.2 1.7-2.4 3.1-3.4l2 2A4 4 0 0 0 13.4 16l1.5 1.5c-.9.3-1.9.5-2.9.5Zm0-12c5.5 0 9.7 3.4 11 7-.6 1.5-1.6 3-3 4.2l-1.4-1.4c1-.9 1.8-1.9 2.3-2.8-1.3-2.6-4.8-5-8.9-5-.8 0-1.6.1-2.4.3L8.1 5.8C9.3 5.3 10.6 5 12 5Z',
  check: 'M9.2 16.6 4.9 12.3l1.4-1.4 2.9 2.9 8.5-8.5 1.4 1.4-9.9 9.9Z',
  close: 'M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4 6.4 5Z',
  'chevron-right': 'M9.3 6.3 15 12l-5.7 5.7-1.4-1.4L12.2 12 7.9 7.7l1.4-1.4Z',
  'chevron-left': 'M14.7 6.3 9 12l5.7 5.7 1.4-1.4L11.8 12l4.3-4.3-1.4-1.4Z',
  'chevron-down': 'M6.3 9.3 12 15l5.7-5.7-1.4-1.4L12 12.2 7.7 7.9 6.3 9.3Z',
  sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0-5a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0V3a1 1 0 0 1 1-1Zm0 16a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1ZM4.2 5.6a1 1 0 0 1 1.4 0l1.4 1.4a1 1 0 1 1-1.4 1.4L4.2 7a1 1 0 0 1 0-1.4Zm12.8 11.4a1 1 0 0 1 1.4 0l1.4 1.4a1 1 0 1 1-1.4 1.4l-1.4-1.4a1 1 0 0 1 0-1.4ZM2 12a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2H3a1 1 0 0 1-1-1Zm16 0a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2h-2a1 1 0 0 1-1-1ZM7 17a1 1 0 0 1 0 1.4l-1.4 1.4a1 1 0 1 1-1.4-1.4l1.4-1.4A1 1 0 0 1 7 17ZM19.8 5.6a1 1 0 0 1 0 1.4l-1.4 1.4a1 1 0 1 1-1.4-1.4l1.4-1.4a1 1 0 0 1 1.4 0Z',
  moon: 'M20.4 14.4A8.5 8.5 0 0 1 9.6 3.6a8.5 8.5 0 1 0 10.8 10.8Z',
  sliders:
    'M4 7h7m4 0h5M11 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM4 17h3m4 0h9M7 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM4 12h11m4 0h1m-5 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z',
  layers:
    'm12 3 9 4.5-9 4.5-9-4.5L12 3Zm-9 9 9 4.5 9-4.5M3 16.5 12 21l9-4.5',
  motion: 'M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M14 7h4V3M10 17H6v4',
  copy: 'M8 7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V7Zm-4 2a2 2 0 0 1 2-2v11h9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9Z',
  download:
    'M12 3v11m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
  search:
    'M10.5 4a6.5 6.5 0 1 0 4.03 11.6l4.43 4.44 1.42-1.42-4.44-4.43A6.5 6.5 0 0 0 10.5 4Zm0 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4ZM10.8 11h2.4v6.5h-2.4V11Z',
  alert:
    'M12 3 2 20h20L12 3Zm-1 6h2v6h-2V9Zm0 7.5h2v2h-2v-2Z',
  plus: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5Z',
  minus: 'M5 11h14v2H5v-2Z',
  'panel-right':
    'M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Zm10 0v14h4V5h-4Z',
  'arrow-right': 'M4 12h14m0 0-5-5m5 5-5 5',
  shield:
    'M12 2 4 5.5V11c0 5.1 3.4 9.7 8 11 4.6-1.3 8-5.9 8-11V5.5L12 2Zm-1.1 12.6-3.2-3.2 1.4-1.4 1.8 1.8 4-4 1.4 1.4-5.4 5.4Z',
  play: 'M8 5v14l11-7L8 5Z',
  pause: 'M7 5h4v14H7V5Zm6 0h4v14h-4V5Z',
  volume:
    'M4 9v6h4l5 4V5L8 9H4Zm12.2 3a4.5 4.5 0 0 0-2.7-4.1v8.2A4.5 4.5 0 0 0 16.2 12Zm-2.7-7.6v2.1a7 7 0 0 1 0 13v2.1a9 9 0 0 0 0-17.2Z',
  'volume-x':
    'M4 9v6h4l5 4V5L8 9H4Zm12.6-.4L15.2 12l1.4 1.4 1.4-1.4 1.4 1.4 1.4-1.4-1.4-1.4 1.4-1.4-1.4-1.4-1.4 1.4-1.4-1.4-1.4 1.4Z',
  'rotate-ccw':
    'M3.5 11.5A8.5 8.5 0 1 1 5.9 18M3.5 5.5v6h6',
  'rotate-cw':
    'M20.5 11.5A8.5 8.5 0 1 0 18.1 18M20.5 5.5v6h-6',
  maximize:
    'M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3',
  minimize:
    'M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3',
  pip: 'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Zm9 6h6v4h-6v-4Z',
  inbox:
    'M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Zm2 0v8h3.2a1 1 0 0 1 .9.55l.6 1.2a1.5 1.5 0 0 0 2.6 0l.6-1.2a1 1 0 0 1 .9-.55H18V5H6Z',
  'clipboard-list':
    'M9 4h6a2 2 0 0 1 2 2h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h1a2 2 0 0 1 2-2Zm0 2v1h6V6H9Zm-1 5h8v2H8v-2Zm0 4h6v2H8v-2Z',
  calendar:
    'M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V3a1 1 0 0 1 1-1Zm12 8H5v9h14v-9Z',
  menu: 'M4 7h16v2H4V7Zm0 5h16v2H4v-2Zm0 5h16v2H4v-2Z',
  'check-circle':
    'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.1 13.6-3.5-3.5 1.4-1.4 2.1 2.1 4.6-4.6 1.4 1.4-6 6Z',
  'alert-circle':
    'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 5.5h2v6h-2v-6Zm0 7.5h2v2h-2v-2Z',
  trash:
    'M9 3h6l1 2h4v2H4V5h4l1-2Zm-2 6h10l-1 11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2L7 9Z',
};

const STROKE_ICONS = new Set<AhigIconName>([
  'sliders',
  'layers',
  'motion',
  'download',
  'arrow-right',
  'rotate-ccw',
  'rotate-cw',
  'maximize',
  'minimize',
  'pip',
]);

@Component({
  selector: 'ahig-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      class="ahig-icon__svg"
      viewBox="0 0 24 24"
      [attr.width]="size()"
      [attr.height]="size()"
      [attr.fill]="isStroke() ? 'none' : 'currentColor'"
      [attr.stroke]="isStroke() ? 'currentColor' : 'none'"
      [attr.stroke-width]="isStroke() ? 1.85 : null"
      [attr.stroke-linecap]="isStroke() ? 'round' : null"
      [attr.stroke-linejoin]="isStroke() ? 'round' : null"
      aria-hidden="true"
      focusable="false"
    >
      <path [attr.d]="path()" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      line-height: 1;
    }

    .ahig-icon__svg {
      display: block;
    }
  `,
})
export class AhigIconComponent {
  readonly name = input.required<AhigIconName>();
  readonly size = input<number>(18);

  protected readonly path = computed(() => ICON_PATHS[this.name()]);
  protected readonly isStroke = computed(() => STROKE_ICONS.has(this.name()));
}
