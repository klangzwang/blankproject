import * as THREE from 'three';
import {BlockPos} from '../../core/BlockPos.ts';
import type {Item} from '../../world/item/Item.ts';
import {Blocks} from '../../world/level/block/Blocks.ts';
import type {BlockState} from '../../world/level/block/state/BlockState.ts';
import {LevelChunk} from '../../world/level/chunk/LevelChunk.ts';
import type {Level} from '../../world/level/Level.ts';
import type {BlockHitResult} from '../../world/phys/BlockHitResult.ts';
import {HitResultType} from '../../world/phys/HitResult.ts';
import type {AssetManager} from './AssetManager.ts';
import type {BlockRenderDispatcher} from './block/BlockRenderDispatcher.ts';
import type {ItemRenderer} from './entity/ItemRenderer.ts';

export type TimeOfDay = 'day' | 'sunset';

export class LevelRenderer {
  public readonly scene: THREE.Scene;
  private readonly assets: AssetManager;
  private readonly blockDispatcher: BlockRenderDispatcher;
  private readonly itemRenderer: ItemRenderer;

  private readonly worldGroup = new THREE.Group();
  private readonly chunkGroups = new Map<string, THREE.Group>();
  private readonly rebuildingChunks = new Set<string>();

  private readonly sunLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly sunMesh: THREE.Mesh;
  private readonly cloudGroup = new THREE.Group();
  private readonly targetOutline: THREE.LineSegments;

  private readonly thumbnailCache = new Map<string, string>();
  private readonly thumbnailPromises = new Map<string, Promise<string>>();
  private previewTarget: THREE.WebGLRenderTarget | null = null;
  private thumbTarget: THREE.WebGLRenderTarget | null = null;
  private avatarTarget: THREE.WebGLRenderTarget | null = null;

  private timeOfDay: TimeOfDay = 'day';

  constructor(
    assets: AssetManager,
    blockDispatcher: BlockRenderDispatcher,
    itemRenderer: ItemRenderer,
    isSoftwareGl: boolean,
  ) {
    this.assets = assets;
    this.blockDispatcher = blockDispatcher;
    this.itemRenderer = itemRenderer;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x88b8ff);
    this.scene.fog = new THREE.Fog(0x88b8ff, 28, 76);
    this.scene.add(this.worldGroup);

    // Warm key sunlight + cool sky/ground hemisphere fill
    this.sunLight = new THREE.DirectionalLight(0xfff4de, 1.55);
    this.sunLight.position.set(28, 44, 22);
    this.sunLight.castShadow = !isSoftwareGl;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 110;
    const d = 32;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    this.hemiLight = new THREE.HemisphereLight(0xc4e2ff, 0x5c4f3d, 0.9);
    this.scene.add(this.hemiLight);

    // Minecraft square sun & cloud deck
    const sunGeom = new THREE.PlaneGeometry(7, 7);
    const sunMat = new THREE.MeshBasicMaterial({
      color: 0xfff5c0,
      side: THREE.DoubleSide,
      fog: false,
    });
    this.sunMesh = new THREE.Mesh(sunGeom, sunMat);
    this.sunMesh.position.set(42, 66, 33);
    this.sunMesh.lookAt(0, 5, 0);
    this.scene.add(this.sunMesh);

    this.buildClouds();
    this.scene.add(this.cloudGroup);

