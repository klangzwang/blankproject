import type {ClientSnapshot} from '../minecraft/client/Minecraft.ts';

interface MinecraftHudProps {
  snapshot: ClientSnapshot;
  inspectorOpen: boolean;
  inventoryOpen: boolean;
  onSelectSlot: (slot: number) => void;
  onToggleCamera: () => void;
  onToggleTime: () => void;
  onToggleInspector: () => void;
  onToggleInventory: () => void;
  onResetWorld: () => void;
  onEnterFirstPerson: () => void;
}

const HUD_BASE = '/assets/minecraft/textures/gui/sprites/hud';

export function MinecraftHud({
  snapshot,
  inspectorOpen,
  inventoryOpen,
  onSelectSlot,
  onToggleCamera,
  onToggleTime,
  onToggleInspector,
  onToggleInventory,
  onResetWorld,
  onEnterFirstPerson,
}: MinecraftHudProps) {
  const showCrosshair = snapshot.cameraMode === 'first-person' && !inspectorOpen && !inventoryOpen;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 select-none">
      {/* Top compact toolbar */}
      <div className="pointer-events-auto absolute top-4 left-4 right-4 flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-white/15 bg-[#0d1017]/90 px-3 py-2 text-xs text-slate-200 shadow-lg">
          <span className="font-display text-sm font-semibold tracking-wide text-white whitespace-nowrap shrink-0">
            Minecraft 1.21.1
          </span>
          <span aria-hidden="true" className="text-slate-500">·</span>

          <button
            type="button"
            onClick={onToggleCamera}
            className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 font-medium text-slate-100 transition-colors hover:border-amber-400/60 hover:bg-amber-500/15 focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
          >
            {snapshot.cameraMode === 'first-person' ? 'Kamera: Erste Person (C)' : 'Kamera: Orbit (C)'}
          </button>

          <button
            type="button"
            onClick={onToggleTime}
            className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 font-medium text-slate-100 transition-colors hover:border-amber-400/60 hover:bg-amber-500/15 focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
          >
            {snapshot.timeOfDay === 'day' ? 'Licht: Tag' : 'Licht: Abend'}
          </button>

          <button
            type="button"
            onClick={onToggleInventory}
            className={`rounded-md border px-2.5 py-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 ${
              inventoryOpen
                ? 'border-amber-400 bg-amber-500 text-slate-950'
                : 'border-white/15 bg-white/5 text-slate-100 hover:border-amber-400/60 hover:bg-amber-500/15'
            }`}
          >
            Inventar (E)
          </button>

          <button
            type="button"
            onClick={onToggleInspector}
            className={`rounded-md border px-2.5 py-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 ${
              inspectorOpen
                ? 'border-amber-400 bg-amber-500 text-slate-950'
                : 'border-white/15 bg-white/5 text-slate-100 hover:border-amber-400/60 hover:bg-amber-500/15'
            }`}
          >
            Inspektor (I)
          </button>

          <button
            type="button"
            onClick={onResetWorld}
            className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 font-medium text-slate-200 transition-colors hover:border-white/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
          >
            Welt zurücksetzen
          </button>
        </div>

        {/* Quiet tabular coordinate & target block readout */}
        <div className="rounded-lg border border-white/15 bg-[#0d1017]/90 px-3 py-2 text-xs text-slate-200 shadow-lg font-mono-tabular">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-slate-400">XYZ</span>
            <span className="text-white">
              {snapshot.playerPos.x.toFixed(1)} / {snapshot.playerPos.y.toFixed(1)} / {snapshot.playerPos.z.toFixed(1)}
            </span>
          </div>
          <div className="mt-0.5 flex items-center gap-2 whitespace-nowrap text-[11px] text-slate-300">
            <span className="text-slate-400">Ziel</span>
            {snapshot.targetBlock ? (
              <span>
                {snapshot.targetBlock.id}
                {snapshot.targetBlock.variantKey ? `[${snapshot.targetBlock.variantKey}]` : ''}
                {' · '}
                ({snapshot.targetBlock.pos.x}, {snapshot.targetBlock.pos.y}, {snapshot.targetBlock.pos.z})
              </span>
            ) : (
              <span className="text-slate-500">Kein Block im Fokus</span>
            )}
          </div>
        </div>
      </div>

      {/* Subtle click-to-capture prompt when First-Person cursor is free */}
      {snapshot.ready &&
        snapshot.cameraMode === 'first-person' &&
        !snapshot.pointerLocked &&
        !inspectorOpen &&
        !inventoryOpen && (
          <div className="pointer-events-auto absolute top-20 left-1/2 -translate-x-1/2">
            <button
              type="button"
              onClick={onEnterFirstPerson}
              className="rounded-lg border border-amber-400/50 bg-[#0d1017]/90 px-4 py-2 text-xs font-medium text-slate-100 shadow-lg transition-colors hover:border-amber-400 hover:bg-[#141925] focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap"
            >
              In Welt klicken für Mausblick · WASD Laufen · E Inventar · Links Abbauen · Rechts Platzieren
            </button>
          </div>
        )}

      {/* Pixel-accurate vanilla crosshair */}
      {showCrosshair && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mix-blend-difference">
          <img
            src={`${HUD_BASE}/crosshair.png`}
            alt=""
            width={30}
            height={30}
            className="pixelated block h-[30px] w-[30px]"
            draggable={false}
          />
        </div>
      )}

      {/* Bottom Minecraft HUD: Armor, Health, Hunger, XP Bar, Hotbar */}
      <div className="pointer-events-auto absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center">
        {snapshot.heldDisplayName && (
          <div className="mb-1.5 rounded bg-black/70 px-2.5 py-0.5 text-xs font-medium text-white shadow">
            {snapshot.heldDisplayName}
          </div>
        )}

        {/* Status bars (182*2 = 364px wide matching hotbar) */}
        <div className="mb-1 flex w-[364px] items-end justify-between">
          <div className="flex flex-col gap-1">
            {/* Armor row */}
            <div className="flex items-center">
              {Array.from({length: 10}).map((_, i) => {
                const filled = (i + 1) * 2 <= snapshot.armor;
                return (
                  <img
                    key={`armor-${i}`}
                    src={`${HUD_BASE}/${filled ? 'armor_full' : 'armor_empty'}.png`}
                    alt=""
                    width={18}
                    height={18}
                    className="pixelated -mr-[2px] h-[18px] w-[18px]"
                    draggable={false}
                  />
                );
              })}
            </div>
            {/* Health hearts row */}
            <div className="flex items-center">
              {Array.from({length: 10}).map((_, i) => {
                const hp = snapshot.health;
                const full = (i + 1) * 2 <= hp;
                return (
                  <div key={`heart-${i}`} className="relative -mr-[2px] h-[18px] w-[18px]">
                    <img
                      src={`${HUD_BASE}/heart/container.png`}
                      alt=""
                      width={18}
                      height={18}
                      className="pixelated absolute inset-0 h-[18px] w-[18px]"
                      draggable={false}
                    />
                    {full && (
                      <img
                        src={`${HUD_BASE}/heart/full.png`}
                        alt=""
                        width={18}
                        height={18}
                        className="pixelated absolute inset-0 h-[18px] w-[18px]"
                        draggable={false}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Food / Hunger row */}
          <div className="flex flex-row-reverse items-center">
            {Array.from({length: 10}).map((_, i) => {
              const full = (i + 1) * 2 <= snapshot.food;
              return (
                <div key={`food-${i}`} className="relative -ml-[2px] h-[18px] w-[18px]">
                  <img
                    src={`${HUD_BASE}/food_empty.png`}
                    alt=""
                    width={18}
                    height={18}
                    className="pixelated absolute inset-0 h-[18px] w-[18px]"
                    draggable={false}
                  />
                  {full && (
                    <img
                      src={`${HUD_BASE}/food_full.png`}
                      alt=""
                      width={18}
                      height={18}
                      className="pixelated absolute inset-0 h-[18px] w-[18px]"
                      draggable={false}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Experience bar with level readout */}
        <div className="relative mb-1 h-[10px] w-[364px]">
          <img
            src={`${HUD_BASE}/experience_bar_background.png`}
            alt=""
            width={364}
            height={10}
            className="pixelated absolute inset-0 h-[10px] w-[364px]"
            draggable={false}
          />
          <div
            className="absolute inset-y-0 left-0 overflow-hidden"
            style={{width: `${Math.round(snapshot.experienceProgress * 100)}%`}}
          >
            <img
              src={`${HUD_BASE}/experience_bar_progress.png`}
              alt=""
              width={364}
              height={10}
              className="pixelated h-[10px] w-[364px] max-w-none"
              draggable={false}
            />
          </div>
          <span
            className="font-mono-tabular pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 text-xs font-bold text-[#80ff20]"
            style={{textShadow: '1px 1px 0 #000, -1px 0 0 #000, 0 -1px 0 #000, 0 1px 0 #000'}}
          >
            {snapshot.experienceLevel}
          </span>
        </div>

        {/* Hotbar 182x22 at 2x scale = 364x44 */}
        <div className="relative h-[44px] w-[364px]">
          <img
            src={`${HUD_BASE}/hotbar.png`}
            alt="Hotbar"
            width={364}
            height={44}
            className="pixelated absolute inset-0 h-[44px] w-[364px]"
            draggable={false}
          />

          {/* Hotbar items */}
          <div className="relative flex h-[44px] w-[364px] items-center px-[2px]">
            {snapshot.hotbar.map((slot) => {
              const isSelected = slot.index === snapshot.selectedSlot;
              return (
                <button
                  key={slot.index}
                  type="button"
                  onClick={() => onSelectSlot(slot.index)}
                  title={slot.displayName || `Slot ${slot.index + 1}`}
                  className="relative flex h-[40px] w-[40px] items-center justify-center focus-visible:outline-2 focus-visible:outline-amber-400"
                  aria-label={`Hotbar Slot ${slot.index + 1}${slot.displayName ? `: ${slot.displayName}` : ''}`}
                >
                  {slot.iconUrl && (
                    <img
                      src={slot.iconUrl}
                      alt={slot.displayName}
                      className="pixelated h-[30px] w-[30px] object-contain"
                      draggable={false}
                    />
                  )}
                  {slot.count > 1 && (
                    <span
                      className="font-mono-tabular pointer-events-none absolute right-0.5 bottom-0 text-[11px] font-bold leading-none text-white"
                      style={{textShadow: '1px 1px 0 #1e1e1e'}}
                    >
                      {slot.count}
                    </span>
                  )}
                  {isSelected && (
                    <img
                      src={`${HUD_BASE}/hotbar_selection.png`}
                      alt=""
                      width={48}
                      height={46}
                      className="pixelated pointer-events-none absolute -top-[3px] -left-[4px] h-[46px] w-[48px] max-w-none"
                      draggable={false}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
