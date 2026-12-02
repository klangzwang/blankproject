import * as THREE from 'three';
import {Axis} from '../core/Direction.ts';
import {Player} from '../world/entity/player/Player.ts';
import {ClickType} from '../world/inventory/AbstractContainerMenu.ts';
import type {InventorySlotMeta} from '../world/inventory/InventoryMenu.ts';
import type {Item} from '../world/item/Item.ts';
import {ItemStack} from '../world/item/ItemStack.ts';
import {Items} from '../world/item/Items.ts';
import {Blocks} from '../world/level/block/Blocks.ts';
import type {BlockState} from '../world/level/block/state/BlockState.ts';
import {BlockStateProperties} from '../world/level/block/state/properties/BlockStateProperties.ts';
import type {BlockHitResult} from '../world/phys/BlockHitResult.ts';
import {HitResultType} from '../world/phys/HitResult.ts';
import {Vec3} from '../world/phys/Vec3.ts';
import {Font} from './gui/Font.ts';
import {ClientLevel} from './multiplayer/ClientLevel.ts';
import {AssetManager, type AssetAuditReport} from './renderer/AssetManager.ts';
import {BlockRenderDispatcher} from './renderer/block/BlockRenderDispatcher.ts';
import {BlockStateLoader} from './renderer/block/BlockStateLoader.ts';
import {ModelResolver} from './renderer/block/ModelResolver.ts';
import {ItemRenderer} from './renderer/entity/ItemRenderer.ts';
import {GameRenderer, type CameraMode} from './renderer/GameRenderer.ts';
import {LevelRenderer, type TimeOfDay} from './renderer/LevelRenderer.ts';

export interface HotbarSlotSnapshot {
  index: number;
  item: Item | null;
  itemId: string;
  displayName: string;
  count: number;
  iconUrl: string;
  isBlock: boolean;
  customVariantKey: string;
}

export interface ItemStackSnapshot {
  item: Item | null;
  itemId: string;
  displayName: string;
  count: number;
  iconUrl: string;
  isBlock: boolean;
  customVariantKey: string;
}

export interface InventoryMenuSlotSnapshot extends ItemStackSnapshot {
  slotIndex: number;
  kind: InventorySlotMeta['kind'];
  armorKind?: InventorySlotMeta['armorKind'];
  x: number;
  y: number;
}

export interface ClientSnapshot {
  ready: boolean;
  pointerLocked: boolean;
  inventoryOpen: boolean;
  cameraMode: CameraMode;
  timeOfDay: TimeOfDay;
  contextLost: boolean;
  selectedSlot: number;
  heldDisplayName: string;
  hotbar: HotbarSlotSnapshot[];
  inventorySlots: InventoryMenuSlotSnapshot[];
  carriedItem: ItemStackSnapshot | null;
  playerPos: {x: number; y: number; z: number};
  health: number;
  food: number;
  armor: number;
  experienceLevel: number;
  experienceProgress: number;
  targetBlock: {
    id: string;
    displayName: string;
    variantKey: string;
    pos: {x: number; y: number; z: number};
    face: string;
  } | null;
  audit: AssetAuditReport;
}

export class Minecraft {
  public readonly level: ClientLevel;
  public readonly player: Player;
  public readonly assets: AssetManager;
  public readonly blockStateLoader: BlockStateLoader;
  public readonly modelResolver: ModelResolver;
  public readonly blockDispatcher: BlockRenderDispatcher;
  public readonly itemRenderer: ItemRenderer;
  public readonly levelRenderer: LevelRenderer;
  public readonly gameRenderer: GameRenderer;
  public readonly font: Font;

  private readonly container: HTMLElement;
  private readonly keysDown = new Set<string>();
  private readonly listeners = new Set<(snap: ClientSnapshot) => void>();
  private readonly blockThumbUrls = new Map<string, string>();
  private readonly _rayDir = new THREE.Vector3();

  private currentHit: BlockHitResult | null = null;
  private pointerLocked = false;
  private inventoryOpen = false;
  private ready = false;
  private disposed = false;
  private frameHandle = 0;
  private lastTime = performance.now();
  private lastUiEmit = 0;
  private elapsed = 0;

