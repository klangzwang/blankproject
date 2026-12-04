import {Direction, type DirectionName} from '../../../core/Direction.ts';
import {ResourceLocation} from '../../../resources/ResourceLocation.ts';
import type {AssetManager} from '../AssetManager.ts';

export interface ModelFaceJson {
  uv?: [number, number, number, number];
  texture: string;
  cullface?: DirectionName;
  rotation?: number;
  tintindex?: number;
}

export interface ModelElementJson {
  from: [number, number, number];
  to: [number, number, number];
  faces: Partial<Record<DirectionName, ModelFaceJson>>;
}

export interface ModelJson {
  parent?: string;
  textures?: Record<string, string>;
  elements?: ModelElementJson[];
  display?: Record<string, {rotation?: number[]; translation?: number[]; scale?: number[]}>;
}

export interface ResolvedModelFace {
  positions: number[]; // 4 vertices * 3 floats
  uvs: number[]; // 4 vertices * 2 floats
  normal: [number, number, number];
  cullface: Direction | null;
  textureId: string;
  tintIndex: number;
  shade: number;
  isOverlayElement: boolean;
}

export interface ResolvedModel {
  id: ResourceLocation;
  parentChain: string[];
  textures: Record<string, string>;
  faces: ResolvedModelFace[];
  isItemGenerated: boolean;
  isHandheld: boolean;
  layer0Texture?: string;
}

const BUILTIN_CUBE_ELEMENTS: ModelElementJson[] = [
  {
    from: [0, 0, 0],
    to: [16, 16, 16],
    faces: {
      down: {uv: [0, 0, 16, 16], texture: '#down', cullface: 'down'},
      up: {uv: [0, 0, 16, 16], texture: '#up', cullface: 'up'},
      north: {uv: [0, 0, 16, 16], texture: '#north', cullface: 'north'},
      south: {uv: [0, 0, 16, 16], texture: '#south', cullface: 'south'},
      west: {uv: [0, 0, 16, 16], texture: '#west', cullface: 'west'},
      east: {uv: [0, 0, 16, 16], texture: '#east', cullface: 'east'},
    },
  },
];

const FACE_SHADE: Record<DirectionName, number> = {
  up: 1.0,
  north: 0.88,
  south: 0.88,
  east: 0.78,
  west: 0.78,
  down: 0.62,
};

export class ModelResolver {
  private readonly assets: AssetManager;
  private readonly rawCache = new Map<string, Promise<ModelJson>>();
  private readonly resolvedCache = new Map<string, Promise<ResolvedModel>>();

  constructor(assets: AssetManager) {
    this.assets = assets;
  }

  private normalizeModelId(id: ResourceLocation): ResourceLocation {
    if (id.path.startsWith('block/') || id.path.startsWith('item/') || id.path.startsWith('builtin/')) {
      return id;
    }
    return ResourceLocation.fromNamespaceAndPath(id.namespace, `block/${id.path}`);
  }

  public async loadRawModel(modelId: ResourceLocation): Promise<ModelJson> {
    const norm = this.normalizeModelId(modelId);
    const key = norm.toString();
    let cached = this.rawCache.get(key);
    if (!cached) {
      // Built-in vanilla archetypes omitted as JSON files in the resource snapshot
      if (key === 'minecraft:block/cube') {
        cached = Promise.resolve({elements: BUILTIN_CUBE_ELEMENTS});
      } else if (
        key === 'minecraft:item/generated' ||
        key === 'minecraft:item/handheld' ||
        key === 'minecraft:builtin/generated'
      ) {
        cached = Promise.resolve({});
      } else {
        const url = norm.toAssetUrl('models', '.json');
        cached = this.assets.fetchJson<ModelJson>(url);
      }
      this.rawCache.set(key, cached);
    }
    return cached;
  }

  public async resolveModel(
    modelId: ResourceLocation,
    rotX = 0,
    rotY = 0,
  ): Promise<ResolvedModel> {
    const norm = this.normalizeModelId(modelId);
    const cacheKey = `${norm.toString()}|x=${rotX}|y=${rotY}`;
    const existing = this.resolvedCache.get(cacheKey);
    if (existing) return existing;

    const promise = this.resolveModelInternal(norm, rotX, rotY);
    this.resolvedCache.set(cacheKey, promise);
    return promise;
  }

