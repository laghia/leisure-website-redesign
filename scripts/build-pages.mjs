/**
 * Build a GitHub Pages tree under docs/:
 * - copy static site files
 * - rewrite root-absolute URLs for the Pages base path
 * - inject password gate (hash from .env.pages)
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(root, 'pages.config.json'), 'utf-8'));
const outDir = join(root, config.outDir || 'docs');
const base = config.base.endsWith('/') ? config.base : `${config.base}/`;

const COPY_ENTRIES = [
  'index.html',
  'travel-experiences.html',
  'travel-experiences',
  'assets',
];

function loadEnvPages() {
  const envPath = join(root, '.env.pages');
  if (!existsSync(envPath)) return {};
  const env = {};
  for (const line of readFileSync(envPath, 'utf-8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
  }
  return env;
}

function resolveAccessHash(env) {
  if (env.SITE_ACCESS_HASH) return env.SITE_ACCESS_HASH;
  if (env.SITE_ACCESS_PASSWORD) {
    return createHash('sha256').update(env.SITE_ACCESS_PASSWORD).digest('hex');
  }
  return null;
}

function shouldSkipCopiedPath(absPath) {
  const rel = relative(root, absPath).split(/[/\\]/).join('/');
  if (rel.startsWith('assets/images/')) {
    const name = rel.slice('assets/images/'.length).split('/')[0];
    if (name.startsWith('_')) return true;
  }
  return false;
}

function copyTree(src, dest) {
  const st = statSync(src);
  if (st.isDirectory()) {
    mkdirSync(dest, { recursive: true });
    for (const name of readdirSync(src)) {
      copyTree(join(src, name), join(dest, name));
    }
    return;
  }
  if (shouldSkipCopiedPath(src)) return;
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(src, dest);
}

function rewriteRootAbsolute(content, fileBase) {
  // href="/x", src="/x", url(/x), content="0; url=/x"
  const basePath = fileBase.replace(/^\/|\/$/g, '');
  return content.replace(/(["'(=])\/(?!\/)/g, (full, prefix, offset, str) => {
    const rest = str.slice(offset + full.length);
    if (
      rest.startsWith(`${basePath}/`) ||
      rest === basePath ||
      rest.startsWith(`${basePath}"`) ||
      rest.startsWith(`${basePath}'`) ||
      rest.startsWith(`${basePath})`)
    ) {
      return full;
    }
    return `${prefix}${fileBase}`;
  });
}

function walkFiles(dir, exts, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    const st = statSync(abs);
    if (st.isDirectory()) walkFiles(abs, exts, out);
    else if (exts.includes(extname(name).toLowerCase())) out.push(abs);
  }
  return out;
}

function injectGate(html, accessHash) {
  if (!accessHash) return html;

  const cssHref = `${base}assets/css/site-access.css`;
  const jsSrc = `${base}assets/js/site-access.js`;
  const boot = `<script>window.__SITE_ACCESS__=${JSON.stringify({
    hash: accessHash,
    storageKey: 'racv-leisure-pages-access',
  })};</script>
<link rel="stylesheet" href="${cssHref}">
<script src="${jsSrc}" defer></script>`;

  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `${boot}\n</head>`);
  }
  return `${boot}\n${html}`;
}

const env = loadEnvPages();
const accessHash = resolveAccessHash(env);

if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

for (const entry of COPY_ENTRIES) {
  const src = join(root, entry);
  if (!existsSync(src)) {
    console.warn(`Skip missing: ${entry}`);
    continue;
  }
  copyTree(src, join(outDir, entry));
}

// Gate assets (Pages-only)
mkdirSync(join(outDir, 'assets/css'), { recursive: true });
mkdirSync(join(outDir, 'assets/js'), { recursive: true });
copyFileSync(
  join(root, 'scripts/pages-gate/site-access.css'),
  join(outDir, 'assets/css/site-access.css'),
);
copyFileSync(
  join(root, 'scripts/pages-gate/site-access.js'),
  join(outDir, 'assets/js/site-access.js'),
);

const textExts = ['.html', '.css', '.js', '.svg', '.mjs'];
for (const file of walkFiles(outDir, textExts)) {
  let content = readFileSync(file, 'utf-8');
  content = rewriteRootAbsolute(content, base);
  if (extname(file).toLowerCase() === '.html') {
    content = injectGate(content, accessHash);
  }
  writeFileSync(file, content);
}

writeFileSync(join(outDir, '.nojekyll'), '\n');
const indexPath = join(outDir, 'index.html');
if (existsSync(indexPath)) {
  copyFileSync(indexPath, join(outDir, '404.html'));
}

console.log(`GitHub Pages build ready in ./${config.outDir}/`);
console.log(`Base path: ${base}`);
console.log(accessHash ? 'Password gate: enabled' : 'Password gate: disabled (no SITE_ACCESS_HASH)');
