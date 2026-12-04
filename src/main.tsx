import {Main} from './main/java/net/minecraft/client/main/Main.ts';

let activeApp: Main | null = null;

async function bootstrap(): Promise<void> {
  const root = document.getElementById('root');
  if (!root) {
    throw new Error('Wurzelcontainer #root fehlt in index.html.');
  }
  activeApp = await Main.main(root);
}

window.addEventListener('pagehide', () => {
  activeApp?.dispose();
  activeApp = null;
});

void bootstrap();
