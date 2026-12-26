import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');
const assetsDir = path.join(dist, 'assets');

const MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff'
};

const dataUri = filePath => {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';
  return `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
};

const media = new Map();
for (const name of fs.readdirSync(assetsDir)) {
  if (MIME[path.extname(name).toLowerCase()]) {
    media.set(name, dataUri(path.join(assetsDir, name)));
  }
}

let html = fs.readFileSync(path.join(dist, 'app.html'), 'utf8');

html = html.replace(/<link\s+rel="modulepreload"[^>]*>\s*/g, '');

html = html.replace(/<link\s+rel="stylesheet"[^>]*href="\.\/assets\/([^"]+)"[^>]*>/g, (match, file) => {
  const cssPath = path.join(assetsDir, file);
  let css = fs.readFileSync(cssPath, 'utf8');
  css = css.replace(/url\((["']?)([^)"']+)\1\)/g, (urlMatch, quote, ref) => {
    if (/^(data:|https?:|\/\/|#)/.test(ref)) return urlMatch;
    const target = path.resolve(assetsDir, ref);
    if (!fs.existsSync(target)) return urlMatch;
    return `url(${dataUri(target)})`;
  });
  return `<style>${css}</style>`;
});

html = html.replace(/<script\s+type="module"[^>]*src="\.\/assets\/([^"]+)"[^>]*><\/script>/g, (match, file) => {
  let js = fs.readFileSync(path.join(assetsDir, file), 'utf8');
  js = js.replace(/"([A-Za-z0-9_.-]+\.(?:jpe?g|png|webp|svg))"/g, (refMatch, name) => {
    const uri = media.get(name);
    return uri ? JSON.stringify(uri) : refMatch;
  });
  js = js.replace(/<\/script/gi, '<\\/script');
  return `<script type="module">${js}</script>`;
});

if (/src="\.\/assets\/|href="\.\/assets\//.test(html)) {
  throw new Error('inline: masih ada referensi aset eksternal di index.html');
}

const out = path.join(dist, 'index.html');
fs.writeFileSync(out, html);

const publicOut = path.join(root, 'public', 'index.html');
fs.mkdirSync(path.dirname(publicOut), { recursive: true });
fs.writeFileSync(publicOut, html);
console.log(`inline: ${path.relative(root, out)} + ${path.relative(root, publicOut)} ${(fs.statSync(out).size / 1024).toFixed(0)} KB (${media.size} aset media di-inline)`);
