// Player: Zentrale Spielerklasse mit Inventar, Hunger, Erfahrung, Kampflogik, Interaktionen, Schlafen und Statistiken.
import {InventoryMenu} from '../../inventory/InventoryMenu.ts';
import type {Level} from '../../level/Level.ts';
import {AABB} from '../../phys/AABB.ts';
import {Vec3} from '../../phys/Vec3.ts';
import {Inventory} from './Inventory.ts';

export interface PlayerMoveInput {
  forward: number;
  strafe: number;
  jump: boolean;
  sprint: boolean;
}

export class Player {
  public static readonly PLAYER_HALF_WIDTH = 0.3;
  public static readonly PLAYER_HEIGHT = 1.8;
  public static readonly EYE_HEIGHT = 1.62;
  private static readonly WALK_SPEED = 4.317;
  private static readonly SPRINT_SPEED = 5.612;
  private static readonly GRAVITY = 26.0;
  private static readonly JUMP_VELOCITY = 8.4;
  private static readonly COLLISION_EPS = 1e-4;

  public readonly inventory: Inventory;
  public readonly inventoryMenu: InventoryMenu;

  public x = 0.5;
  public y = 5.0;
  public z = 9.5;
  public vx = 0;
  public vy = 0;
  public vz = 0;
  public yaw = 0;
  public pitch = -0.08;
  public onGround = false;

  public health = 20;
  public maxHealth = 20;
  public food = 20;
  public experienceLevel = 0;
  public experienceProgress = 0;

  public walkBobPhase = 0;
  public walkBobAmount = 0;
  public swingProgress = 0;

  private swinging = false;
  private swingTime = 0;

  constructor() {
    this.inventory = new Inventory();
    this.inventoryMenu = new InventoryMenu(this.inventory);
    this.resetSpawn();
  }

  public get armor(): number {
    return this.inventory.getArmorPoints();
  }

  public resetSpawn(): void {
    this.x = 0.5;
    this.y = 5.0;
    this.z = 9.5;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.yaw = 0;
    this.pitch = -0.08;
    this.onGround = false;
    this.walkBobPhase = 0;
    this.walkBobAmount = 0;
    this.swinging = false;
    this.swingTime = 0;
    this.swingProgress = 0;
  }

  public getBoundingBox(nx = this.x, ny = this.y, nz = this.z): AABB {
    const hw = Player.PLAYER_HALF_WIDTH;
    return new AABB(nx - hw, ny, nz - hw, nx + hw, ny + Player.PLAYER_HEIGHT, nz + hw);
  }

  public getEyePosition(): Vec3 {
    return new Vec3(this.x, this.y + Player.EYE_HEIGHT, this.z);
  }

  public getLookVector(): Vec3 {
    const cosPitch = Math.cos(this.pitch);
    return new Vec3(
      -Math.sin(this.yaw) * cosPitch,
      Math.sin(this.pitch),
      -Math.cos(this.yaw) * cosPitch,
    );
  }

  public triggerSwing(): void {
    this.swinging = true;
    this.swingTime = 0;
    this.swingProgress = 0;
  }

