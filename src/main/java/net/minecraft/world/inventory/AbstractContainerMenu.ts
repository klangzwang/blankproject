import type {Player} from '../entity/player/Player.ts';
import {Inventory} from '../entity/player/Inventory.ts';
import {ItemStack} from '../item/ItemStack.ts';
import type {Slot} from './Slot.ts';

export enum ClickType {
  PICKUP = 'PICKUP',
  QUICK_MOVE = 'QUICK_MOVE',
  SWAP = 'SWAP',
}

export abstract class AbstractContainerMenu {
  public readonly slots: Slot[] = [];
  private carried: ItemStack = ItemStack.EMPTY;

  protected addSlot(slot: Slot): Slot {
    slot.index = this.slots.length;
    this.slots.push(slot);
    return slot;
  }

  public getCarried(): ItemStack {
    return this.carried;
  }

  public setCarried(stack: ItemStack): void {
    this.carried = stack.isEmpty() ? ItemStack.EMPTY : stack;
  }

  public abstract quickMoveStack(player: Player, slotIndex: number): ItemStack;

  public clicked(slotIndex: number, button: number, clickType: ClickType, player: Player): void {
    if (slotIndex < 0 || slotIndex >= this.slots.length) return;
    const slot = this.slots[slotIndex];

    if (clickType === ClickType.QUICK_MOVE) {
      this.quickMoveStack(player, slotIndex);
      return;
    }

    if (clickType === ClickType.SWAP && button >= 0 && button < 9) {
      const hotbarStack = player.inventory.getItem(button);
      const slotStack = slot.getItem();
      if (slot.mayPlace(hotbarStack) && (slotStack.isEmpty() || slot.mayPickup())) {
        slot.set(hotbarStack);
        player.inventory.setItem(button, slotStack);
      }
      return;
    }

    const carried = this.getCarried();
    const slotStack = slot.getItem();

    if (button === 0) {
      // Left click
      if (carried.isEmpty()) {
        if (!slotStack.isEmpty() && slot.mayPickup()) {
          const picked = slot.remove(slotStack.getCount());
          this.setCarried(picked);
        }
      } else if (slotStack.isEmpty()) {
        if (slot.mayPlace(carried)) {
          const maxAmt = Math.min(carried.getCount(), slot.getMaxStackSize(carried));
          const placed = new ItemStack(carried.getItem(), maxAmt, carried.getCustomBlockState());
          slot.set(placed);
          const rem = carried.getCount() - maxAmt;
          this.setCarried(
            rem > 0
              ? new ItemStack(carried.getItem(), rem, carried.getCustomBlockState())
              : ItemStack.EMPTY,
          );
        }
      } else if (Inventory.canStackTogether(carried, slotStack) && slot.mayPlace(carried)) {
        const maxAmt = slot.getMaxStackSize(slotStack);
        const space = maxAmt - slotStack.getCount();
        if (space > 0) {
          const moveAmt = Math.min(space, carried.getCount());
          slot.set(
            new ItemStack(
              slotStack.getItem(),
              slotStack.getCount() + moveAmt,
              slotStack.getCustomBlockState(),
            ),
          );
          const rem = carried.getCount() - moveAmt;
          this.setCarried(
            rem > 0
              ? new ItemStack(carried.getItem(), rem, carried.getCustomBlockState())
              : ItemStack.EMPTY,
          );
        }
      } else if (slot.mayPlace(carried) && slot.mayPickup() && carried.getCount() <= slot.getMaxStackSize(carried)) {
        slot.set(carried);
        this.setCarried(slotStack);
      }
    } else if (button === 1) {
      // Right click
      if (carried.isEmpty()) {
        if (!slotStack.isEmpty() && slot.mayPickup()) {
          const half = Math.ceil(slotStack.getCount() / 2);
          const picked = slot.remove(half);
          this.setCarried(picked);
        }
      } else if (slot.mayPlace(carried)) {
        if (slotStack.isEmpty()) {
          slot.set(new ItemStack(carried.getItem(), 1, carried.getCustomBlockState()));
          const rem = carried.getCount() - 1;
          this.setCarried(
            rem > 0
              ? new ItemStack(carried.getItem(), rem, carried.getCustomBlockState())
              : ItemStack.EMPTY,
          );
        } else if (
          Inventory.canStackTogether(carried, slotStack) &&
          slotStack.getCount() < slot.getMaxStackSize(slotStack)
        ) {
          slot.set(
            new ItemStack(
              slotStack.getItem(),
              slotStack.getCount() + 1,
              slotStack.getCustomBlockState(),
            ),
          );
          const rem = carried.getCount() - 1;
          this.setCarried(
            rem > 0
              ? new ItemStack(carried.getItem(), rem, carried.getCustomBlockState())
              : ItemStack.EMPTY,
          );
        }
      }
    }
  }

  protected moveItemStackTo(
    stack: ItemStack,
    startIndex: number,
    endIndex: number,
    reverseDirection = false,
  ): boolean {
    let moved = false;
    const item = stack.getItem();
    if (!item) return false;

    const step = reverseDirection ? -1 : 1;
    let i = reverseDirection ? endIndex - 1 : startIndex;

    // Merge into existing matching stacks first
    while (!stack.isEmpty() && (reverseDirection ? i >= startIndex : i < endIndex)) {
      const slot = this.slots[i];
      const existing = slot.getItem();
      if (
        !existing.isEmpty() &&
        Inventory.canStackTogether(stack, existing) &&
        slot.mayPlace(stack)
      ) {
        const max = slot.getMaxStackSize(existing);
        const space = max - existing.getCount();
        if (space > 0) {
          const transfer = Math.min(space, stack.getCount());
          slot.set(new ItemStack(item, existing.getCount() + transfer, existing.getCustomBlockState()));
          stack.setCount(stack.getCount() - transfer);
          moved = true;
        }
      }
      i += step;
    }

    // Place remainder into empty slots
    i = reverseDirection ? endIndex - 1 : startIndex;
    while (!stack.isEmpty() && (reverseDirection ? i >= startIndex : i < endIndex)) {
      const slot = this.slots[i];
      if (slot.getItem().isEmpty() && slot.mayPlace(stack)) {
        const max = slot.getMaxStackSize(stack);
        const transfer = Math.min(max, stack.getCount());
        slot.set(new ItemStack(item, transfer, stack.getCustomBlockState()));
        stack.setCount(stack.getCount() - transfer);
        moved = true;
      }
      i += step;
    }

    return moved;
  }

  public removed(player: Player): void {
    if (!this.carried.isEmpty()) {
      player.inventory.add(this.carried);
      this.carried = ItemStack.EMPTY;
    }
  }
}
