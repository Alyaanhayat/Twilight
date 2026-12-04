process.env.NODE_ENV = 'production';

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const tmpDir = path.join(rootDir, '.singlefile-tmp');
const publicDir = path.join(rootDir, 'public');
const outHtmlPath = path.join(rootDir, 'twilight.html');
const publicHtmlPath = path.join(publicDir, 'twilight.html');

const MIME_BY_EXT = {
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

function toDataUri(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
  const buf = fs.readFileSync(filePath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

async function main() {
  fs.rmSync(tmpDir, { recursive: true, force: true });

  await build({
    root: rootDir,
    mode: 'production',
    base: './',
    publicDir: false,
    plugins: [react()],
    logLevel: 'warn',
    build: {
      outDir: '.singlefile-tmp',
      emptyOutDir: true,
      cssCodeSplit: false,
      assetsInlineLimit: 100_000_000,
      rollupOptions: {
        output: {
          format: 'iife',
          inlineDynamicImports: true,
          entryFileNames: 'bundle.js',
          assetFileNames: 'bundle.[ext]',
        },
      },
    },
  });

  const htmlRaw = fs.readFileSync(path.join(tmpDir, 'index.html'), 'utf8');
  const tmpFiles = walkFiles(tmpDir);
  const jsFile = tmpFiles.find((f) => f.endsWith('.js'));
  const cssFile = tmpFiles.find((f) => f.endsWith('.css'));

  if (!jsFile) {
    throw new Error('Could not find compiled JavaScript bundle in .singlefile-tmp');
  }

  let jsCode = fs.readFileSync(jsFile, 'utf8');
  let cssCode = cssFile ? fs.readFileSync(cssFile, 'utf8') : '';

  // Inline all referenced assets from /public (fonts, screenshots, favicon)
  const publicFiles = walkFiles(publicDir);
  let faviconDataUri = '';

  for (const filePath of publicFiles) {
    const relFromPublic = '/' + path.relative(publicDir, filePath).replace(/\\/g, '/');
    if (relFromPublic === '/twilight.html') continue;

    if (relFromPublic === '/favicon.svg') {
      faviconDataUri = toDataUri(filePath);
      continue;
    }

    if (cssCode.includes(relFromPublic)) {
      const dataUri = toDataUri(filePath);
      cssCode = cssCode.split(relFromPublic).join(dataUri);
    }

    if (jsCode.includes(relFromPublic)) {
      const dataUri = toDataUri(filePath);
      jsCode = jsCode.split(relFromPublic).join(dataUri);
    }
  }

  // Escape literal closing </script sequences so inline HTML parser never breaks
  jsCode = jsCode.replace(/<\/script/gi, '<\\/script');

  // Build final standalone HTML
  let finalHtml = htmlRaw
    .replace(/<html\b/i, '<html data-standalone="true"')
    .replace(/<link[^>]*rel=["']stylesheet["'][^>]*>\s*/gi, '')
    .replace(/<script[^>]*src=["'][^"']*["'][^>]*><\/script>\s*/gi, '');

  if (faviconDataUri) {
    finalHtml = finalHtml.replace(
      /href=["']\/favicon\.svg["']/i,
      () => `href="${faviconDataUri}"`
    );
  }

  if (cssCode) {
    finalHtml = finalHtml.replace(
      '</head>',
      () => `  <style>\n${cssCode}\n    </style>\n  </head>`
    );
  }

  finalHtml = finalHtml.replace(
    '</body>',
    () => `  <script>\n${jsCode}\n    </script>\n  </body>`
  );

  fs.writeFileSync(outHtmlPath, finalHtml, 'utf8');
  fs.writeFileSync(publicHtmlPath, finalHtml, 'utf8');
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const sizeMb = (fs.statSync(outHtmlPath).size / (1024 * 1024)).toFixed(2);
  console.log(
    `Built standalone single-file HTML: ${outHtmlPath} and ${publicHtmlPath} (${sizeMb} MB)`
  );
}

main().catch((err) => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.error(err);
  process.exit(1);
});
