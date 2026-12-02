import * as THREE from 'three';
import {ResourceLocation} from '../../resources/ResourceLocation.ts';

export interface NamespaceAssetIndex {
  blockstates: string[];
  blockModels: string[];
  itemModels: string[];
  textures: string[];
  fonts: string[];
  shaders: string[];
  totalFiles: number;
}

export interface AssetManifest {
  generatedAt: string;
  namespaces: Record<string, NamespaceAssetIndex>;
}

export interface AssetAuditReport {
  manifest: AssetManifest | null;
  missingReferences: string[];
  missingPlanItems: Array<{id: string; reason: string}>;
  loadErrors: string[];
}

export interface MaterialKeyOptions {
  textureId: string;
  tintColor: number;
  cutout: boolean;
  overlay: boolean;
  metallic?: boolean;
}

export class AssetManager {
  private manifestPromise: Promise<AssetManifest> | null = null;
  private manifestCache: AssetManifest | null = null;
  private readonly jsonCache = new Map<string, Promise<unknown>>();
  private readonly textureCache = new Map<string, Promise<THREE.Texture>>();
  private readonly syncTextureCache = new Map<string, THREE.Texture>();
  private readonly materialCache = new Map<string, THREE.MeshStandardMaterial>();
  private readonly missingRefs = new Set<string>();
  private readonly loadErrors: string[] = [];
  private maxAnisotropy = 1;

  public setMaxAnisotropy(value: number): void {
    this.maxAnisotropy = Math.max(1, value);
  }

  public async getManifest(): Promise<AssetManifest> {
    if (this.manifestCache) return this.manifestCache;
    if (!this.manifestPromise) {
      this.manifestPromise = fetch('/assets/manifest.json')
        .then(async (res) => {
          if (!res.ok) {
            throw new Error(`Failed to load /assets/manifest.json (${res.status})`);
          }
          const data = (await res.json()) as AssetManifest;
          this.manifestCache = data;
          return data;
        })
        .catch((err) => {
          const msg = err instanceof Error ? err.message : String(err);
          this.loadErrors.push(msg);
          throw err;
        });
    }
    return this.manifestPromise;
  }

  public async fetchJson<T>(url: string): Promise<T> {
    const cached = this.jsonCache.get(url);
    if (cached) {
      return cached as Promise<T>;
    }
    const promise = fetch(url)
      .then(async (res) => {
        if (!res.ok) {
          this.missingRefs.add(url);
          throw new Error(`Missing resource ${url} (HTTP ${res.status})`);
        }
        try {
          return (await res.json()) as T;
        } catch (parseErr) {
          const msg = `Malformed JSON at ${url}: ${
            parseErr instanceof Error ? parseErr.message : String(parseErr)
          }`;
          this.loadErrors.push(msg);
          throw new Error(msg);
        }
      });
    this.jsonCache.set(url, promise);
    return promise;
  }

  public getTextureUrl(textureLoc: ResourceLocation): string {
    return textureLoc.toAssetUrl('textures', '.png');
  }

  public async loadTexture(textureLoc: ResourceLocation): Promise<THREE.Texture> {
    const key = textureLoc.toString();
    const existing = this.textureCache.get(key);
    if (existing) return existing;

    const url = this.getTextureUrl(textureLoc);
    const promise = new Promise<THREE.Texture>((resolve, reject) => {
      const loader = new THREE.TextureLoader();
      loader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.magFilter = THREE.NearestFilter;
          tex.minFilter = THREE.NearestFilter;
          tex.generateMipmaps = false;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.anisotropy = this.maxAnisotropy;
          tex.needsUpdate = true;
          this.syncTextureCache.set(key, tex);
          resolve(tex);
        },
        undefined,
        () => {
          this.missingRefs.add(url);
          const err = new Error(`Failed to load texture ${url}`);
          this.loadErrors.push(err.message);
          reject(err);
        },
      );
    });
    this.textureCache.set(key, promise);
    return promise;
  }

  public getLoadedTexture(textureLoc: ResourceLocation): THREE.Texture | undefined {
    return this.syncTextureCache.get(textureLoc.toString());
  }

  public async getMaterial(opts: MaterialKeyOptions): Promise<THREE.MeshStandardMaterial> {
    const key = `${opts.textureId}|${opts.tintColor.toString(16)}|${opts.cutout ? 1 : 0}|${
      opts.overlay ? 1 : 0
    }|${opts.metallic ? 1 : 0}`;
    const existing = this.materialCache.get(key);
    if (existing) return existing;

    const tex = await this.loadTexture(ResourceLocation.parse(opts.textureId));
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      color: new THREE.Color(opts.tintColor),
      roughness: opts.metallic ? 0.32 : 0.92,
      metalness: opts.metallic ? 0.68 : 0.02,
      vertexColors: true,
      alphaTest: opts.cutout || opts.overlay ? 0.5 : 0,
      transparent: false,
      polygonOffset: opts.overlay,
      polygonOffsetFactor: opts.overlay ? -1 : 0,
      polygonOffsetUnits: opts.overlay ? -1 : 0,
    });
    this.materialCache.set(key, mat);
    return mat;
  }

  public recordMissingReference(ref: string): void {
    this.missingRefs.add(ref);
  }

  public getAuditReport(): AssetAuditReport {
    return {
      manifest: this.manifestCache,
      missingReferences: Array.from(this.missingRefs).sort(),
      missingPlanItems: [
        {
          id: 'minecraft:note_block',
          reason: 'Keine Blockstate-, Modell- oder Texturdatei im Snapshot vorhanden (Referenz-Hinweis in IMPLEMENTATION-PLAN.md §6.3).',
        },
        {
          id: 'minecraft:lever',
          reason: 'Keine Blockstate-, Modell- oder Texturdatei im Snapshot vorhanden (Referenz-Hinweis in IMPLEMENTATION-PLAN.md §6.3).',
        },
        {
          id: 'minecraft:block/cube',
          reason: 'Basis-Elternmodell wird von cube_all/cube_column referenziert; fehlende JSON-Datei über Standard-Geometrievertrag abgedeckt.',
        },
        {
          id: 'minecraft:item/generated & minecraft:item/handheld',
          reason: 'Builtin-Item-Elternmodelle ohne eigene JSON-Datei im Snapshot; über Standard-Item-Pipeline abgedeckt.',
        },
      ],
      loadErrors: [...this.loadErrors],
    };
  }

  public disposeAll(): void {
    for (const mat of this.materialCache.values()) {
      mat.dispose();
    }
    this.materialCache.clear();
    for (const tex of this.syncTextureCache.values()) {
      tex.dispose();
    }
    this.syncTextureCache.clear();
    this.textureCache.clear();
  }
}