  private async resolveModelInternal(
    normId: ResourceLocation,
    rotX: number,
    rotY: number,
  ): Promise<ResolvedModel> {
    const chain: Array<{id: ResourceLocation; json: ModelJson}> = [];
    const visited = new Set<string>();
    let currentId: ResourceLocation | null = normId;

    while (currentId) {
      const key = currentId.toString();
      if (visited.has(key)) {
        throw new Error(`Cycle detected in model parent hierarchy at ${key}`);
      }
      visited.add(key);
      const json = await this.loadRawModel(currentId);
      chain.push({id: currentId, json});
      currentId = json.parent ? this.normalizeModelId(ResourceLocation.parse(json.parent)) : null;
    }

    // Merge textures & elements from root parent down to child
    const mergedTextures: Record<string, string> = {};
    let elements: ModelElementJson[] = [];
    for (let i = chain.length - 1; i >= 0; i--) {
      const {json} = chain[i];
      if (json.textures) {
        Object.assign(mergedTextures, json.textures);
      }
      if (json.elements && json.elements.length > 0) {
        elements = json.elements;
      }
    }

    const resolveTexVar = (ref: string): string => {
      let cur = ref;
      const seen = new Set<string>();
      while (cur.startsWith('#')) {
        const varName = cur.slice(1);
        if (seen.has(varName)) break;
        seen.add(varName);
        const mapped = mergedTextures[varName];
        if (!mapped) break;
        cur = mapped;
      }
      if (cur.startsWith('#')) return cur;
      return ResourceLocation.parse(cur).toString();
    };

    const resolvedTextures: Record<string, string> = {};
    for (const [k, v] of Object.entries(mergedTextures)) {
      resolvedTextures[k] = resolveTexVar(v);
    }

    const parentIds = chain.map((c) => c.id.toString());
    const isHandheld = parentIds.includes('minecraft:item/handheld');
    const isItemGenerated =
      isHandheld ||
      parentIds.includes('minecraft:item/generated') ||
      parentIds.includes('minecraft:builtin/generated') ||
      normId.path.startsWith('item/');

    const faces: ResolvedModelFace[] = [];
    if (elements.length > 0) {
      elements.forEach((el, elIdx) => {
        const x0 = el.from[0] / 16;
        const y0 = el.from[1] / 16;
        const z0 = el.from[2] / 16;
        const x1 = el.to[0] / 16;
        const y1 = el.to[1] / 16;
        const z1 = el.to[2] / 16;

        for (const [dirStr, faceJson] of Object.entries(el.faces)) {
          if (!faceJson) continue;
          const dirName = dirStr as DirectionName;
          const texResolved = resolveTexVar(faceJson.texture);
          const rawCorners = this.getFaceCorners(dirName, x0, y0, z0, x1, y1, z1);
          const rawNormal = this.getDirectionVector(dirName);

          const uvArr = faceJson.uv ?? this.getDefaultUv(dirName, el.from, el.to);
          const uvs = this.computeFaceUvs(uvArr, faceJson.rotation ?? 0);

          const rotatedPositions: number[] = [];
          for (let i = 0; i < 4; i++) {
            const p = this.rotatePoint(
              rawCorners[i * 3],
              rawCorners[i * 3 + 1],
              rawCorners[i * 3 + 2],
              rotX,
              rotY,
            );
            rotatedPositions.push(p[0], p[1], p[2]);
          }

          const rotNorm = this.rotateVector(rawNormal[0], rawNormal[1], rawNormal[2], rotX, rotY);
          const worldDir = Direction.fromNormal(rotNorm[0], rotNorm[1], rotNorm[2]);

          let cullDir: Direction | null = null;
          if (faceJson.cullface) {
            const cv = this.getDirectionVector(faceJson.cullface);
            const rotCull = this.rotateVector(cv[0], cv[1], cv[2], rotX, rotY);
            cullDir = Direction.fromNormal(rotCull[0], rotCull[1], rotCull[2]);
          }

          faces.push({
            positions: rotatedPositions,
            uvs,
            normal: [rotNorm[0], rotNorm[1], rotNorm[2]],
            cullface: cullDir,
            textureId: texResolved,
            tintIndex: faceJson.tintindex ?? -1,
            shade: FACE_SHADE[worldDir.name],
            isOverlayElement: elIdx > 0,
          });
        }
      });
    }

    return {
      id: normId,
      parentChain: parentIds,
      textures: resolvedTextures,
      faces,
      isItemGenerated,
      isHandheld,
      layer0Texture: resolvedTextures.layer0,
    };
  }