    // Block selection outline
    const boxGeom = new THREE.BoxGeometry(1.004, 1.004, 1.004);
    const edges = new THREE.EdgesGeometry(boxGeom);
    boxGeom.dispose();
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x111111,
      transparent: true,
      opacity: 0.72,
    });
    this.targetOutline = new THREE.LineSegments(edges, lineMat);
    this.targetOutline.visible = false;
    this.scene.add(this.targetOutline);
  }

  private buildClouds(): void {
    const cloudMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
      fog: true,
    });
    const layout = [
      [-22, 0, -18, 10, 4],
      [-6, 0, -24, 14, 6],
      [14, 0, -12, 8, 5],
      [-18, 0, 12, 12, 5],
      [8, 0, 18, 15, 6],
      [24, 0, 4, 9, 4],
    ];
    for (const [cx, cy, cz, w, d] of layout) {
      const g = new THREE.BoxGeometry(w, 1.1, d);
      const m = new THREE.Mesh(g, cloudMat);
      m.position.set(cx, 38 + cy, cz);
      this.cloudGroup.add(m);
    }
  }

  public setTimeOfDay(mode: TimeOfDay): void {
    this.timeOfDay = mode;
    if (mode === 'day') {
      const sky = new THREE.Color(0x88b8ff);
      this.scene.background = sky;
      this.scene.fog = new THREE.Fog(0x88b8ff, 28, 76);
      this.sunLight.color.setHex(0xfff4de);
      this.sunLight.intensity = 1.55;
      this.sunLight.position.set(28, 44, 22);
      this.sunMesh.position.set(42, 66, 33);
      (this.sunMesh.material as THREE.MeshBasicMaterial).color.setHex(0xfff5c0);
      this.hemiLight.color.setHex(0xc4e2ff);
      this.hemiLight.groundColor.setHex(0x5c4f3d);
      this.hemiLight.intensity = 0.9;
    } else {
      const sky = new THREE.Color(0xd98057);
      this.scene.background = sky;
      this.scene.fog = new THREE.Fog(0xd98057, 24, 68);
      this.sunLight.color.setHex(0xffae63);
      this.sunLight.intensity = 1.35;
      this.sunLight.position.set(-36, 18, -20);
      this.sunMesh.position.set(-54, 26, -30);
      (this.sunMesh.material as THREE.MeshBasicMaterial).color.setHex(0xffc978);
      this.hemiLight.color.setHex(0xffb58a);
      this.hemiLight.groundColor.setHex(0x3b2d38);
      this.hemiLight.intensity = 0.75;
    }
    this.sunMesh.lookAt(0, 5, 0);
  }

  public getTimeOfDay(): TimeOfDay {
    return this.timeOfDay;
  }

  public updateAtmosphere(elapsedTime: number): void {
    this.cloudGroup.position.x = ((elapsedTime * 0.45) % 64) - 32;
  }

  public updateTargetOutline(hit: BlockHitResult | null, level: Level): void {
    if (!hit || hit.getType() !== HitResultType.BLOCK) {
      this.targetOutline.visible = false;
      return;
    }
    const pos = hit.getBlockPos();
    const state = level.getBlockState(pos);
    if (state.isAir()) {
      this.targetOutline.visible = false;
      return;
    }
    const h = state.block.blockHeight;
    this.targetOutline.scale.set(1, h, 1);
    this.targetOutline.position.set(pos.x + 0.5, pos.y + h * 0.5, pos.z + 0.5);
    this.targetOutline.visible = true;
  }

  public async rebuildDirtyChunks(level: Level): Promise<void> {
    const dirtyChunks = level.getChunks().filter((c) => c.isDirty());
    await Promise.all(dirtyChunks.map((c) => this.rebuildChunk(level, c)));
  }

  public async rebuildChunk(level: Level, chunk: LevelChunk): Promise<void> {
    const key = chunk.pos.key();
    if (this.rebuildingChunks.has(key)) return;
    this.rebuildingChunks.add(key);

    try {
      // Clear dirty immediately so edits made during async await re-mark dirty properly
      chunk.clearDirty();

      const minX = chunk.pos.getMinBlockX();
      const minZ = chunk.pos.getMinBlockZ();
      const air = Blocks.AIR.defaultBlockState();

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

      const faceTasks: Array<Promise<void>> = [];

      for (let y = 0; y < LevelChunk.HEIGHT; y++) {
        for (let lz = 0; lz < LevelChunk.WIDTH; lz++) {
          for (let lx = 0; lx < LevelChunk.WIDTH; lx++) {
            const state = chunk.getBlockState(lx, y, lz);
            if (state === air || state.isAir()) continue;

            const wx = minX + lx;
            const wz = minZ + lz;
            const pos = new BlockPos(wx, y, wz);

            faceTasks.push(
              this.blockDispatcher.resolveBlockModel(state, wx, y, wz).then((model) => {
                for (const face of model.faces) {
                  if (face.cullface) {
                    const neighborPos = pos.relative(face.cullface);
                    const neighborState = level.getBlockState(neighborPos);
                    if (neighborState.canOcclude()) {
                      continue;
                    }
                  }

                  const tintColor = face.tintIndex >= 0 ? state.block.biomeGrassTint : 0xffffff;
                  const cutout = state.block.cutout || face.isOverlayElement;
                  const matKey = `${face.textureId}|${tintColor.toString(16)}|${
                    cutout ? 1 : 0
                  }|${face.isOverlayElement ? 1 : 0}`;

                  let bucket = buckets.get(matKey);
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
                    buckets.set(matKey, bucket);
                  }

                  const baseVert = bucket.positions.length / 3;
                  for (let i = 0; i < 4; i++) {
                    bucket.positions.push(
                      wx + face.positions[i * 3],
                      y + face.positions[i * 3 + 1],
                      wz + face.positions[i * 3 + 2],
                    );
                    bucket.normals.push(face.normal[0], face.normal[1], face.normal[2]);
                    bucket.uvs.push(face.uvs[i * 2], face.uvs[i * 2 + 1]);
                    bucket.colors.push(face.shade, face.shade, face.shade);
                  }
                  bucket.indices.push(
                    baseVert,
                    baseVert + 1,
                    baseVert + 2,
                    baseVert,
                    baseVert + 2,
                    baseVert + 3,
                  );
                }
              }),
            );
          }
        }
      }

      await Promise.all(faceTasks);

      const nextGroup = new THREE.Group();
      nextGroup.name = `chunk_${key}`;

      for (const bucket of buckets.values()) {
        if (bucket.indices.length === 0) continue;
        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.Float32BufferAttribute(bucket.positions, 3));
        geom.setAttribute('normal', new THREE.Float32BufferAttribute(bucket.normals, 3));
        geom.setAttribute('uv', new THREE.Float32BufferAttribute(bucket.uvs, 2));
        geom.setAttribute('color', new THREE.Float32BufferAttribute(bucket.colors, 3));
        geom.setIndex(bucket.indices);
        geom.computeBoundingSphere();

        const mat = await this.assets.getMaterial({
          textureId: bucket.textureId,
          tintColor: bucket.tintColor,
          cutout: bucket.cutout,
          overlay: bucket.overlay,
        });

        const mesh = new THREE.Mesh(geom, mat);
        mesh.castShadow = !bucket.cutout;
        mesh.receiveShadow = true;
        nextGroup.add(mesh);
      }

      const prevGroup = this.chunkGroups.get(key);
      if (prevGroup) {
        this.worldGroup.remove(prevGroup);
        this.disposeGroupGeometries(prevGroup);
      }

      this.chunkGroups.set(key, nextGroup);
      this.worldGroup.add(nextGroup);
    } finally {
      this.rebuildingChunks.delete(key);
    }
  }

  public async renderBlockThumbnail(
    renderer: THREE.WebGLRenderer,
    state: BlockState,
  ): Promise<string> {
    const key = state.toString();
    const cached = this.thumbnailCache.get(key);
    if (cached) return cached;

    let pending = this.thumbnailPromises.get(key);
    if (!pending) {
      pending = (async () => {
        const size = 64;
        if (!this.thumbTarget) {
          this.thumbTarget = new THREE.WebGLRenderTarget(size, size, {
            minFilter: THREE.NearestFilter,
            magFilter: THREE.NearestFilter,
            format: THREE.RGBAFormat,
          });
        }
        const previewScene = new THREE.Scene();
        previewScene.environment = this.scene.environment;
        previewScene.add(new THREE.AmbientLight(0xffffff, 0.9));
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
        keyLight.position.set(3, 5, 4);
        previewScene.add(keyLight);

        const blockGroup = await this.blockDispatcher.buildSingleBlockGroup(state);
        previewScene.add(blockGroup);

        const cam = new THREE.OrthographicCamera(-0.88, 0.88, 0.88, -0.88, 0.1, 20);
        // Classic Minecraft GUI isometric projection (30 deg pitch, 225 deg yaw)
        cam.position.set(2.2, 1.85, 2.2);
        cam.lookAt(0, 0, 0);

        const prevTarget = renderer.getRenderTarget();
        const prevClearAlpha = renderer.getClearAlpha();
        const prevClearColor = new THREE.Color();
        renderer.getClearColor(prevClearColor);

        renderer.setRenderTarget(this.thumbTarget);
        renderer.setClearColor(0x000000, 0);
        renderer.clear(true, true, true);
        renderer.render(previewScene, cam);

        const pixels = new Uint8Array(size * size * 4);
        renderer.readRenderTargetPixels(this.thumbTarget, 0, 0, size, size, pixels);

        renderer.setRenderTarget(prevTarget);
        renderer.setClearColor(prevClearColor, prevClearAlpha);

        this.disposeGroupGeometries(blockGroup);

        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return '';
        const imgData = ctx.createImageData(size, size);
        // Flip Y from WebGL bottom-up pixels to 2D canvas top-down
        for (let y = 0; y < size; y++) {
          const srcRow = (size - 1 - y) * size * 4;
          const dstRow = y * size * 4;
          for (let x = 0; x < size * 4; x++) {
            imgData.data[dstRow + x] = pixels[srcRow + x];
          }
        }
        ctx.putImageData(imgData, 0, 0);
        const url = canvas.toDataURL('image/png');
        this.thumbnailCache.set(key, url);
        return url;
      })();
      this.thumbnailPromises.set(key, pending);
    }
    return pending;
  }

  public async renderInspectorPreview(
    renderer: THREE.WebGLRenderer,
    canvas: HTMLCanvasElement,
    options: {item?: Item | null; blockState?: BlockState | null; yaw: number; pitch: number},
  ): Promise<void> {
    const size = 224;
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
    }

    if (!this.previewTarget) {
      this.previewTarget = new THREE.WebGLRenderTarget(size, size, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        format: THREE.RGBAFormat,
      });
    }

    const previewScene = new THREE.Scene();
    previewScene.environment = this.scene.environment;
    previewScene.add(new THREE.HemisphereLight(0xdbeafe, 0x334155, 1.0));
    const key = new THREE.DirectionalLight(0xfff4de, 1.55);
    key.position.set(3, 5, 4);
    previewScene.add(key);
    const rim = new THREE.DirectionalLight(0x93c5fd, 0.55);
    rim.position.set(-4, 2, -3);
    previewScene.add(rim);

    let subject: THREE.Group;
    if (options.blockState && !options.blockState.isAir()) {
      subject = await this.blockDispatcher.buildSingleBlockGroup(options.blockState);
    } else if (options.item) {
      subject = await this.itemRenderer.buildItemGroup(options.item);
    } else {
      subject = new THREE.Group();
    }

    subject.rotation.y = options.yaw;
    subject.rotation.x = options.pitch;
    previewScene.add(subject);

    const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 20);
    cam.position.set(0, 0.15, 2.55);
    cam.lookAt(0, 0, 0);

    const prevTarget = renderer.getRenderTarget();
    const prevClearAlpha = renderer.getClearAlpha();
    const prevClearColor = new THREE.Color();
    renderer.getClearColor(prevClearColor);

    renderer.setRenderTarget(this.previewTarget);
    renderer.setClearColor(0x0d1017, 0);
    renderer.clear(true, true, true);
    renderer.render(previewScene, cam);

    const pixels = new Uint8Array(size * size * 4);
    renderer.readRenderTargetPixels(this.previewTarget, 0, 0, size, size, pixels);

    renderer.setRenderTarget(prevTarget);
    renderer.setClearColor(prevClearColor, prevClearAlpha);

    if (options.blockState) {
      this.disposeGroupGeometries(subject);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      const srcRow = (size - 1 - y) * size * 4;
      const dstRow = y * size * 4;
      for (let x = 0; x < size * 4; x++) {
        imgData.data[dstRow + x] = pixels[srcRow + x];
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  public async renderPlayerInventoryAvatar(
    renderer: THREE.WebGLRenderer,
    canvas: HTMLCanvasElement,
    options: {
      lookX: number;
      lookY: number;
      helmet: boolean;
      chestplate: boolean;
      leggings: boolean;
      boots: boolean;
      heldItem: Item | null;
    },
  ): Promise<void> {
    const w = 153;
    const h = 210;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    if (!this.avatarTarget) {
      this.avatarTarget = new THREE.WebGLRenderTarget(w, h, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        format: THREE.RGBAFormat,
      });
    }

    const previewScene = new THREE.Scene();
    previewScene.environment = this.scene.environment;
    previewScene.add(new THREE.HemisphereLight(0xe2e8f0, 0x334155, 1.15));
    const key = new THREE.DirectionalLight(0xfff4de, 1.45);
    key.position.set(2.5, 4, 4);
    previewScene.add(key);

    const disposables: Array<THREE.BufferGeometry | THREE.Material> = [];
    const makePart = (
      sx: number,
      sy: number,
      sz: number,
      color: number,
      roughness = 0.85,
      metalness = 0.05,
    ): THREE.Mesh => {
      const g = new THREE.BoxGeometry(sx, sy, sz);
      const m = new THREE.MeshStandardMaterial({color, roughness, metalness});
      disposables.push(g, m);
      return new THREE.Mesh(g, m);
    };

    const character = new THREE.Group();
    const clampedX = Math.max(-1, Math.min(1, options.lookX));
    const clampedY = Math.max(-1, Math.min(1, options.lookY));
    character.rotation.y = clampedX * 0.42;
    character.rotation.x = -clampedY * 0.14;

    // Legs (0.75 units tall)
    const legL = makePart(0.24, 0.72, 0.24, 0x2d3b75);
    legL.position.set(-0.125, -0.58, 0);
    const legR = makePart(0.24, 0.72, 0.24, 0x2d3b75);
    legR.position.set(0.125, -0.58, 0);
    character.add(legL, legR);

    // Torso (0.72 units tall)
    const torso = makePart(0.5, 0.72, 0.25, 0x1e8896);
    torso.position.set(0, 0.14, 0);
    character.add(torso);

    // Arms
    const armL = makePart(0.22, 0.7, 0.22, 0xc99375);
    armL.position.set(-0.37, 0.14, 0);
    armL.rotation.z = 0.05;
    const armR = makePart(0.22, 0.7, 0.22, 0xc99375);
    armR.position.set(0.37, 0.14, 0);
    armR.rotation.z = -0.05;
    character.add(armL, armR);

    // Head group tracking cursor more strongly
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.75, 0);
    headGroup.rotation.y = clampedX * 0.48;
    headGroup.rotation.x = -clampedY * 0.32;

    const head = makePart(0.48, 0.48, 0.48, 0xc99375);
    const hair = makePart(0.5, 0.15, 0.5, 0x452d1d);
    hair.position.set(0, 0.19, 0);
    const eyeL = makePart(0.08, 0.06, 0.03, 0x2e2a66);
    eyeL.position.set(-0.11, 0.01, 0.24);
    const eyeR = makePart(0.08, 0.06, 0.03, 0x2e2a66);
    eyeR.position.set(0.11, 0.01, 0.24);
    headGroup.add(head, hair, eyeL, eyeR);

    // Equipped Iron Armor overlays
    if (options.helmet) {
      const helm = makePart(0.54, 0.38, 0.54, 0xcbd5e1, 0.32, 0.72);
      helm.position.set(0, 0.09, 0);
      headGroup.add(helm);
    }
    if (options.chestplate) {
      const chest = makePart(0.56, 0.74, 0.31, 0xcbd5e1, 0.32, 0.72);
      chest.position.set(0, 0.14, 0);
      const shoulderL = makePart(0.26, 0.28, 0.26, 0xcbd5e1, 0.32, 0.72);
      shoulderL.position.set(-0.37, 0.35, 0);
      const shoulderR = makePart(0.26, 0.28, 0.26, 0xcbd5e1, 0.32, 0.72);
      shoulderR.position.set(0.37, 0.35, 0);
      character.add(chest, shoulderL, shoulderR);
    }
    if (options.leggings) {
      const greaveL = makePart(0.28, 0.48, 0.28, 0xcbd5e1, 0.32, 0.72);
      greaveL.position.set(-0.125, -0.44, 0);
      const greaveR = makePart(0.28, 0.48, 0.28, 0xcbd5e1, 0.32, 0.72);
      greaveR.position.set(0.125, -0.44, 0);
      character.add(greaveL, greaveR);
    }
    if (options.boots) {
      const bootL = makePart(0.29, 0.24, 0.31, 0x94a3b8, 0.35, 0.68);
      bootL.position.set(-0.125, -0.83, 0.01);
      const bootR = makePart(0.29, 0.24, 0.31, 0x94a3b8, 0.35, 0.68);
      bootR.position.set(0.125, -0.83, 0.01);
      character.add(bootL, bootR);
    }

    if (options.heldItem) {
      const heldMesh = await this.itemRenderer.buildItemGroup(options.heldItem);
      heldMesh.scale.setScalar(0.35);
      heldMesh.position.set(0.42, -0.18, 0.26);
      heldMesh.rotation.set(0.25, -0.6, 0.1);
      character.add(heldMesh);
      if (options.heldItem.getBlock()) {
        this.disposeGroupGeometries(heldMesh);
      }
    }

    character.add(headGroup);
    character.position.y = -0.02;
    previewScene.add(character);

    const cam = new THREE.PerspectiveCamera(34, w / h, 0.1, 20);
    cam.position.set(0, 0.05, 3.35);
    cam.lookAt(0, 0.02, 0);

    const prevTarget = renderer.getRenderTarget();
    const prevClearAlpha = renderer.getClearAlpha();
    const prevClearColor = new THREE.Color();
    renderer.getClearColor(prevClearColor);

    renderer.setRenderTarget(this.avatarTarget);
    renderer.setClearColor(0x000000, 1);
    renderer.clear(true, true, true);
    renderer.render(previewScene, cam);

    const pixels = new Uint8Array(w * h * 4);
    renderer.readRenderTargetPixels(this.avatarTarget, 0, 0, w, h, pixels);

    renderer.setRenderTarget(prevTarget);
    renderer.setClearColor(prevClearColor, prevClearAlpha);

    for (const d of disposables) {
      d.dispose();
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const srcRow = (h - 1 - y) * w * 4;
      const dstRow = y * w * 4;
      for (let x = 0; x < w * 4; x++) {
        imgData.data[dstRow + x] = pixels[srcRow + x];
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  private disposeGroupGeometries(group: THREE.Group): void {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
      }
    });
  }

  public dispose(): void {
    for (const g of this.chunkGroups.values()) {
      this.worldGroup.remove(g);
      this.disposeGroupGeometries(g);
    }
    this.chunkGroups.clear();

    this.cloudGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        (obj.material as THREE.Material).dispose();
      }
    });
    this.sunMesh.geometry.dispose();
    (this.sunMesh.material as THREE.Material).dispose();
    this.targetOutline.geometry.dispose();
    (this.targetOutline.material as THREE.Material).dispose();

    this.thumbTarget?.dispose();
    this.previewTarget?.dispose();
    this.avatarTarget?.dispose();
  }
}
