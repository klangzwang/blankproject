import * as THREE from 'three';
import {ResourceLocation} from '../../../resources/ResourceLocation.ts';
import type {Item} from '../../../world/item/Item.ts';
import type {AssetManager} from '../AssetManager.ts';
import type {BlockRenderDispatcher} from '../block/BlockRenderDispatcher.ts';
import type {ModelResolver} from '../block/ModelResolver.ts';

export class ItemRenderer {
  private readonly assets: AssetManager;
  private readonly modelResolver: ModelResolver;
  private readonly blockDispatcher: BlockRenderDispatcher;
  private readonly itemMeshCache = new Map<string, Promise<THREE.Group>>();

  constructor(
    assets: AssetManager,
    modelResolver: ModelResolver,
    blockDispatcher: BlockRenderDispatcher,
  ) {
    this.assets = assets;
    this.modelResolver = modelResolver;
    this.blockDispatcher = blockDispatcher;
  }

  public async buildItemGroup(item: Item): Promise<THREE.Group> {
    const block = item.getBlock();
    if (block) {
      return this.blockDispatcher.buildSingleBlockGroup(block.defaultBlockState());
    }

    const key = item.id.toString();
    let cached = this.itemMeshCache.get(key);
    if (!cached) {
      cached = this.buildExtrudedItemSprite(item.id);
      this.itemMeshCache.set(key, cached);
    }
    const template = await cached;
    return template.clone(true);
  }

  private async buildExtrudedItemSprite(itemId: ResourceLocation): Promise<THREE.Group> {
    const group = new THREE.Group();
    const modelLoc = ResourceLocation.fromNamespaceAndPath(itemId.namespace, `item/${itemId.path}`);
    const model = await this.modelResolver.resolveModel(modelLoc);
    const layer0 = model.layer0Texture ?? `${itemId.namespace}:item/${itemId.path}`;
    const tex = await this.assets.loadTexture(ResourceLocation.parse(layer0));

    const img = tex.image as HTMLImageElement | undefined;
    if (!img || !img.width || !img.height) {
      const planeMat = await this.assets.getMaterial({
        textureId: layer0,
        tintColor: 0xffffff,
        cutout: true,
        overlay: false,
        metallic: true,
      });
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), planeMat);
      group.add(plane);
      return group;
    }

    const w = img.width;
    const h = img.height;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return group;
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, w, h).data;

    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    const pxW = 1 / w;
    const pxH = 1 / h;
    const halfDepth = 0.5 / w;

    const isOpaque = (px: number, py: number): boolean => {
      if (px < 0 || px >= w || py < 0 || py >= h) return false;
      return data[(py * w + px) * 4 + 3] > 20;
    };

    const pushQuad = (
      p0: [number, number, number],
      p1: [number, number, number],
      p2: [number, number, number],
      p3: [number, number, number],
      n: [number, number, number],
      u0: number,
      v0: number,
      u1: number,
      v1: number,
      shade: number,
    ) => {
      const base = positions.length / 3;
      positions.push(...p0, ...p1, ...p2, ...p3);
      for (let i = 0; i < 4; i++) {
        normals.push(...n);
        colors.push(shade, shade, shade);
      }
      uvs.push(u0, v1, u0, v0, u1, v0, u1, v1);
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    };

    // Front (+Z) and Back (-Z) full sprite planes with cutout alphaTest, plus crisp extruded edges
    pushQuad(
      [-0.5, 0.5, halfDepth],
      [-0.5, -0.5, halfDepth],
      [0.5, -0.5, halfDepth],
      [0.5, 0.5, halfDepth],
      [0, 0, 1],
      0,
      0,
      1,
      1,
      1.0,
    );
    pushQuad(
      [0.5, 0.5, -halfDepth],
      [0.5, -0.5, -halfDepth],
      [-0.5, -0.5, -halfDepth],
      [-0.5, 0.5, -halfDepth],
      [0, 0, -1],
      1,
      0,
      0,
      1,
      0.85,
    );

    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        if (!isOpaque(px, py)) continue;
        const x0 = px * pxW - 0.5;
        const x1 = (px + 1) * pxW - 0.5;
        const y1 = 0.5 - py * pxH;
        const y0 = 0.5 - (py + 1) * pxH;

        const u0 = (px + 0.1) / w;
        const u1 = (px + 0.9) / w;
        const v0 = 1 - (py + 0.9) / h;
        const v1 = 1 - (py + 0.1) / h;

        if (!isOpaque(px - 1, py)) {
          pushQuad(
            [x0, y1, -halfDepth],
            [x0, y0, -halfDepth],
            [x0, y0, halfDepth],
            [x0, y1, halfDepth],
            [-1, 0, 0],
            u0,
            v0,
            u1,
            v1,
            0.78,
          );
        }
        if (!isOpaque(px + 1, py)) {
          pushQuad(
            [x1, y1, halfDepth],
            [x1, y0, halfDepth],
            [x1, y0, -halfDepth],
            [x1, y1, -halfDepth],
            [1, 0, 0],
            u0,
            v0,
            u1,
            v1,
            0.78,
          );
        }
        if (!isOpaque(px, py - 1)) {
          pushQuad(
            [x0, y1, -halfDepth],
            [x0, y1, halfDepth],
            [x1, y1, halfDepth],
            [x1, y1, -halfDepth],
            [0, 1, 0],
            u0,
            v0,
            u1,
            v1,
            0.96,
          );
        }
        if (!isOpaque(px, py + 1)) {
          pushQuad(
            [x0, y0, halfDepth],
            [x0, y0, -halfDepth],
            [x1, y0, -halfDepth],
            [x1, y0, halfDepth],
            [0, -1, 0],
            u0,
            v0,
            u1,
            v1,
            0.66,
          );
        }
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geom.setIndex(indices);

    const mat = await this.assets.getMaterial({
      textureId: layer0,
      tintColor: 0xffffff,
      cutout: true,
      overlay: false,
      metallic: itemId.path.startsWith('iron_'),
    });

    const mesh = new THREE.Mesh(geom, mat);
    if (model.isHandheld) {
      mesh.rotation.z = Math.PI * 0.05;
    }
    group.add(mesh);
    return group;
  }
}
