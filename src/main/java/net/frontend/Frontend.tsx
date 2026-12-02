/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useRef, useState} from 'react';
import {Minecraft, type ClientSnapshot} from '../minecraft/client/Minecraft.ts';
import {AssetInspectorDrawer} from './AssetInspectorDrawer.tsx';
import {InventoryScreen} from './InventoryScreen.tsx';
import {MinecraftHud} from './MinecraftHud.tsx';

export default function Frontend() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const minecraftRef = useRef<Minecraft | null>(null);
  const inventoryOpenRef = useRef(false);

  const [snapshot, setSnapshot] = useState<ClientSnapshot | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [bootError, setBootError] = useState<string | null>(null);

  const inventoryOpen = Boolean(snapshot?.inventoryOpen);
  inventoryOpenRef.current = inventoryOpen;

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const client = new Minecraft(mount);
    minecraftRef.current = client;
    const unsubscribe = client.subscribe((next) => setSnapshot(next));

    client.start().catch((err) => {
      const msg = err instanceof Error ? err.message : String(err);
      setBootError(msg);
    });

    return () => {
      unsubscribe();
      client.dispose();
      minecraftRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'KeyE') {
        e.preventDefault();
        const next = !inventoryOpenRef.current;
        if (next) {
          setInspectorOpen(false);
        }
        minecraftRef.current?.setInventoryOpen(next);
      } else if (e.code === 'KeyI' || e.code === 'Tab') {
        e.preventDefault();
        setInspectorOpen((prev) => {
          const next = !prev;
          if (next) {
            minecraftRef.current?.setInventoryOpen(false);
            minecraftRef.current?.exitPointerLock();
          }
          return next;
        });
      } else if (e.code === 'KeyC') {
        if (!inventoryOpenRef.current) {
          minecraftRef.current?.toggleCameraMode();
        }
      } else if (e.code === 'Escape') {
        setInspectorOpen(false);
        minecraftRef.current?.setInventoryOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleInspector = () => {
    setInspectorOpen((prev) => {
      const next = !prev;
      if (next) {
        minecraftRef.current?.setInventoryOpen(false);
        minecraftRef.current?.exitPointerLock();
      }
      return next;
    });
  };

  const handleToggleInventory = () => {
    const next = !inventoryOpenRef.current;
    if (next) {
      setInspectorOpen(false);
    }
    minecraftRef.current?.setInventoryOpen(next);
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0d1017]">
      {/* Isolated WebGL viewport mount */}
      <div ref={canvasMountRef} className="absolute inset-0 h-full w-full" />

      {/* Loading screen while original assets and chunk meshes initialize */}
      {(!snapshot || !snapshot.ready) && !bootError && (
        <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0d1017] text-slate-100">
          <h1 className="font-display text-2xl font-bold text-white">
            Minecraft 1.21.1 Welt wird geladen
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Blockstates, Modelle und Texturen werden aus den Ressourcen aufgebaut…
          </p>
        </div>
      )}

      {/* Explicit error or WebGL context loss fallback */}
      {(bootError || snapshot?.contextLost) && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#0d1017]/95 p-6 text-center text-slate-100">
          <h2 className="font-display text-xl font-semibold text-white">
            {snapshot?.contextLost ? 'WebGL-Kontext unterbrochen' : 'Ressourcen-Ladefehler'}
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-300">
            {bootError ?? 'Die 3D-Grafikschnittstelle wird wiederhergestellt oder kann neu geladen werden.'}
          </p>
        </div>
      )}

      {/* Minecraft HUD overlay */}
      {snapshot && snapshot.ready && (
        <MinecraftHud
          snapshot={snapshot}
          inspectorOpen={inspectorOpen}
          inventoryOpen={inventoryOpen}
          onSelectSlot={(slot) => minecraftRef.current?.selectHotbarSlot(slot)}
          onToggleCamera={() => minecraftRef.current?.toggleCameraMode()}
          onToggleTime={() => minecraftRef.current?.toggleTimeOfDay()}
          onToggleInspector={handleToggleInspector}
          onToggleInventory={handleToggleInventory}
          onResetWorld={() => minecraftRef.current?.resetWorldAndPlayer()}
          onEnterFirstPerson={() => {
            if (!inventoryOpenRef.current) {
              minecraftRef.current?.requestPointerLock();
            }
          }}
        />
      )}

      {/* Original Survival PlayerInventory (toggled via E) */}
      <InventoryScreen
        open={Boolean(snapshot?.ready && inventoryOpen)}
        minecraft={minecraftRef.current}
        snapshot={snapshot}
        onClose={() => minecraftRef.current?.setInventoryOpen(false)}
      />

      {/* Slide-over Block & Asset Inspector triggered via I / Tab */}
      <AssetInspectorDrawer
        open={inspectorOpen}
        minecraft={minecraftRef.current}
        snapshot={snapshot}
        onClose={() => setInspectorOpen(false)}
      />
    </main>
  );
}
