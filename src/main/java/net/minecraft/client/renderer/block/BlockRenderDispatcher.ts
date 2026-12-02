import * as THREE from 'three';
import type {BlockState} from '../../../world/level/block/state/BlockState.ts';
import type {AssetManager} from '../AssetManager.ts';
import {BlockStateLoader} from './BlockStateLoader.ts';
import {ModelResolver, type ResolvedModel} from './ModelResolver.ts';

export class BlockRenderDispatcher {
  public readonly assets: AssetManager;
  public readonly blockStateLoader: BlockStateLoader;
  public readonly modelResolver: ModelResolver;

  constructor(
    assets: AssetManager,
    blockStateLoader: BlockStateLoader,
    modelResolver: ModelResolver,
  ) {
    this.assets = assets;
    this.blockStateLoader = blockStateLoader;
    this.modelResolver = modelResolver;
  }

  public async resolveBlockModel(
    state: BlockState,
    x = 0,
    y = 0,
    z = 0,
  ): Promise<ResolvedModel> {
    const variant = await this.blockStateLoader.resolveVariant(state, x, y, z);
    return this.modelResolver.resolveModel(variant.model, variant.x, variant.y);
  }

  public async buildSingleBlockGroup(state: BlockState): Promise<THREE.Group> {
    const group = new THREE.Group();
    if (state.isAir()) return group;

    const model = await this.resolveBlockModel(state, 0, 0, 0);
    const buckets = new Map<
      string,
      {
        textureId: string;
        tintColor: number;
        cutout: boolean;
        overlay: boolean;
        positions: number[];
        normals: number[];
        uvs: number[];
        colors: number[];
        indices: number[];
      }
    >();

    for (const face of model.faces) {
      const tintColor = face.tintIndex >= 0 ? state.block.biomeGrassTint : 0xffffff;
      const cutout = state.block.cutout || face.isOverlayElement;
      const key = `${face.textureId}|${tintColor.toString(16)}|${cutout ? 1 : 0}|${
        face.isOverlayElement ? 1 : 0
      }`;

      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = {
          textureId: face.textureId,
          tintColor,
          cutout,
          overlay: face.isOverlayElement,
          positions: [],
          normals: [],
          uvs: [],
          colors: [],
          indices: [],
        };
        buckets.set(key, bucket);
      }

      const baseVert = bucket.positions.length / 3;
      for (let i = 0; i < 4; i++) {
        bucket.positions.push(
          face.positions[i * 3] - 0.5,
          face.positions[i * 3 + 1] - 0.5,
          face.positions[i * 3 + 2] - 0.5,
        );
        bucket.normals.push(face.normal[0], face.normal[1], face.normal[2]);
        bucket.uvs.push(face.uvs[i * 2], face.uvs[i * 2 + 1]);
        bucket.colors.push(face.shade, face.shade, face.shade);
      }
      bucket.indices.push(baseVert, baseVert + 1, baseVert + 2, baseVert, baseVert + 2, baseVert + 3);
    }

    for (const bucket of buckets.values()) {
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.Float32BufferAttribute(bucket.positions, 3));
      geom.setAttribute('normal', new THREE.Float32BufferAttribute(bucket.normals, 3));
      geom.setAttribute('uv', new THREE.Float32BufferAttribute(bucket.uvs, 2));
      geom.setAttribute('color', new THREE.Float32BufferAttribute(bucket.colors, 3));
      geom.setIndex(bucket.indices);

      const mat = await this.assets.getMaterial({
        textureId: bucket.textureId,
        tintColor: bucket.tintColor,
        cutout: bucket.cutout,
        overlay: bucket.overlay,
      });

      const mesh = new THREE.Mesh(geom, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }

    return group;
  }
}
