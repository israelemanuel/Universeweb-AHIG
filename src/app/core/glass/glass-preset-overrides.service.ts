import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Injectable,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  GLASS_PRESET_IDS,
  getGlassPreset,
  type GlassDisplacementMap,
  type GlassPreset,
  type GlassPresetId,
} from './glass-presets';

/** Chave de persistência das calibrações aplicadas pelo Displacement Studio. */
export const GLASS_PRESET_OVERRIDES_STORAGE_KEY = 'ahig.glass-preset-overrides.v1';

type PresetOverrides = Readonly<Partial<Record<GlassPresetId, GlassPreset>>>;

/**
 * Presets efetivos do sistema — base + calibrações aplicadas no Studio.
 *
 * O serviço é a fonte única para o registry SVG e para `[ahigGlass]`. Assim,
 * quando o Studio aplica um preset, todos os componentes que usam aquele
 * `GlassPresetId` recebem o novo material; a escolha é persistida no
 * localStorage e restaurada no cliente depois do primeiro render.
 */
@Injectable({ providedIn: 'root' })
export class GlassPresetOverridesService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly overridesSignal = signal<PresetOverrides>({});
  private readonly persistenceErrorSignal = signal<string | null>(null);

  readonly overrides = this.overridesSignal.asReadonly();
  readonly persistenceError = this.persistenceErrorSignal.asReadonly();

  /** Presets base com quaisquer overrides aplicados, na ordem canônica. */
  readonly presets = computed<readonly GlassPreset[]>(() =>
    GLASS_PRESET_IDS.map((id) => this.effectivePreset(id)),
  );

  constructor() {
    afterNextRender(() => {
      if (this.isBrowser) {
        this.restore();
      }
    });

    this.destroyRef.onDestroy(() => this.persistenceErrorSignal.set(null));
  }

  /** Preset efetivo (override ou base). */
  effectivePreset(id: GlassPresetId): GlassPreset {
    const base = getGlassPreset(id);
    const override = this.overridesSignal()[id];
    return override ? { ...base, ...override, id } : base;
  }

  /** Override aplicado para o id, se existir. */
  overrideFor(id: GlassPresetId): GlassPreset | null {
    return this.overridesSignal()[id] ?? null;
  }

  hasOverride(id: GlassPresetId): boolean {
    return this.overridesSignal()[id] !== undefined;
  }

  /**
   * Aplica um preset ao sistema e persiste. O mapa é opcional; quando
   * informado, substitui o mapa procedural usado pelo SVG filter.
   */
  apply(preset: GlassPreset, map?: GlassDisplacementMap | null): void {
    const base = getGlassPreset(preset.id);
    const applied: GlassPreset = {
      ...base,
      ...preset,
      id: preset.id,
      map: map ?? preset.map ?? base.map,
    };

    this.overridesSignal.update((current) => ({ ...current, [preset.id]: applied }));
    this.persist();
  }

  /** Remove a calibração de um preset, voltando ao preset base. */
  clear(id: GlassPresetId): void {
    this.overridesSignal.update((current) => {
      if (!(id in current)) {
        return current;
      }
      const next = { ...current };
      delete next[id];
      return next;
    });
    this.persist();
  }

  /** Remove todas as calibrações persistidas. */
  clearAll(): void {
    this.overridesSignal.set({});
    this.persist();
  }

  private restore(): void {
    const storage = this.storage();
    if (!storage) {
      return;
    }

    try {
      const raw = storage.getItem(GLASS_PRESET_OVERRIDES_STORAGE_KEY);
      if (!raw) {
        return;
      }

      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return;
      }

      const validated: Partial<Record<GlassPresetId, GlassPreset>> = {};
      for (const id of GLASS_PRESET_IDS) {
        const candidate = (parsed as Record<string, unknown>)[id];
        if (!candidate || typeof candidate !== 'object') {
          continue;
        }

        const base = getGlassPreset(id);
        const value = candidate as Partial<GlassPreset>;
        const map = this.normalizeMap(value.map);
        validated[id] = { ...base, ...value, id, ...(map ? { map } : {}) };
      }

      this.overridesSignal.set(validated);
      this.persistenceErrorSignal.set(null);
    } catch {
      this.persistenceErrorSignal.set('Não foi possível restaurar as calibrações do Studio.');
    }
  }

  private persist(): void {
    if (!this.isBrowser) {
      return;
    }

    const storage = this.storage();
    if (!storage) {
      this.persistenceErrorSignal.set('Armazenamento local indisponível para persistir o Studio.');
      return;
    }

    try {
      storage.setItem(GLASS_PRESET_OVERRIDES_STORAGE_KEY, JSON.stringify(this.overridesSignal()));
      this.persistenceErrorSignal.set(null);
    } catch {
      this.persistenceErrorSignal.set('Sem espaço no armazenamento local para salvar o preset.');
    }
  }

  private normalizeMap(map: unknown): GlassDisplacementMap | null {
    if (!map || typeof map !== 'object') {
      return null;
    }

    const candidate = map as Partial<GlassDisplacementMap>;
    if (
      typeof candidate.dataUrl !== 'string' ||
      !candidate.dataUrl.startsWith('data:image/png;base64,') ||
      !Number.isFinite(candidate.width) ||
      !Number.isFinite(candidate.height)
    ) {
      return null;
    }

    return {
      dataUrl: candidate.dataUrl,
      width: Math.max(1, Math.round(candidate.width as number)),
      height: Math.max(1, Math.round(candidate.height as number)),
    };
  }

  private storage(): Storage | null {
    if (!this.isBrowser) {
      return null;
    }

    try {
      return this.document.defaultView?.localStorage ?? null;
    } catch {
      return null;
    }
  }
}
