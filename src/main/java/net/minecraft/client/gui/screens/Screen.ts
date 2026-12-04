// Minecraft-Klasse für Minecraft-Client und Client-Funktionalität: Screen.
import type {ClientSnapshot, Minecraft} from '../../Minecraft.ts';

export abstract class Screen {
  protected minecraft!: Minecraft;
  protected host!: HTMLElement;
  protected rootEl: HTMLElement | null = null;

  public init(minecraft: Minecraft, host: HTMLElement): void {
    this.minecraft = minecraft;
    this.host = host;
  }

  public abstract render(snapshot: ClientSnapshot): void;

  public onKeyDown(_e: KeyboardEvent): boolean {
    return false;
  }

  public onClose(): void {
    this.dispose();
  }

  public dispose(): void {
    if (this.rootEl && this.rootEl.parentNode) {
      this.rootEl.parentNode.removeChild(this.rootEl);
    }
    this.rootEl = null;
  }
}
