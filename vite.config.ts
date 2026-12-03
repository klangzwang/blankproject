import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import type {Plugin} from 'vite';
import {defineConfig} from 'vite';

interface NamespaceAssetIndex {
  blockstates: string[];
  blockModels: string[];
  itemModels: string[];
  textures: string[];
  fonts: string[];
  shaders: string[];
  totalFiles: number;
}

interface AssetManifest {
  generatedAt: string;
  namespaces: Record<string, NamespaceAssetIndex>;
}

const MIME_TYPES: Record<string, string> = {
  '.json': 'application/json; charset=utf-8',
  '.mcmeta': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.vsh': 'text/plain; charset=utf-8',
  '.fsh': 'text/plain; charset=utf-8',
  '.glsl': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function scanAssetsManifest(assetsRoot: string): AssetManifest {
  const namespaces: Record<string, NamespaceAssetIndex> = {};
  if (!fs.existsSync(assetsRoot)) {
    return {generatedAt: new Date().toISOString(), namespaces};
  }

  for (const nsEntry of fs.readdirSync(assetsRoot, {withFileTypes: true})) {
    if (!nsEntry.isDirectory()) continue;
    const ns = nsEntry.name;
    const nsRoot = path.join(assetsRoot, ns);
    const index: NamespaceAssetIndex = {
      blockstates: [],
      blockModels: [],
      itemModels: [],
      textures: [],
      fonts: [],
      shaders: [],
      totalFiles: 0,
    };

    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
          continue;
        }
        if (entry.name === 'empty.txt') continue;
        const rel = path.relative(nsRoot, full).split(path.sep).join('/');
        index.totalFiles += 1;
        if (rel.startsWith('blockstates/') && rel.endsWith('.json')) {
          index.blockstates.push(rel.slice('blockstates/'.length, -'.json'.length));
        } else if (rel.startsWith('models/block/') && rel.endsWith('.json')) {
          index.blockModels.push(rel.slice('models/block/'.length, -'.json'.length));
        } else if (rel.startsWith('models/item/') && rel.endsWith('.json')) {
          index.itemModels.push(rel.slice('models/item/'.length, -'.json'.length));
        } else if (rel.startsWith('textures/') && rel.endsWith('.png')) {
          index.textures.push(rel.slice('textures/'.length, -'.png'.length));
        } else if (rel.startsWith('font/') && rel.endsWith('.json')) {
          index.fonts.push(rel.slice('font/'.length, -'.json'.length));
        } else if (rel.startsWith('shaders/')) {
          index.shaders.push(rel.slice('shaders/'.length));
        }
      }
    };

    walk(nsRoot);
    index.blockstates.sort();
    index.blockModels.sort();
    index.itemModels.sort();
    index.textures.sort();
    index.fonts.sort();
    index.shaders.sort();
    if (index.totalFiles > 0) {
      namespaces[ns] = index;
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    namespaces,
  };
}

function minecraftAssetsPlugin(): Plugin {
  const assetsRoot = path.resolve(__dirname, 'src/main/resources/assets');
  let outDir = path.resolve(__dirname, 'dist');

  return {
    name: 'minecraft-assets-resolver',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use('/assets', (req, res, next) => {
        if (!req.url) {
          next();
          return;
        }
        const cleanUrl = decodeURIComponent(req.url.split('?')[0]);
        if (cleanUrl === '/manifest.json') {
          const manifest = scanAssetsManifest(assetsRoot);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          res.end(JSON.stringify(manifest));
          return;
        }

        const relPath = cleanUrl.replace(/^\/+/, '');
        if (!relPath || relPath.includes('\0') || relPath.includes('..')) {
          res.statusCode = 403;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({error: 'Forbidden asset path'}));
          return;
        }

        const resolved = path.resolve(assetsRoot, relPath);
        if (!resolved.startsWith(assetsRoot + path.sep)) {
          res.statusCode = 403;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({error: 'Path traversal blocked'}));
          return;
        }

        if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({error: `Missing Minecraft asset: ${relPath}`}));
          return;
        }

        const ext = path.extname(resolved).toLowerCase();
        res.statusCode = 200;
        res.setHeader('Content-Type', MIME_TYPES[ext] ?? 'application/octet-stream');
        res.setHeader('Cache-Control', 'public, max-age=300');
        fs.createReadStream(resolved).pipe(res);
      });
    },
    writeBundle() {
      if (!fs.existsSync(assetsRoot)) return;
      const targetAssets = path.join(outDir, 'assets');
      fs.mkdirSync(targetAssets, {recursive: true});

      const copyRecursive = (srcDir: string, dstDir: string) => {
        fs.mkdirSync(dstDir, {recursive: true});
        for (const entry of fs.readdirSync(srcDir, {withFileTypes: true})) {
          const srcPath = path.join(srcDir, entry.name);
          const dstPath = path.join(dstDir, entry.name);
          if (entry.isDirectory()) {
            copyRecursive(srcPath, dstPath);
          } else if (entry.name !== 'empty.txt') {
            fs.copyFileSync(srcPath, dstPath);
          }
        }
      };

      copyRecursive(assetsRoot, targetAssets);
      const manifest = scanAssetsManifest(assetsRoot);
      fs.writeFileSync(path.join(targetAssets, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf-8');
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), minecraftAssetsPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
