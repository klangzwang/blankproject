import {useEffect, useMemo, useRef, useState} from 'react';
import type {ClientSnapshot, Minecraft} from '../minecraft/client/Minecraft.ts';
import type {ResolvedModel} from '../minecraft/client/renderer/block/ModelResolver.ts';
import {ResourceLocation} from '../minecraft/resources/ResourceLocation.ts';
import type {Item} from '../minecraft/world/item/Item.ts';
import {Items} from '../minecraft/world/item/Items.ts';
import type {BlockState} from '../minecraft/world/level/block/state/BlockState.ts';
import type {PropertyValue} from '../minecraft/world/level/block/state/properties/Property.ts';

interface AssetInspectorDrawerProps {
  open: boolean;
  minecraft: Minecraft | null;
  snapshot: ClientSnapshot | null;
  onClose: () => void;
}

type FilterTab = 'all' | 'blocks' | 'items' | 'audit';

export function AssetInspectorDrawer({
  open,
  minecraft,
  snapshot,
  onClose,
}: AssetInspectorDrawerProps) {
  const [tab, setTab] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');
  const allItems = useMemo(() => Items.getAllRegistered(), []);
  const [selectedItem, setSelectedItem] = useState<Item>(() => Items.GRASS_BLOCK);
  const [selectedState, setSelectedState] = useState<BlockState | null>(() =>
    Items.GRASS_BLOCK.getBlock().defaultBlockState(),
  );
  const [resolvedInfo, setResolvedInfo] = useState<ResolvedModel | null>(null);
  const [previewYaw, setPreviewYaw] = useState(0.62);
  const [previewPitch, setPreviewPitch] = useState(0.45);
  const [equippedNotice, setEquippedNotice] = useState('');

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{active: boolean; lastX: number; lastY: number}>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((item) => {
      const isBlock = item.getBlock() !== null;
      if (tab === 'blocks' && !isBlock) return false;
      if (tab === 'items' && isBlock) return false;
      if (!q) return true;
      return (
        item.displayName.toLowerCase().includes(q) ||
        item.id.toString().toLowerCase().includes(q)
      );
    });
  }, [allItems, tab, query]);

  const handleSelectItem = (item: Item) => {
    setSelectedItem(item);
    const blk = item.getBlock();
    setSelectedState(blk ? blk.defaultBlockState() : null);
    setEquippedNotice('');
  };

  useEffect(() => {
    if (!open || !minecraft || tab === 'audit') return;
    let cancelled = false;

    const loadDetails = async () => {
      try {
        const model = selectedState
          ? await minecraft.blockDispatcher.resolveBlockModel(selectedState, 0, 0, 0)
          : await minecraft.modelResolver.resolveModel(
              ResourceLocation.fromNamespaceAndPath(
                selectedItem.id.namespace,
                `item/${selectedItem.id.path}`,
              ),
            );
        if (!cancelled) {
          setResolvedInfo(model);
        }
      } catch {
        if (!cancelled) setResolvedInfo(null);
      }

      if (previewCanvasRef.current && !cancelled) {
        await minecraft.renderBlockPreview(previewCanvasRef.current, {
          item: selectedItem,
          blockState: selectedState,
          yaw: previewYaw,
          pitch: previewPitch,
        });
      }
    };

    void loadDetails();
    return () => {
      cancelled = true;
    };
  }, [open, minecraft, tab, selectedItem, selectedState, previewYaw, previewPitch]);

  if (!open) return null;

  const audit = snapshot?.audit;
  const mcManifest = audit?.manifest?.namespaces.minecraft;

  return (
    <aside
      aria-label="Minecraft Block- und Asset-Inspektor"
      className="pointer-events-auto fixed top-16 right-4 bottom-20 z-20 flex w-[min(620px,92vw)] flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0d1017]/95 text-slate-100 shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3">
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold text-white">
            Block- &amp; Asset-Inspektor
          </h2>
          <p className="text-xs text-slate-400">
            Datenquelle: Original-Ressourcen · Gemeinsame Model- &amp; Three.js-Pipeline
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-400/60 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
        >
          Schließen (I)
        </button>
      </div>

      {/* Filter tabs + search */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
        <div className="flex items-center gap-1 rounded-lg bg-black/40 p-1">
          {(
            [
              ['all', 'Alle'],
              ['blocks', 'Blöcke'],
              ['items', 'Items'],
              ['audit', 'Audit'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === id
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab !== 'audit' && (
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Block oder Item suchen..."
            aria-label="Block oder Item suchen"
            className="w-48 rounded-md border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
          />
        )}
      </div>

      {/* Body */}
      {tab === 'audit' ? (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-white/10 bg-black/30 p-3">
              <div className="text-slate-400">Blockstates</div>
              <div className="font-mono-tabular mt-1 text-lg font-semibold text-white">
                {mcManifest?.blockstates.length ?? 0}
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-black/30 p-3">
              <div className="text-slate-400">Modelle (Block / Item)</div>
              <div className="font-mono-tabular mt-1 text-lg font-semibold text-white">
                {mcManifest?.blockModels.length ?? 0} / {mcManifest?.itemModels.length ?? 0}
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-black/30 p-3">
              <div className="text-slate-400">Texturen · Fonts · Shader</div>
              <div className="font-mono-tabular mt-1 text-lg font-semibold text-white">
                {mcManifest?.textures.length ?? 0} · {mcManifest?.fonts.length ?? 0} · {mcManifest?.shaders.length ?? 0}
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-2 font-semibold text-slate-200">
              Dokumentierte fehlende Ressourcen &amp; Basisverträge
            </h3>
            <div className="divide-y divide-white/10 rounded-lg border border-white/10 bg-black/30">
              {audit?.missingPlanItems.map((entry) => (
                <div key={entry.id} className="p-3">
                  <div className="font-mono-tabular font-semibold text-amber-300">{entry.id}</div>
                  <div className="mt-1 text-slate-300">{entry.reason}</div>
                </div>
              ))}
            </div>
          </div>

          {audit && audit.missingReferences.length > 0 && (
            <div>
              <h3 className="mb-2 font-semibold text-rose-300">
                Laufzeit-Referenzen ohne Datei
              </h3>
              <ul className="space-y-1 rounded-lg border border-rose-500/30 bg-rose-950/20 p-3 font-mono-tabular text-rose-200">
                {audit.missingReferences.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="grid flex-1 min-h-0 grid-cols-1 md:grid-cols-[220px_1fr]">
          {/* Catalog List */}
          <div className="overflow-y-auto border-b border-white/10 p-2 md:border-r md:border-b-0">
            {filteredItems.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                Keine passenden Ressourcen gefunden.
              </div>
            ) : (
              <div className="space-y-1">
                {filteredItems.map((item) => {
                  const active = item.id.equals(selectedItem.id);
                  const isBlock = item.getBlock() !== null;
                  return (
                    <button
                      key={item.id.toString()}
                      type="button"
                      onClick={() => handleSelectItem(item)}
                      className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/60'
                          : 'text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      <span className="truncate font-medium">{item.displayName}</span>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {isBlock ? 'Block' : 'Item'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3D Preview & BlockState Controls */}
          <div className="flex flex-col overflow-y-auto p-4 gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-sm font-semibold text-white">
                  {selectedItem.displayName}
                </h3>
                <div className="font-mono-tabular text-[11px] text-slate-400">
                  {selectedItem.id.toString()}
                  {selectedState?.getVariantKey() ? `[${selectedState.getVariantKey()}]` : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!minecraft) return;
                  await minecraft.equipItemToActiveSlot(selectedItem, selectedState ?? undefined);
                  setEquippedNotice(`Slot ${(snapshot?.selectedSlot ?? 0) + 1} aktualisiert`);
                }}
                className="rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
              >
                In Hotbar
              </button>
            </div>

            {equippedNotice && (
              <div className="text-xs font-medium text-emerald-300">{equippedNotice}</div>
            )}

            {/* Interactive 3D Preview powered by shared ModelResolver */}
            <div className="relative flex flex-col items-center justify-center rounded-lg border border-white/10 bg-[#080a0f] p-3">
              <canvas
                ref={previewCanvasRef}
                width={224}
                height={224}
                onPointerDown={(e) => {
                  dragRef.current = {active: true, lastX: e.clientX, lastY: e.clientY};
                  (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (!dragRef.current.active) return;
                  const dx = e.clientX - dragRef.current.lastX;
                  const dy = e.clientY - dragRef.current.lastY;
                  dragRef.current.lastX = e.clientX;
                  dragRef.current.lastY = e.clientY;
                  setPreviewYaw((y) => y + dx * 0.015);
                  setPreviewPitch((p) => Math.max(-1.2, Math.min(1.2, p + dy * 0.015)));
                }}
                onPointerUp={() => {
                  dragRef.current.active = false;
                }}
                className="pixelated h-[196px] w-[196px] cursor-grab active:cursor-grabbing"
              />
              <span className="mt-1 text-[11px] text-slate-400">
                Ziehen zum Drehen · Live Three.js-Vorschau
              </span>
            </div>

            {/* Dynamic BlockState Property Switchers */}
            {selectedState && selectedState.getProperties().length > 0 && (
              <div className="space-y-2 rounded-lg border border-white/10 bg-black/30 p-3">
                <div className="text-xs font-semibold text-slate-200">BlockState-Eigenschaften</div>
                {selectedState.getProperties().map((prop) => {
                  const currentVal = selectedState.getValue(prop);
                  return (
                    <div key={prop.getName()} className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tabular text-xs text-slate-300">{prop.getName()}</span>
                      <div className="flex flex-wrap gap-1">
                        {prop.getPossibleValues().map((val: PropertyValue) => {
                          const isCurrent = currentVal === val;
                          return (
                            <button
                              key={String(val)}
                              type="button"
                              onClick={() => setSelectedState(selectedState.setValue(prop, val))}
                              className={`rounded px-2 py-1 text-xs font-mono-tabular transition-colors ${
                                isCurrent
                                  ? 'bg-amber-500 font-semibold text-slate-950'
                                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              {prop.getNameForValue(val)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Resolved Model & Texture Bindings */}
            {resolvedInfo && (
              <div className="space-y-1.5 rounded-lg border border-white/10 bg-black/30 p-3 text-xs">
                <div className="font-semibold text-slate-200">Aufgelöste Modellkette</div>
                <div className="font-mono-tabular text-[11px] text-slate-300">
                  {resolvedInfo.parentChain.join(' → ')}
                </div>
                <div className="pt-1 font-semibold text-slate-200">Texturen</div>
                <div className="space-y-0.5 font-mono-tabular text-[11px] text-slate-400">
                  {Object.entries(resolvedInfo.textures).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-2">
                      <span className="text-slate-300">#{k}</span>
                      <span className="truncate">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
