import {useEffect, useMemo, useRef, useState} from 'react';
import type {
  ClientSnapshot,
  InventoryMenuSlotSnapshot,
  Minecraft,
} from '../minecraft/client/Minecraft.ts';

interface InventoryScreenProps {
  open: boolean;
  minecraft: Minecraft | null;
  snapshot: ClientSnapshot | null;
  onClose: () => void;
}

const ARMOR_LABELS: Record<string, string> = {
  helmet: 'Helm-Slot (Eisenhelm)',
  chestplate: 'Brustplatte-Slot (Eisenbrustplatte)',
  leggings: 'Beinschutz-Slot (Eisenhose)',
  boots: 'Stiefel-Slot (Eisenstiefel)',
};

function getEmptySlotLabel(slot: InventoryMenuSlotSnapshot): string | null {
  if (slot.kind === 'armor' && slot.armorKind) {
    return ARMOR_LABELS[slot.armorKind] ?? 'Rüstungs-Slot';
  }
  if (slot.kind === 'offhand') {
    return 'Zweithand-Slot';
  }
  if (slot.kind === 'craftResult') {
    return 'Crafting-Ergebnis';
  }
  return null;
}

export function InventoryScreen({open, minecraft, snapshot, onClose}: InventoryScreenProps) {
  const avatarCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{x: number; y: number}>({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
  });
  const rafRef = useRef<number>(0);

  const [pointer, setPointer] = useState<{x: number; y: number}>(() => ({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
  }));
  const [hoveredSlotIndex, setHoveredSlotIndex] = useState<number | null>(null);

  const avatarEquipmentKey = useMemo(() => {
    if (!snapshot) return '';
    const armorKey = snapshot.inventorySlots
      .filter((s) => s.kind === 'armor')
      .map((s) => s.itemId)
      .join('|');
    return `${armorKey}::${snapshot.selectedSlot}::${snapshot.heldDisplayName}`;
  }, [snapshot]);

  const hoveredSlot = useMemo(() => {
    if (!snapshot || hoveredSlotIndex === null) return null;
    return snapshot.inventorySlots.find((s) => s.slotIndex === hoveredSlotIndex) ?? null;
  }, [snapshot, hoveredSlotIndex]);

  // Reset hover state when closed
  useEffect(() => {
    if (!open) {
      setHoveredSlotIndex(null);
    }
  }, [open]);

  // Render live 3D player avatar inside (26, 8, 51x70) -> (78, 24, 153x210)
  useEffect(() => {
    if (!open || !minecraft || !avatarCanvasRef.current) return;

    let cancelled = false;
    const renderAvatarAtPointer = () => {
      if (cancelled || !avatarCanvasRef.current) return;
      const rect = avatarCanvasRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.36;
      const lookX = Math.max(-1, Math.min(1, (pointerRef.current.x - cx) / 260));
      const lookY = Math.max(-1, Math.min(1, (pointerRef.current.y - cy) / 220));
      void minecraft.renderInventoryAvatar(avatarCanvasRef.current, lookX, lookY);
    };

    renderAvatarAtPointer();

    return () => {
      cancelled = true;
    };
  }, [open, minecraft, avatarEquipmentKey]);

  // Global pointer tracking for carried stack, tooltip, and avatar eye tracking
  useEffect(() => {
    if (!open || !minecraft) return;

    const scheduleAvatarUpdate = () => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        const canvas = avatarCanvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height * 0.36;
        const lookX = Math.max(-1, Math.min(1, (pointerRef.current.x - cx) / 260));
        const lookY = Math.max(-1, Math.min(1, (pointerRef.current.y - cy) / 220));
        void minecraft.renderInventoryAvatar(canvas, lookX, lookY);
      });
    };

    const onMouseMove = (e: MouseEvent) => {
      pointerRef.current = {x: e.clientX, y: e.clientY};
      setPointer({x: e.clientX, y: e.clientY});
      scheduleAvatarUpdate();
    };

    window.addEventListener('mousemove', onMouseMove);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [open, minecraft]);

  // Number keys 1-9 swap hovered slot with hotbar slot
  useEffect(() => {
    if (!open || !minecraft) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (hoveredSlotIndex === null) return;
      if (e.code >= 'Digit1' && e.code <= 'Digit9') {
        e.preventDefault();
        const hotbarIndex = Number(e.code.slice('Digit'.length)) - 1;
        minecraft.clickInventorySlot(hoveredSlotIndex, 0, false, hotbarIndex);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, minecraft, hoveredSlotIndex]);

  if (!open || !snapshot) return null;

  const tooltipTitle = hoveredSlot
    ? hoveredSlot.itemId
      ? hoveredSlot.displayName
      : getEmptySlotLabel(hoveredSlot)
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Spieler-Inventar"
      onContextMenu={(e) => e.preventDefault()}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-black/65 select-none"
    >
      {/* Original Minecraft inventory.png panel (176x166 scaled 3x -> 528x498) */}
      <div
        className="pixelated relative h-[498px] w-[528px] shadow-2xl"
        style={{
          backgroundImage: 'url(/assets/minecraft/textures/gui/container/inventory.png)',
          backgroundSize: '768px 768px',
          backgroundPosition: '0 0',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Vanilla "Crafting" header at (97, 6) -> (291, 18) */}
        <span className="pointer-events-none absolute top-[18px] left-[291px] text-[15px] font-semibold leading-none tracking-tight text-[#404040]">
          Crafting
        </span>

        {/* Live 3D Player Avatar inside black box at (26, 8, 51x70) -> (78, 24, 153x210) */}
        <canvas
          ref={avatarCanvasRef}
          width={153}
          height={210}
          className="pixelated pointer-events-none absolute top-[24px] left-[78px] h-[210px] w-[153px]"
        />

        {/* All 46 interactive slots */}
        {snapshot.inventorySlots.map((slot) => {
          const emptyLabel = getEmptySlotLabel(slot);
          const ariaLabel = slot.itemId
            ? `${slot.displayName} (${slot.count})`
            : emptyLabel ?? `Inventar-Slot ${slot.slotIndex}`;

          return (
            <button
              key={slot.slotIndex}
              type="button"
              aria-label={ariaLabel}
              onMouseEnter={() => setHoveredSlotIndex(slot.slotIndex)}
              onMouseLeave={() =>
                setHoveredSlotIndex((prev) => (prev === slot.slotIndex ? null : prev))
              }
              onMouseDown={(e) => {
                if (e.button !== 0 && e.button !== 2) return;
                e.preventDefault();
                e.stopPropagation();
                pointerRef.current = {x: e.clientX, y: e.clientY};
                setPointer({x: e.clientX, y: e.clientY});
                minecraft?.clickInventorySlot(slot.slotIndex, e.button, e.shiftKey);
              }}
              style={{
                left: `${slot.x * 3}px`,
                top: `${slot.y * 3}px`,
              }}
              className="group absolute flex h-[48px] w-[48px] items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              {/* Classic vanilla translucent white slot hover highlight */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-white/0 transition-colors group-hover:bg-white/35"
              />

              {slot.iconUrl && (
                <img
                  src={slot.iconUrl}
                  alt={slot.displayName}
                  className="pixelated pointer-events-none relative z-10 h-[42px] w-[42px] object-contain"
                  draggable={false}
                />
              )}

              {slot.count > 1 && (
                <span
                  className="font-mono-tabular pointer-events-none absolute right-[2px] bottom-[1px] z-20 text-[15px] font-bold leading-none text-white"
                  style={{textShadow: '2px 2px 0 #1e1e1e'}}
                >
                  {slot.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Concise control legend below inventory panel */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-md border border-white/15 bg-[#0d1017]/95 px-4 py-2 text-xs text-slate-300 shadow-lg">
        <span>
          <strong className="text-white">E / Esc</strong> Schließen
        </span>
        <span>
          <strong className="text-white">Linksklick</strong> Aufnehmen / Ablegen
        </span>
        <span>
          <strong className="text-white">Rechtsklick</strong> Halbieren / Einzeln
        </span>
        <span>
          <strong className="text-white">Shift+Klick</strong> Schnellverschieben
        </span>
        <span>
          <strong className="text-white">1–9</strong> Hotbar-Tausch
        </span>
        <span>
          <strong className="text-slate-200">Rezepte:</strong> Eichenstamm → 4× Bretter · Eisenbarren → 9× Klumpen
        </span>
      </div>

      {/* Vanilla-style item tooltip when cursor is empty */}
      {tooltipTitle && !snapshot.carriedItem && (
        <div
          style={{
            left: `${pointer.x + 14}px`,
            top: `${pointer.y - 16}px`,
          }}
          className="pointer-events-none fixed z-50 border-2 border-[#5000ff]/85 bg-[#100010]/95 px-2.5 py-1.5 text-xs shadow-xl"
        >
          <div className="font-semibold text-white">{tooltipTitle}</div>
          {hoveredSlot?.itemId && (
            <div className="font-mono-tabular mt-0.5 text-[11px] text-slate-400">
              {hoveredSlot.itemId}
              {hoveredSlot.customVariantKey ? ` [${hoveredSlot.customVariantKey}]` : ''}
            </div>
          )}
        </div>
      )}

      {/* Carried ItemStack following cursor */}
      {snapshot.carriedItem && (
        <div
          style={{
            left: `${pointer.x}px`,
            top: `${pointer.y}px`,
          }}
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2"
        >
          <div className="relative flex h-[48px] w-[48px] items-center justify-center">
            {snapshot.carriedItem.iconUrl && (
              <img
                src={snapshot.carriedItem.iconUrl}
                alt={snapshot.carriedItem.displayName}
                className="pixelated h-[42px] w-[42px] object-contain drop-shadow-md"
                draggable={false}
              />
            )}
            {snapshot.carriedItem.count > 1 && (
              <span
                className="font-mono-tabular absolute right-[2px] bottom-[1px] text-[15px] font-bold leading-none text-white"
                style={{textShadow: '2px 2px 0 #1e1e1e'}}
              >
                {snapshot.carriedItem.count}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