  constructor(container: HTMLElement) {
    this.container = container;
    this.level = new ClientLevel();
    this.player = new Player();
    this.assets = new AssetManager();
    this.blockStateLoader = new BlockStateLoader(this.assets);
    this.modelResolver = new ModelResolver(this.assets);
    this.blockDispatcher = new BlockRenderDispatcher(
      this.assets,
      this.blockStateLoader,
      this.modelResolver,
    );
    this.itemRenderer = new ItemRenderer(
      this.assets,
      this.modelResolver,
      this.blockDispatcher,
    );
    this.font = new Font(this.assets);

    const probeIsSw = (() => {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.levelRenderer = new LevelRenderer(
      this.assets,
      this.blockDispatcher,
      this.itemRenderer,
      probeIsSw,
    );
    this.gameRenderer = new GameRenderer(
      container,
      this.levelRenderer,
      this.itemRenderer,
      () => this.emitSnapshot(true),
    );
    this.assets.setMaxAnisotropy(this.gameRenderer.renderer.capabilities.getMaxAnisotropy());

    this.bindEvents();
  }

  public subscribe(listener: (snap: ClientSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => this.listeners.delete(listener);
  }

  public async start(): Promise<void> {
    await Promise.all([
      this.assets.getManifest(),
      this.font.loadDefaultFont(),
      this.levelRenderer.rebuildDirtyChunks(this.level),
    ]);

    // Pre-generate crisp isometric thumbnails for all registered BlockItems via shared ModelResolver
    const thumbJobs: Array<Promise<void>> = [];
    for (const item of Items.getAllRegistered()) {
      const block = item.getBlock();
      if (block) {
        const state = block.defaultBlockState();
        thumbJobs.push(
          this.levelRenderer
            .renderBlockThumbnail(this.gameRenderer.renderer, state)
            .then((url) => {
              this.blockThumbUrls.set(state.toString(), url);
            }),
        );
      }
    }
    await Promise.all(thumbJobs);
    await this.gameRenderer.updateHeldItem(this.player.inventory.getSelected());

    if (this.disposed) return;
    this.ready = true;
    this.emitSnapshot(true);
    this.lastTime = performance.now();
    this.scheduleNextFrame();
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.gameRenderer.isSoftwareGl) {
      const gl = this.gameRenderer.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          this.frameHandle = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameHandle = window.setTimeout(this.tick, 80);
        }
      };
      this.frameHandle = window.setTimeout(poll, 5);
    } else {
      this.frameHandle = requestAnimationFrame(this.tick);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsed += dt;

    if (this.gameRenderer.getCameraMode() === 'first-person') {
      const activeMovement = !this.inventoryOpen;
      const forward = activeMovement
        ? (this.keysDown.has('KeyW') ? 1 : 0) - (this.keysDown.has('KeyS') ? 1 : 0)
        : 0;
      const strafe = activeMovement
        ? (this.keysDown.has('KeyD') ? 1 : 0) - (this.keysDown.has('KeyA') ? 1 : 0)
        : 0;
      const jump = activeMovement && this.keysDown.has('Space');
      const sprint =
        activeMovement && (this.keysDown.has('ShiftLeft') || this.keysDown.has('ShiftRight'));

      this.player.updatePhysics(this.level, dt, {forward, strafe, jump, sprint});
      this.currentHit = this.level.clip(
        this.player.getEyePosition(),
        this.player.getLookVector(),
        6.5,
      );
    } else {
      this.gameRenderer.camera.getWorldDirection(this._rayDir);
      const camPos = this.gameRenderer.camera.position;
      this.currentHit = this.level.clip(
        new Vec3(camPos.x, camPos.y, camPos.z),
        new Vec3(this._rayDir.x, this._rayDir.y, this._rayDir.z),
        24.0,
      );
    }

    this.levelRenderer.updateAtmosphere(this.elapsed);
    this.levelRenderer.updateTargetOutline(this.currentHit, this.level);
    this.gameRenderer.renderFrame(this.levelRenderer, this.player);

    if (now - this.lastUiEmit > 90) {
      this.emitSnapshot(false);
    }

    this.scheduleNextFrame();
  };

  public requestPointerLock(): void {
    if (this.gameRenderer.getCameraMode() !== 'first-person') return;
    const el = this.gameRenderer.renderer.domElement;
    if (document.pointerLockElement !== el && el.requestPointerLock) {
      el.requestPointerLock();
    }
  }

  public exitPointerLock(): void {
    if (document.pointerLockElement === this.gameRenderer.renderer.domElement) {
      document.exitPointerLock();
    }
  }

  public setCameraMode(mode: CameraMode): void {
    this.gameRenderer.setCameraMode(mode, this.player);
    this.emitSnapshot(true);
  }

  public toggleCameraMode(): void {
    const next: CameraMode =
      this.gameRenderer.getCameraMode() === 'first-person' ? 'orbit' : 'first-person';
    this.setCameraMode(next);
  }

  public setTimeOfDay(mode: TimeOfDay): void {
    this.levelRenderer.setTimeOfDay(mode);
    this.emitSnapshot(true);
  }

  public toggleTimeOfDay(): void {
    const next: TimeOfDay = this.levelRenderer.getTimeOfDay() === 'day' ? 'sunset' : 'day';
    this.setTimeOfDay(next);
  }

  public resetWorldAndPlayer(): void {
    this.level.resetDemoWorld();
    this.player.resetSpawn();
    void this.levelRenderer.rebuildDirtyChunks(this.level);
    if (this.gameRenderer.getCameraMode() === 'first-person') {
      this.gameRenderer.syncFirstPersonCamera(this.player);
    }
    this.emitSnapshot(true);
  }

  public selectHotbarSlot(slot: number): void {
    this.player.inventory.selectSlot(slot);
    void this.gameRenderer.updateHeldItem(this.player.inventory.getSelected());
    this.emitSnapshot(true);
  }

  public async equipItemToActiveSlot(item: Item, customState?: BlockState): Promise<void> {
    const count = item.maxStackSize > 1 ? 64 : 1;
    this.player.inventory.setSlot(
      this.player.inventory.selected,
      new ItemStack(item, count, customState),
    );
    if (customState) {
      const url = await this.levelRenderer.renderBlockThumbnail(
        this.gameRenderer.renderer,
        customState,
      );
      this.blockThumbUrls.set(customState.toString(), url);
    }
    await this.gameRenderer.updateHeldItem(this.player.inventory.getSelected());
    this.emitSnapshot(true);
  }

  public setInventoryOpen(open: boolean): void {
    if (this.inventoryOpen === open) return;
    this.inventoryOpen = open;
    if (open) {
      this.keysDown.clear();
      this.exitPointerLock();
    } else {
      this.player.inventoryMenu.removed(this.player);
      void this.gameRenderer.updateHeldItem(this.player.inventory.getSelected());
    }
    this.emitSnapshot(true);
  }

  public clickInventorySlot(
    slotIndex: number,
    button: number,
    shiftKey: boolean,
    swapHotbarIndex?: number,
  ): void {
    if (swapHotbarIndex !== undefined && swapHotbarIndex >= 0 && swapHotbarIndex < 9) {
      this.player.inventoryMenu.clicked(slotIndex, swapHotbarIndex, ClickType.SWAP, this.player);
    } else if (shiftKey) {
      this.player.inventoryMenu.clicked(slotIndex, button, ClickType.QUICK_MOVE, this.player);
    } else {
      this.player.inventoryMenu.clicked(slotIndex, button, ClickType.PICKUP, this.player);
    }
    void this.gameRenderer.updateHeldItem(this.player.inventory.getSelected());
    this.emitSnapshot(true);
  }

  public async renderBlockPreview(
    canvas: HTMLCanvasElement,
    options: {item?: Item | null; blockState?: BlockState | null; yaw: number; pitch: number},
  ): Promise<void> {
    await this.levelRenderer.renderInspectorPreview(this.gameRenderer.renderer, canvas, options);
  }

  public async renderInventoryAvatar(
    canvas: HTMLCanvasElement,
    lookX: number,
    lookY: number,
  ): Promise<void> {
    const inv = this.player.inventory;
    await this.levelRenderer.renderPlayerInventoryAvatar(this.gameRenderer.renderer, canvas, {
      lookX,
      lookY,
      boots: !inv.armor[0].isEmpty(),
      leggings: !inv.armor[1].isEmpty(),
      chestplate: !inv.armor[2].isEmpty(),
      helmet: !inv.armor[3].isEmpty(),
      heldItem: inv.getSelected().getItem(),
    });
  }

  public async getItemIconUrl(item: Item | null, customState?: BlockState): Promise<string> {
    if (!item) return '';
    const block = item.getBlock();
    if (block) {
      const state = customState ?? block.defaultBlockState();
      const cached = this.blockThumbUrls.get(state.toString());
      if (cached) return cached;
      const url = await this.levelRenderer.renderBlockThumbnail(this.gameRenderer.renderer, state);
      this.blockThumbUrls.set(state.toString(), url);
      return url;
    }
    return `/assets/${item.id.namespace}/textures/item/${item.id.path}.png`;
  }

  private handlePrimaryAction(): void {
    if (!this.currentHit || this.currentHit.getType() !== HitResultType.BLOCK) return;
    const pos = this.currentHit.getBlockPos();
    const state = this.level.getBlockState(pos);
    if (!state.block.breakable) return;

    this.player.triggerSwing();
    if (this.level.setBlock(pos, Blocks.AIR.defaultBlockState())) {
      void this.levelRenderer.rebuildDirtyChunks(this.level);
      this.emitSnapshot(true);
    }
  }

  private handleSecondaryAction(): void {
    if (!this.currentHit || this.currentHit.getType() !== HitResultType.BLOCK) return;
    const selected = this.player.inventory.getSelected();
    const item = selected.getItem();
    if (!item) return;

    const block = item.getBlock();
    if (!block) return;

    const placePos = this.currentHit.getBlockPos().relative(this.currentHit.getDirection());
    const existing = this.level.getBlockState(placePos);
    if (!existing.isAir()) return;

    let stateToPlace = selected.getCustomBlockState() ?? block.defaultBlockState();
    // Auto-orient oak_log axis from struck face unless custom state explicitly set
    if (!selected.getCustomBlockState() && block === Blocks.OAK_LOG) {
      const axis = this.currentHit.getDirection().getAxis();
      stateToPlace = stateToPlace.setValue(BlockStateProperties.AXIS, axis as Axis);
    }

    const blockBounds = stateToPlace.getCollisionBounds(placePos.x, placePos.y, placePos.z);
    if (blockBounds && blockBounds.intersects(this.player.getBoundingBox())) {
      return; // Prevent suffocating player inside placed block
    }

    this.player.triggerSwing();
    if (this.level.setBlock(placePos, stateToPlace)) {
      void this.levelRenderer.rebuildDirtyChunks(this.level);
      this.emitSnapshot(true);
    }
  }

  private describeStack(stack: ItemStack): ItemStackSnapshot {
    const item = stack.getItem();
    const block = item?.getBlock() ?? null;
    const custom = stack.getCustomBlockState();
    let iconUrl = '';
    if (item && !stack.isEmpty()) {
      if (block) {
        const state = custom ?? block.defaultBlockState();
        iconUrl = this.blockThumbUrls.get(state.toString()) ?? '';
      } else {
        iconUrl = `/assets/${item.id.namespace}/textures/item/${item.id.path}.png`;
      }
    }
    return {
      item: stack.isEmpty() ? null : item,
      itemId: item && !stack.isEmpty() ? item.id.toString() : '',
      displayName: stack.isEmpty() ? '' : stack.getDisplayName(),
      count: stack.isEmpty() ? 0 : stack.getCount(),
      iconUrl,
      isBlock: Boolean(block),
      customVariantKey: custom?.getVariantKey() ?? '',
    };
  }

  public getSnapshot(): ClientSnapshot {
    const hotbar: HotbarSlotSnapshot[] = this.player.inventory
      .getHotbarItems()
      .map((stack, index) => ({
        index,
        ...this.describeStack(stack),
      }));

    const inventorySlots: InventoryMenuSlotSnapshot[] = this.player.inventoryMenu.slotMetas.map(
      (meta) => {
        const stack = this.player.inventoryMenu.slots[meta.slotIndex].getItem();
        return {
          slotIndex: meta.slotIndex,
          kind: meta.kind,
          armorKind: meta.armorKind,
          x: meta.x,
          y: meta.y,
          ...this.describeStack(stack),
        };
      },
    );

    const carried = this.player.inventoryMenu.getCarried();
    const carriedItem = carried.isEmpty() ? null : this.describeStack(carried);

    let targetBlock: ClientSnapshot['targetBlock'] = null;
    if (this.currentHit && this.currentHit.getType() === HitResultType.BLOCK) {
      const pos = this.currentHit.getBlockPos();
      const state = this.level.getBlockState(pos);
      if (!state.isAir()) {
        targetBlock = {
          id: state.getBlockId().toString(),
          displayName: state.block.displayName,
          variantKey: state.getVariantKey(),
          pos: {x: pos.x, y: pos.y, z: pos.z},
          face: this.currentHit.getDirection().name,
        };
      }
    }

    return {
      ready: this.ready,
      pointerLocked: this.pointerLocked,
      inventoryOpen: this.inventoryOpen,
      cameraMode: this.gameRenderer.getCameraMode(),
      timeOfDay: this.levelRenderer.getTimeOfDay(),
      contextLost: this.gameRenderer.isContextLost(),
      selectedSlot: this.player.inventory.selected,
      heldDisplayName: this.player.inventory.getSelected().getDisplayName(),
      hotbar,
      inventorySlots,
      carriedItem,
      playerPos: {x: this.player.x, y: this.player.y, z: this.player.z},
      health: this.player.health,
      food: this.player.food,
      armor: this.player.armor,
      experienceLevel: this.player.experienceLevel,
      experienceProgress: this.player.experienceProgress,
      targetBlock,
      audit: this.assets.getAuditReport(),
    };
  }

  private emitSnapshot(force: boolean): void {
    const now = performance.now();
    if (!force && now - this.lastUiEmit < 90) return;
    this.lastUiEmit = now;
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  private bindEvents(): void {
    const dom = this.gameRenderer.renderer.domElement;

    const onResize = () => {
      this.gameRenderer.resize(
        this.container.clientWidth || window.innerWidth,
        this.container.clientHeight || window.innerHeight,
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (this.inventoryOpen) return;

      this.keysDown.add(e.code);
      if (e.code >= 'Digit1' && e.code <= 'Digit9') {
        const slot = Number(e.code.slice('Digit'.length)) - 1;
        this.selectHotbarSlot(slot);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      this.keysDown.delete(e.code);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (
        this.inventoryOpen ||
        !this.pointerLocked ||
        this.gameRenderer.getCameraMode() !== 'first-person'
      ) {
        return;
      }
      const sensitivity = 0.0022;
      this.player.yaw -= e.movementX * sensitivity;
      this.player.pitch = Math.max(
        -Math.PI / 2 + 0.02,
        Math.min(Math.PI / 2 - 0.02, this.player.pitch - e.movementY * sensitivity),
      );
    };

    const onMouseDown = (e: MouseEvent) => {
      if (this.inventoryOpen || this.gameRenderer.getCameraMode() !== 'first-person') return;
      if (!this.pointerLocked) {
        this.requestPointerLock();
        return;
      }
      if (e.button === 0) {
        this.handlePrimaryAction();
      } else if (e.button === 2) {
        this.handleSecondaryAction();
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (this.inventoryOpen) return;
      if (this.gameRenderer.getCameraMode() !== 'first-person' && !this.pointerLocked) return;
      if (Math.abs(e.deltaY) < 2) return;
      const step = e.deltaY > 0 ? 1 : -1;
      this.selectHotbarSlot(this.player.inventory.selected + step);
    };

    const onPointerLockChange = () => {
      this.pointerLocked = document.pointerLockElement === dom;
      if (!this.pointerLocked) {
        this.keysDown.clear();
      }
      this.emitSnapshot(true);
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    dom.addEventListener('mousedown', onMouseDown);
    dom.addEventListener('wheel', onWheel, {passive: true});
    dom.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('pointerlockchange', onPointerLockChange);

    this.unbindEvents = () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      dom.removeEventListener('mousedown', onMouseDown);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
    };
  }

  private unbindEvents: () => void = () => {};

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameHandle);
    clearTimeout(this.frameHandle);
    this.unbindEvents();
    this.levelRenderer.dispose();
    this.gameRenderer.dispose();
    this.assets.disposeAll();
    this.listeners.clear();
  }
}
