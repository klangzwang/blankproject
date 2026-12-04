// Minecraft-Klasse für Minecraft-Client und Client-Funktionalität: GuiGraphics.
import type {ItemStackSnapshot} from '../Minecraft.ts';

export class GuiGraphics {
  private static readonly STYLE_ID = 'mc-gui-styles';

  public static ensureStyles(): void {
    if (document.getElementById(GuiGraphics.STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = GuiGraphics.STYLE_ID;
    style.textContent = `
      :root {
        --mc-bg: #0d1017;
        --mc-surface: rgba(13, 16, 23, 0.86);
        --mc-surface-solid: #151a24;
        --mc-slot: #1b2230;
        --mc-slot-hover: #253044;
        --mc-border: rgba(148, 163, 184, 0.24);
        --mc-border-strong: rgba(226, 232, 240, 0.36);
        --mc-primary: #f59e0b;
        --mc-text: #f1f5f9;
        --mc-muted: #94a3b8;
        --mc-xp: #84cc16;
        --mc-danger: #ef4444;
        --mc-font-display: 'Chakra Petch', sans-serif;
        --mc-font-body: 'Plus Jakarta Sans', sans-serif;
        --mc-font-mono: 'JetBrains Mono', monospace;
      }

      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: #0d1017;
      }

      .mc-root {
        position: relative;
        width: 100vw;
        height: 100vh;
        overflow: hidden;
        background: var(--mc-bg);
        color: var(--mc-text);
        font-family: var(--mc-font-body);
        user-select: none;
      }

      .mc-viewport {
        position: absolute;
        inset: 0;
        z-index: 0;
      }

      .mc-hud-layer {
        position: absolute;
        inset: 0;
        z-index: 10;
        pointer-events: none;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 12px 16px;
      }

      .mc-top-bar {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
      }

      .mc-panel {
        background: var(--mc-surface);
        border: 1px solid var(--mc-border);
        border-radius: 4px;
        backdrop-filter: blur(8px);
        pointer-events: auto;
      }

      .mc-telemetry-bar {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px 10px;
        font-family: var(--mc-font-mono);
        font-size: 12px;
        line-height: 1.3;
      }

      .mc-controls-bar {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        padding: 5px;
      }

      .mc-btn {
        appearance: none;
        background: #1e2636;
        color: var(--mc-text);
        border: 1px solid var(--mc-border);
        border-radius: 3px;
        padding: 5px 10px;
        font-family: var(--mc-font-display);
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.03em;
        cursor: pointer;
        transition: border-color 120ms ease, background-color 120ms ease, color 120ms ease;
      }

      .mc-btn:hover {
        background: #283349;
        border-color: var(--mc-border-strong);
      }

      .mc-btn.is-active {
        background: rgba(245, 158, 11, 0.16);
        border-color: var(--mc-primary);
        color: #fcd34d;
      }

      .mc-center-hint {
        position: absolute;
        top: 56px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        pointer-events: none;
      }

      .mc-hint-box {
        background: var(--mc-surface);
        border: 1px solid var(--mc-border);
        border-radius: 4px;
        padding: 6px 12px;
        font-size: 12px;
        color: var(--mc-muted);
        backdrop-filter: blur(8px);
      }

      .mc-target-box {
        background: var(--mc-surface);
        border: 1px solid var(--mc-border);
        border-radius: 4px;
        padding: 5px 10px;
        font-family: var(--mc-font-mono);
        font-size: 11px;
        color: var(--mc-text);
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .mc-crosshair {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 18px;
        height: 18px;
        transform: translate(-50%, -50%);
        pointer-events: none;
      }

      .mc-crosshair::before,
      .mc-crosshair::after {
        content: '';
        position: absolute;
        background: rgba(248, 250, 252, 0.9);
        mix-blend-mode: difference;
      }

      .mc-crosshair::before {
        left: 8px;
        top: 1px;
        width: 2px;
        height: 16px;
      }

      .mc-crosshair::after {
        left: 1px;
        top: 8px;
        width: 16px;
        height: 2px;
      }

      .mc-bottom-hud {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        margin-bottom: 4px;
      }

      .mc-held-label {
        min-height: 18px;
        font-family: var(--mc-font-display);
        font-size: 13px;
        font-weight: 600;
        color: #f8fafc;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9);
        letter-spacing: 0.04em;
      }

      .mc-status-stack {
        width: 404px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .mc-vitals-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .mc-vitals-left {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .mc-status-canvas {
        display: block;
        width: 162px;
        height: 16px;
        image-rendering: pixelated;
      }

      .mc-xp-wrap {
        position: relative;
        width: 404px;
        height: 7px;
        background: rgba(15, 23, 42, 0.92);
        border: 1px solid rgba(148, 163, 184, 0.35);
        border-radius: 2px;
      }

      .mc-xp-fill {
        height: 100%;
        background: var(--mc-xp);
        transition: width 120ms ease;
      }

      .mc-xp-level {
        position: absolute;
        left: 50%;
        top: -13px;
        transform: translateX(-50%);
        font-family: var(--mc-font-mono);
        font-size: 11px;
        font-weight: 600;
        color: #bef264;
        text-shadow: 0 1px 2px #000;
      }

      .mc-hotbar {
        display: grid;
        grid-template-columns: repeat(9, 42px);
        gap: 3px;
        padding: 4px;
        background: var(--mc-surface);
        border: 1px solid var(--mc-border-strong);
        border-radius: 4px;
        pointer-events: auto;
      }

      .mc-slot {
        position: relative;
        width: 42px;
        height: 42px;
        background: var(--mc-slot);
        border: 1px solid rgba(148, 163, 184, 0.22);
        border-radius: 2px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 90ms ease, border-color 90ms ease;
      }

      .mc-slot:hover {
        background: var(--mc-slot-hover);
        border-color: rgba(226, 232, 240, 0.48);
      }

      .mc-slot.is-selected {
        border: 2px solid var(--mc-primary);
        background: rgba(245, 158, 11, 0.14);
      }

      .mc-slot-img {
        width: 30px;
        height: 30px;
        object-fit: contain;
        image-rendering: pixelated;
        pointer-events: none;
      }

      .mc-slot-fallback {
        font-family: var(--mc-font-mono);
        font-size: 9px;
        color: var(--mc-muted);
        text-align: center;
        line-height: 1.05;
        padding: 2px;
        pointer-events: none;
      }

      .mc-slot-key {
        position: absolute;
        top: 1px;
        left: 3px;
        font-family: var(--mc-font-mono);
        font-size: 9px;
        color: rgba(148, 163, 184, 0.65);
        pointer-events: none;
      }

      .mc-slot-count {
        position: absolute;
        right: 3px;
        bottom: 1px;
        font-family: var(--mc-font-mono);
        font-size: 11px;
        font-weight: 600;
        color: #f8fafc;
        text-shadow: 1px 1px 0 #000;
        pointer-events: none;
      }

      .mc-slot-hint {
        font-family: var(--mc-font-mono);
        font-size: 9px;
        color: rgba(148, 163, 184, 0.38);
        text-transform: uppercase;
        pointer-events: none;
      }

      .mc-screen-layer {
        position: absolute;
        inset: 0;
        z-index: 30;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(7, 10, 15, 0.66);
        backdrop-filter: blur(4px);
      }

      .mc-screen-layer.is-open {
        display: flex;
      }

      .mc-inventory-card {
        background: var(--mc-surface-solid);
        border: 1px solid var(--mc-border-strong);
        border-radius: 5px;
        padding: 16px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .mc-inv-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid var(--mc-border);
        padding-bottom: 8px;
      }

      .mc-inv-title {
        font-family: var(--mc-font-display);
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.04em;
      }

      .mc-inv-top {
        display: flex;
        align-items: flex-start;
        gap: 16px;
      }

      .mc-armor-col {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .mc-avatar-box {
        width: 153px;
        height: 210px;
        background: #0b0e14;
        border: 1px solid var(--mc-border);
        border-radius: 3px;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }

      .mc-avatar-canvas {
        width: 153px;
        height: 210px;
        display: block;
      }

      .mc-crafting-area {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .mc-crafting-label {
        font-family: var(--mc-font-display);
        font-size: 12px;
        color: var(--mc-muted);
        letter-spacing: 0.04em;
      }

      .mc-crafting-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .mc-craft-grid {
        display: grid;
        grid-template-columns: repeat(2, 42px);
        gap: 4px;
      }

      .mc-craft-arrow {
        font-family: var(--mc-font-mono);
        font-size: 18px;
        color: var(--mc-primary);
      }

      .mc-inv-grid {
        display: grid;
        grid-template-columns: repeat(9, 42px);
        gap: 4px;
      }

      .mc-inv-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 20px;
        font-size: 12px;
        color: var(--mc-muted);
      }

      .mc-carried-cursor {
        position: fixed;
        z-index: 60;
        pointer-events: none;
        display: none;
        transform: translate(-50%, -50%);
      }

      .mc-inspector-drawer {
        position: absolute;
        top: 56px;
        right: 16px;
        bottom: 92px;
        width: 320px;
        z-index: 25;
        display: none;
        flex-direction: column;
        gap: 10px;
        padding: 12px;
        background: var(--mc-surface-solid);
        border: 1px solid var(--mc-border-strong);
        border-radius: 4px;
        overflow: hidden;
      }

      .mc-inspector-drawer.is-open {
        display: flex;
      }

      .mc-inspector-preview-wrap {
        display: flex;
        gap: 10px;
        align-items: center;
        padding: 8px;
        background: #0b0e14;
        border: 1px solid var(--mc-border);
        border-radius: 3px;
      }

      .mc-inspector-canvas {
        width: 96px;
        height: 96px;
        background: #090c11;
        border: 1px solid var(--mc-border);
        border-radius: 2px;
        flex-shrink: 0;
      }

      .mc-inspector-list {
        flex: 1;
        overflow-y: auto;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 4px;
        padding-right: 2px;
      }

      .mc-inspector-item {
        text-align: left;
        background: #1b2230;
        border: 1px solid var(--mc-border);
        border-radius: 3px;
        padding: 5px 7px;
        color: var(--mc-text);
        font-size: 11px;
        cursor: pointer;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .mc-inspector-item:hover {
        border-color: var(--mc-border-strong);
      }

      .mc-inspector-item.is-selected {
        border-color: var(--mc-primary);
        background: rgba(245, 158, 11, 0.14);
      }

      .mc-banner-overlay {
        position: absolute;
        inset: 0;
        z-index: 50;
        background: rgba(13, 16, 23, 0.92);
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: var(--mc-font-display);
        font-size: 16px;
        color: var(--mc-text);
      }
    `;
    document.head.appendChild(style);
  }

  public static createEl<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className?: string,
    text?: string,
  ): HTMLElementTagNameMap[K] {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  public static renderStackIntoSlot(
    slotEl: HTMLElement,
    stack: Pick<ItemStackSnapshot, 'itemId' | 'displayName' | 'count' | 'iconUrl'>,
    keyLabel?: string,
    emptyHint?: string,
  ): void {
    slotEl.innerHTML = '';

    if (keyLabel) {
      slotEl.appendChild(GuiGraphics.createEl('span', 'mc-slot-key', keyLabel));
    }

    if (!stack.itemId || stack.count <= 0) {
      if (emptyHint) {
        slotEl.appendChild(GuiGraphics.createEl('span', 'mc-slot-hint', emptyHint));
      }
      slotEl.title = emptyHint ? `Leer (${emptyHint})` : 'Leer';
      return;
    }

    if (stack.iconUrl) {
      const img = document.createElement('img');
      img.className = 'mc-slot-img';
      img.src = stack.iconUrl;
      img.alt = stack.displayName || stack.itemId;
      slotEl.appendChild(img);
    } else {
      const shortName = stack.itemId.replace(/^minecraft:/, '').slice(0, 6);
      slotEl.appendChild(GuiGraphics.createEl('span', 'mc-slot-fallback', shortName));
    }

    if (stack.count > 1) {
      slotEl.appendChild(GuiGraphics.createEl('span', 'mc-slot-count', String(stack.count)));
    }

    slotEl.title = `${stack.displayName} (${stack.itemId})`;
  }

  public static drawStatusBarCanvas(
    canvas: HTMLCanvasElement,
    kind: 'health' | 'food' | 'armor',
    value: number,
    maxValue = 20,
  ): void {
    const w = 162;
    const h = 16;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    const icons = 10;
    const clamped = Math.max(0, Math.min(maxValue, value));

    for (let i = 0; i < icons; i++) {
      const x = i * 16 + 1;
      const y = 2;
      const thresholdFull = (i + 1) * 2;
      const thresholdHalf = i * 2 + 1;

      // Dark backing border box
      ctx.fillStyle = '#090d14';
      ctx.fillRect(x, y, 12, 12);
      ctx.fillStyle = '#253044';
      ctx.fillRect(x + 1, y + 1, 10, 10);

      const fillLevel = clamped >= thresholdFull ? 2 : clamped >= thresholdHalf ? 1 : 0;
      if (fillLevel === 0) continue;

      const fillW = fillLevel === 2 ? 10 : 5;
      if (kind === 'health') {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x + 1, y + 1, fillW, 10);
        ctx.fillStyle = '#fca5a5';
        ctx.fillRect(x + 2, y + 2, Math.min(3, fillW), 2);
      } else if (kind === 'food') {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(x + 1, y + 1, fillW, 10);
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(x + 2, y + 2, Math.min(3, fillW), 2);
      } else {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(x + 1, y + 1, fillW, 10);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x + 2, y + 2, Math.min(3, fillW), 2);
      }
    }
  }
}
