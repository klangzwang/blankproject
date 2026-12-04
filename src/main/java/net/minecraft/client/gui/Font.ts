import {ResourceLocation} from '../../resources/ResourceLocation.ts';
import type {AssetManager} from '../renderer/AssetManager.ts';

export interface FontProviderDef {
  type: string;
  id?: string;
  file?: string;
  ascent?: number;
  chars?: string[];
}

export interface FontJson {
  providers: FontProviderDef[];
}

export class Font {
  private readonly assets: AssetManager;
  private loadedInfo: {providersCount: number; asciiUrl: string | null} | null = null;

  constructor(assets: AssetManager) {
    this.assets = assets;
  }

  public async loadDefaultFont(): Promise<{providersCount: number; asciiUrl: string | null}> {
    if (this.loadedInfo) return this.loadedInfo;
    try {
      const defJson = await this.assets.fetchJson<FontJson>(
        ResourceLocation.parse('minecraft:default').toAssetUrl('font', '.json'),
      );
      let asciiUrl: string | null = null;
      for (const p of defJson.providers) {
        if (p.type === 'reference' && p.id) {
          const refLoc = ResourceLocation.parse(p.id);
          if (refLoc.path === 'include/default') {
            const incJson = await this.assets.fetchJson<FontJson>(
              refLoc.toAssetUrl('font', '.json'),
            );
            const bmp = incJson.providers.find((sub) => sub.type === 'bitmap' && sub.file);
            if (bmp?.file) {
              asciiUrl = ResourceLocation.parse(bmp.file).toAssetUrl('textures', '');
            }
          }
        }
      }
      this.loadedInfo = {
        providersCount: defJson.providers.length,
        asciiUrl,
      };
      return this.loadedInfo;
    } catch {
      this.loadedInfo = {providersCount: 0, asciiUrl: null};
      return this.loadedInfo;
    }
  }
}
