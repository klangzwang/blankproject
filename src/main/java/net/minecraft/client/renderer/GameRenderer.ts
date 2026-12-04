import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import type {ItemStack} from '../../world/item/ItemStack.ts';
import type {Player} from '../../world/entity/player/Player.ts';
import type {ItemRenderer} from './entity/ItemRenderer.ts';
import type {LevelRenderer} from './LevelRenderer.ts';

export type CameraMode = 'first-person' | 'orbit';

export class GameRenderer {
  public readonly isSoftwareGl: boolean;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly orbitControls: OrbitControls;

  private readonly handAnchor = new THREE.Group();
  private heldVisual: THREE.Group | null = null;
  private heldKey = '';
  private cameraMode: CameraMode = 'first-person';
  private contextLost = false;
  private onContextStateChange?: (lost: boolean) => void;

  private readonly armGeom: THREE.BoxGeometry;
  private readonly armMat: THREE.MeshStandardMaterial;

  constructor(
    container: HTMLElement,
    levelRenderer: LevelRenderer,
    private readonly itemRenderer: ItemRenderer,
    onContextStateChange?: (lost: boolean) => void,
  ) {
    this.onContextStateChange = onContextStateChange;
    this.isSoftwareGl = GameRenderer.detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    levelRenderer.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(70, width / Math.max(1, height), 0.05, 160);
    this.camera.rotation.order = 'YXZ';
    levelRenderer.scene.add(this.camera);

    // First-person held item / arm anchor
    this.camera.add(this.handAnchor);
    this.armGeom = new THREE.BoxGeometry(0.18, 0.45, 0.18);
    this.armMat = new THREE.MeshStandardMaterial({
      color: 0xc99375,
      roughness: 0.85,
      metalness: 0.02,
    });

    this.orbitControls = new OrbitControls(this.camera, this.renderer.domElement);
    this.orbitControls.enableDamping = !this.isSoftwareGl;
    this.orbitControls.dampingFactor = 0.08;
    this.orbitControls.maxDistance = 48;
    this.orbitControls.minDistance = 3;
    this.orbitControls.enabled = false;

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private static detectSoftwareGl(): boolean {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.contextLost = true;
    this.onContextStateChange?.(true);
  };

  private handleContextRestored = (): void => {
    this.contextLost = false;
    this.onContextStateChange?.(false);
  };

  public isContextLost(): boolean {
    return this.contextLost;
  }

  public setCameraMode(mode: CameraMode, player: Player): void {
    if (this.cameraMode === mode) return;
    this.cameraMode = mode;

    if (mode === 'orbit') {
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock();
      }
      this.handAnchor.visible = false;
      this.orbitControls.enabled = true;
      const eye = player.getEyePosition();
      this.orbitControls.target.set(eye.x, eye.y - 0.5, eye.z);
      const look = player.getLookVector();
      this.camera.position.set(
        eye.x - look.x * 10 + 4,
        eye.y + 6,
        eye.z - look.z * 10 + 4,
      );
      this.orbitControls.update();
    } else {
      this.orbitControls.enabled = false;
      this.handAnchor.visible = true;
      this.syncFirstPersonCamera(player);
    }
  }

  public getCameraMode(): CameraMode {
    return this.cameraMode;
  }

  public resize(width: number, height: number): void {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  public async updateHeldItem(stack: ItemStack): Promise<void> {
    const item = stack.getItem();
    const nextKey = item ? item.id.toString() : 'empty_arm';
    if (this.heldKey === nextKey && this.heldVisual) return;
    this.heldKey = nextKey;

    if (this.heldVisual) {
      this.handAnchor.remove(this.heldVisual);
      this.heldVisual = null;
    }

    const group = new THREE.Group();
    if (!item) {
      const arm = new THREE.Mesh(this.armGeom, this.armMat);
      arm.rotation.set(-0.55, 0.25, 0.2);
      group.add(arm);
    } else {
      const itemMesh = await this.itemRenderer.buildItemGroup(item);
      if (item.getBlock()) {
        itemMesh.scale.setScalar(0.32);
        itemMesh.rotation.set(0.15, Math.PI * 0.25, 0);
      } else {
        itemMesh.scale.setScalar(0.42);
        itemMesh.rotation.set(-0.15, -Math.PI * 0.42, 0.18);
      }
      group.add(itemMesh);
    }

    if (this.heldKey === nextKey) {
      this.heldVisual = group;
      this.handAnchor.add(group);
    }
  }

  public syncFirstPersonCamera(player: Player): void {
    const eye = player.getEyePosition();
    const bobY = Math.sin(player.walkBobPhase * 2) * 0.035 * player.walkBobAmount;
    const bobX = Math.cos(player.walkBobPhase) * 0.025 * player.walkBobAmount;

    this.camera.position.set(eye.x, eye.y + bobY, eye.z);
    this.camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');

    const swing = Math.sin(player.swingProgress * Math.PI);
    this.handAnchor.position.set(
      0.42 + bobX * 0.6 - swing * 0.14,
      -0.36 + bobY * 0.8 - swing * 0.1,
      -0.55 - swing * 0.12,
    );
    this.handAnchor.rotation.set(-swing * 0.65, swing * 0.25, swing * 0.2);
  }

  public renderFrame(levelRenderer: LevelRenderer, player: Player): void {
    if (this.contextLost) return;
    if (this.cameraMode === 'first-person') {
      this.syncFirstPersonCamera(player);
    } else {
      this.orbitControls.update();
    }
    this.renderer.render(levelRenderer.scene, this.camera);
  }

  public dispose(): void {
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.orbitControls.dispose();
    this.armGeom.dispose();
    this.armMat.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