  public updatePhysics(level: Level, dt: number, input: PlayerMoveInput): void {
    if (dt <= 0) return;

    // 1. First-person arm/item swing curve
    if (this.swinging) {
      this.swingTime += dt / 0.22;
      if (this.swingTime >= 1) {
        this.swinging = false;
        this.swingTime = 0;
        this.swingProgress = 0;
      } else {
        this.swingProgress = this.swingTime;
      }
    }

    // 2. Desired horizontal velocity relative to yaw (camera looks toward -Z when yaw = 0)
    const wishLen = Math.hypot(input.forward, input.strafe);
    const normForward = wishLen > 1e-5 ? input.forward / Math.max(1, wishLen) : 0;
    const normStrafe = wishLen > 1e-5 ? input.strafe / Math.max(1, wishLen) : 0;

    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    const speed =
      input.sprint && normForward > 0 ? Player.SPRINT_SPEED : Player.WALK_SPEED;
    const targetVx = (fwdX * normForward + rightX * normStrafe) * speed;
    const targetVz = (fwdZ * normForward + rightZ * normStrafe) * speed;

    const accel = this.onGround ? 18.0 : 6.0;
    const blend = Math.min(1, accel * dt);
    this.vx += (targetVx - this.vx) * blend;
    this.vz += (targetVz - this.vz) * blend;

    if (Math.abs(this.vx) < 1e-4 && targetVx === 0) this.vx = 0;
    if (Math.abs(this.vz) < 1e-4 && targetVz === 0) this.vz = 0;

    // 3. Jump & Gravity
    if (input.jump && this.onGround) {
      this.vy = Player.JUMP_VELOCITY;
      this.onGround = false;
    }
    this.vy -= Player.GRAVITY * dt;
    if (this.vy < -48) this.vy = -48;

    // 4. Axis-separated AABB collision resolution
    this.moveY(level, this.vy * dt);
    this.moveX(level, this.vx * dt);
    this.moveZ(level, this.vz * dt);

    if (this.y < -16) {
      this.resetSpawn();
      return;
    }

    // 5. Walk bobbing
    const horizSpeed = Math.hypot(this.vx, this.vz);
    if (this.onGround && horizSpeed > 0.2) {
      const targetBob = Math.min(1, horizSpeed / Player.SPRINT_SPEED);
      this.walkBobAmount += (targetBob - this.walkBobAmount) * Math.min(1, dt * 10);
      this.walkBobPhase += horizSpeed * dt * 2.1;
    } else {
      this.walkBobAmount += (0 - this.walkBobAmount) * Math.min(1, dt * 10);
    }
  }

  private moveY(level: Level, dy: number): void {
    const targetY = this.y + dy;
    const probe = this.getBoundingBox(this.x, targetY, this.z);
    const hits = level.getCollisions(probe);

    if (hits.length === 0) {
      this.y = targetY;
      this.onGround = false;
      return;
    }

    let resolvedY = targetY;
    if (dy < 0) {
      let maxTop = -Infinity;
      for (const hit of hits) {
        if (hit.maxY > maxTop) maxTop = hit.maxY;
      }
      resolvedY = maxTop + Player.COLLISION_EPS;
      this.onGround = true;
      this.vy = 0;
    } else if (dy > 0) {
      let minBottom = Infinity;
      for (const hit of hits) {
        if (hit.minY < minBottom) minBottom = hit.minY;
      }
      resolvedY = minBottom - Player.PLAYER_HEIGHT - Player.COLLISION_EPS;
      this.onGround = false;
      this.vy = 0;
    }
    this.y = resolvedY;
  }

  private moveX(level: Level, dx: number): void {
    if (Math.abs(dx) < 1e-7) return;
    const targetX = this.x + dx;
    const probe = this.getBoundingBox(targetX, this.y, this.z);
    const hits = level.getCollisions(probe);

    if (hits.length === 0) {
      this.x = targetX;
      return;
    }

    const hw = Player.PLAYER_HALF_WIDTH;
    if (dx > 0) {
      let minLeft = Infinity;
      for (const hit of hits) {
        if (hit.minX < minLeft) minLeft = hit.minX;
      }
      this.x = minLeft - hw - Player.COLLISION_EPS;
    } else {
      let maxRight = -Infinity;
      for (const hit of hits) {
        if (hit.maxX > maxRight) maxRight = hit.maxX;
      }
      this.x = maxRight + hw + Player.COLLISION_EPS;
    }
    this.vx = 0;
  }

  private moveZ(level: Level, dz: number): void {
    if (Math.abs(dz) < 1e-7) return;
    const targetZ = this.z + dz;
    const probe = this.getBoundingBox(this.x, this.y, targetZ);
    const hits = level.getCollisions(probe);

    if (hits.length === 0) {
      this.z = targetZ;
      return;
    }

    const hw = Player.PLAYER_HALF_WIDTH;
    if (dz > 0) {
      let minFront = Infinity;
      for (const hit of hits) {
        if (hit.minZ < minFront) minFront = hit.minZ;
      }
      this.z = minFront - hw - Player.COLLISION_EPS;
    } else {
      let maxBack = -Infinity;
      for (const hit of hits) {
        if (hit.maxZ > maxBack) maxBack = hit.maxZ;
      }
      this.z = maxBack + hw + Player.COLLISION_EPS;
    }
    this.vz = 0;
  }
}