  private getDirectionVector(dir: DirectionName): [number, number, number] {
    switch (dir) {
      case 'down':
        return [0, -1, 0];
      case 'up':
        return [0, 1, 0];
      case 'north':
        return [0, 0, -1];
      case 'south':
        return [0, 0, 1];
      case 'west':
        return [-1, 0, 0];
      case 'east':
        return [1, 0, 0];
    }
  }

  private getFaceCorners(
    dir: DirectionName,
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
  ): number[] {
    // Ordered TL, BL, BR, TR (counter-clockwise facing outward)
    switch (dir) {
      case 'north':
        return [x1, y1, z0, x1, y0, z0, x0, y0, z0, x0, y1, z0];
      case 'south':
        return [x0, y1, z1, x0, y0, z1, x1, y0, z1, x1, y1, z1];
      case 'west':
        return [x0, y1, z0, x0, y0, z0, x0, y0, z1, x0, y1, z1];
      case 'east':
        return [x1, y1, z1, x1, y0, z1, x1, y0, z0, x1, y1, z0];
      case 'up':
        return [x0, y1, z0, x0, y1, z1, x1, y1, z1, x1, y1, z0];
      case 'down':
        return [x0, y0, z1, x0, y0, z0, x1, y0, z0, x1, y0, z1];
    }
  }

  private getDefaultUv(
    dir: DirectionName,
    from: [number, number, number],
    to: [number, number, number],
  ): [number, number, number, number] {
    switch (dir) {
      case 'up':
      case 'down':
        return [from[0], from[2], to[0], to[2]];
      case 'north':
      case 'south':
        return [from[0], 16 - to[1], to[0], 16 - from[1]];
      case 'west':
      case 'east':
        return [from[2], 16 - to[1], to[2], 16 - from[1]];
    }
  }

  private computeFaceUvs(
    uv: [number, number, number, number],
    rotation: number,
  ): number[] {
    const uMin = uv[0] / 16;
    const vTop = 1 - uv[1] / 16;
    const uMax = uv[2] / 16;
    const vBot = 1 - uv[3] / 16;

    const tl: [number, number] = [uMin, vTop];
    const bl: [number, number] = [uMin, vBot];
    const br: [number, number] = [uMax, vBot];
    const tr: [number, number] = [uMax, vTop];

    const steps = (((rotation / 90) % 4) + 4) % 4;
    let corners = [tl, bl, br, tr];
    if (steps === 1) corners = [bl, br, tr, tl];
    else if (steps === 2) corners = [br, tr, tl, bl];
    else if (steps === 3) corners = [tr, tl, bl, br];

    return [
      corners[0][0], corners[0][1],
      corners[1][0], corners[1][1],
      corners[2][0], corners[2][1],
      corners[3][0], corners[3][1],
    ];
  }

  private rotateVector(
    vx: number,
    vy: number,
    vz: number,
    rotXDeg: number,
    rotYDeg: number,
  ): [number, number, number] {
    let x = vx;
    let y = vy;
    let z = vz;

    if (rotXDeg !== 0) {
      const rx = (-rotXDeg * Math.PI) / 180;
      const c = Math.round(Math.cos(rx));
      const s = Math.round(Math.sin(rx));
      const ny = y * c - z * s;
      const nz = y * s + z * c;
      y = ny;
      z = nz;
    }

    if (rotYDeg !== 0) {
      const ry = (-rotYDeg * Math.PI) / 180;
      const c = Math.round(Math.cos(ry));
      const s = Math.round(Math.sin(ry));
      const nx = x * c + z * s;
      const nz = -x * s + z * c;
      x = nx;
      z = nz;
    }

    return [x, y, z];
  }

  private rotatePoint(
    px: number,
    py: number,
    pz: number,
    rotXDeg: number,
    rotYDeg: number,
  ): [number, number, number] {
    if (rotXDeg === 0 && rotYDeg === 0) return [px, py, pz];
    const [rx, ry, rz] = this.rotateVector(px - 0.5, py - 0.5, pz - 0.5, rotXDeg, rotYDeg);
    return [rx + 0.5, ry + 0.5, rz + 0.5];
  }
}
