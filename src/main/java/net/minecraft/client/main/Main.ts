import {Gui} from '../gui/Gui.ts';
import {Minecraft} from '../Minecraft.ts';

export class Main {
  private minecraft: Minecraft | null = null;
  private gui: Gui | null = null;
  private rootShell: HTMLElement | null = null;

  public static async main(hostElement?: HTMLElement | null): Promise<Main> {
    const target = hostElement ?? document.getElementById('root');
    if (!target) {
      throw new Error('Minecraft Main: Wurzel-Element #root nicht gefunden.');
    }
    const instance = new Main();
    await instance.start(target);
    return instance;
  }

  public async start(hostElement: HTMLElement): Promise<void> {
    this.dispose();

    hostElement.innerHTML = '';
    const rootShell = document.createElement('div');
    rootShell.className = 'mc-root';

    const viewport = document.createElement('div');
    viewport.className = 'mc-viewport';
    rootShell.appendChild(viewport);
    hostElement.appendChild(rootShell);

    const minecraft = new Minecraft(viewport);
    const gui = new Gui(minecraft, rootShell);

    this.rootShell = rootShell;
    this.minecraft = minecraft;
    this.gui = gui;

    await minecraft.start();
  }

  public dispose(): void {
    this.gui?.dispose();
    this.gui = null;
    this.minecraft?.dispose();
    this.minecraft = null;
    this.rootShell?.remove();
    this.rootShell = null;
  }
}
