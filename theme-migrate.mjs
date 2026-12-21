#!/usr/bin/env node
/**
 * Build Bharat: turns the hard-coded dark colours in your CSS into theme variables,
 * adds the light palette, and puts the toggle button into the layouts.
 *
 * Run from the project root (the folder with package.json):   node theme-migrate.mjs
 * Safe to run twice. It only edits files under src/.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? process.cwd());
const src = path.join(root, 'src');
if (!fs.existsSync(path.join(src, 'app'))) {
  console.error(`No src/app found in ${root}. Run this from the project root.`);
  process.exit(1);
}

// ------------------------------------------------------------------ palettes
const DARK = {
  '--bg': '#15100d', '--bg-soft': '#1b1411', '--surface': '#211814', '--surface-2': '#241812',
  '--card': '#1b130f', '--panel': '#110b08', '--inset': '#140d0a', '--table-head': '#21160f',
  '--border': '#3a2a20', '--track': '#2a1d15', '--track-strong': '#5a4a3e',
  '--bar-pending': '#4a3d34', '--bar-done': '#8a7a6e',
  '--text': '#fbefe2', '--text-soft': '#e7d6c6', '--muted': '#bfa48f',
  '--accent': '#ffb27a', '--accent-fill': '#ffb27a', '--accent-ink': '#1a0e08', '--accent-rgb': '255, 178, 122',
  '--glow-rgb': '255, 140, 70', '--panel-rgb': '17, 11, 8', '--ink-rgb': '255, 255, 255',
  '--danger': '#ff9a9a',
  '--st-blue': '142, 197, 255', '--st-teal': '90, 209, 198', '--st-green': '123, 216, 143', '--st-red': '255, 154, 154',
  '--sk-fill': '#16100c', '--hill-fill': '#120b08'
};
const LIGHT = {
  '--bg': '#fbf6f0', '--bg-soft': '#f4ebe1', '--surface': '#ffffff', '--surface-2': '#f6ede3',
  '--card': '#ffffff', '--panel': '#ffffff', '--inset': '#f3e7da', '--table-head': '#f6ece1',
  '--border': '#e6d7c8', '--track': '#eadccc', '--track-strong': '#cdb9a5',
  '--bar-pending': '#dccdbd', '--bar-done': '#a8927e',
  '--text': '#2a1a10', '--text-soft': '#4a382b', '--muted': '#6f5b4b',
  '--accent': '#b84f0b', '--accent-fill': '#ffb27a', '--accent-ink': '#1a0e08', '--accent-rgb': '184, 79, 11',
  '--glow-rgb': '255, 160, 90', '--panel-rgb': '255, 255, 255', '--ink-rgb': '70, 45, 25',
  '--danger': '#b3261e',
  '--st-blue': '31, 111, 181', '--st-teal': '15, 127, 118', '--st-green': '29, 122, 54', '--st-red': '179, 38, 30',
  '--sk-fill': '#fffdf9', '--hill-fill': '#f1e2d0'
};

// ------------------------------------------------------------------ colour replacements
const HEX = {
  '#1b130f': 'var(--card)', '#1c1410': 'var(--card)', '#241812': 'var(--surface-2)',
  '#110b08': 'var(--panel)', '#130d0a': 'var(--panel)', '#140d0a': 'var(--inset)',
  '#120b08': 'var(--hill-fill)', '#16100c': 'var(--sk-fill)', '#21160f': 'var(--table-head)',
  '#2a1d15': 'var(--track)', '#3a2a20': 'var(--track)', '#5a4a3e': 'var(--track-strong)',
  '#4a3d34': 'var(--bar-pending)', '#8a7a6e': 'var(--bar-done)',
  '#fbefe2': 'var(--text)', '#e7d6c6': 'var(--text-soft)', '#e7cdb8': 'var(--text-soft)', '#bfa48f': 'var(--muted)',
  '#ff9a9a': 'var(--danger)', '#8ec5ff': 'rgb(var(--st-blue))', '#5ad1c6': 'rgb(var(--st-teal))', '#7bd88f': 'rgb(var(--st-green))'
};
const RGBA = [
  [/drop-shadow\(([^)]*?)rgba\(\s*255\s*,\s*178\s*,\s*122\s*,\s*([\d.]+)\s*\)/g, 'drop-shadow($1rgba(var(--glow-rgb), $2)'],
  [/rgba\(\s*255\s*,\s*178\s*,\s*122\s*,/g, 'rgba(var(--accent-rgb),'],
  [/rgba\(\s*255\s*,\s*140\s*,\s*70\s*,/g, 'rgba(var(--glow-rgb),'],
  [/rgba\(\s*(?:14\s*,\s*9\s*,\s*7|20\s*,\s*13\s*,\s*10)\s*,/g, 'rgba(var(--panel-rgb),'],
  [/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,/g, 'rgba(var(--ink-rgb),'],
  [/rgba\(\s*142\s*,\s*197\s*,\s*255\s*,/g, 'rgba(var(--st-blue),'],
  [/rgba\(\s*90\s*,\s*209\s*,\s*198\s*,/g, 'rgba(var(--st-teal),'],
  [/rgba\(\s*123\s*,\s*216\s*,\s*143\s*,/g, 'rgba(var(--st-green),'],
  [/rgba\(\s*255\s*,\s*154\s*,\s*154\s*,/g, 'rgba(var(--st-red),']
];

function convert(css) {
  // accent colour: peach fill for backgrounds, theme accent for text and lines
  css = css.replace(/([\w-]+)(\s*:\s*)([^;{}]*)/g, (m, prop, sep, val) => {
    const isBg = /^background(-color)?$/.test(prop);
    if (/#ffb27a/i.test(val)) val = val.replace(/#ffb27a/gi, isBg ? 'var(--accent-fill)' : 'var(--accent)');
    if (isBg) val = val.replace(/var\(--accent\)/g, 'var(--accent-fill)');
    return prop + sep + val;
  });
  for (const [re, to] of RGBA) css = css.replace(re, to);
  for (const [hex, v] of Object.entries(HEX)) css = css.replace(new RegExp(hex + '(?![0-9a-fA-F])', 'gi'), v);
  return css;
}

// ------------------------------------------------------------------ styles.css :root block
const ROOT_RE = /:root(\[[^\]]*\])?\s*\{[^}]*\}/g;

function patchRoot(css) {
  if (/\[data-theme=['"]light['"]\]/.test(css)) return css;           // already done
  const first = css.match(/:root\s*\{([^}]*)\}/);
  const existing = {};
  if (first) for (const m of first[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) existing[m[1]] = m[2].trim();
  const dark = { ...DARK, ...existing };                                // your own dark values win
  const block = (sel, vars, scheme) =>
    `${sel} {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n  color-scheme: ${scheme};\n}\n`;
  const themed = block(':root', dark, 'dark') + '\n' + block(":root[data-theme='light']", LIGHT, 'light');
  return first ? css.replace(/:root\s*\{[^}]*\}/, themed) : themed + '\n' + css;
}

// ------------------------------------------------------------------ helpers
const changed = [], warnings = [];
const rel = (f) => path.relative(root, f).replaceAll('\\', '/');
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}
function edit(file, fn) {
  const before = fs.readFileSync(file, 'utf8');
  const after = fn(before);
  if (after !== before) { fs.writeFileSync(file, after); changed.push(rel(file)); }
}
function insertBefore(file, markers, text, label) {
  if (!fs.existsSync(file)) return warnings.push(`${label}: ${rel(file)} not found`);
  edit(file, (s) => {
    if (s.includes('<app-theme-toggle')) return s;
    for (const m of markers) { const i = s.indexOf(m); if (i >= 0) return s.slice(0, i) + text + s.slice(i); }
    warnings.push(`${label}: could not find a place in ${rel(file)}. Add <app-theme-toggle /> by hand.`);
    return s;
  });
}
function addToImports(file) {
  if (!fs.existsSync(file)) return;
  edit(file, (s) => {
    if (s.includes('ThemeToggleComponent')) return s;
    if (!/imports:\s*\[/.test(s)) { warnings.push(`${rel(file)}: no imports array, add ThemeToggleComponent by hand.`); return s; }
    const toRoot = path.relative(path.dirname(file), path.join(src, 'app', 'components', 'theme-toggle', 'theme-toggle.component')).replaceAll('\\', '/');
    const imp = `import { ThemeToggleComponent } from '${toRoot.startsWith('.') ? toRoot : './' + toRoot}';\n`;
    const lastImport = [...s.matchAll(/^import .*;\s*$/gm)].pop();
    s = s.replace(/imports:\s*\[/, 'imports: [ThemeToggleComponent, ');
    return lastImport ? s.slice(0, lastImport.index + lastImport[0].length) + '\n' + imp.trimEnd() + s.slice(lastImport.index + lastImport[0].length) : imp + s;
  });
}

// ------------------------------------------------------------------ 1. colours in every css file
const cssFiles = walk(src).filter((f) => f.endsWith('.css'));
for (const f of cssFiles) {
  edit(f, (css) => {
    if (path.basename(f) === 'styles.css') {
      css = patchRoot(css);
      const parts = css.split(ROOT_RE);                                   // leave the variable blocks alone
      const blocks = css.match(ROOT_RE) ?? [];
      return parts.map((p, i) => convert(p ?? '') + (blocks[i] ?? '')).join('');
    }
    return convert(css);
  });
}

// ------------------------------------------------------------------ 2. index.html: no flash of the wrong theme
const indexHtml = path.join(src, 'index.html');
if (fs.existsSync(indexHtml)) edit(indexHtml, (s) => {
  s = s.replace(/<meta name="color-scheme" content="dark">/, '<meta name="color-scheme" content="dark light">');
  if (s.includes('buildbharat_theme')) return s;
  const script = `  <script>\n    (function () {\n      var t = 'dark';\n      try { var s = localStorage.getItem('buildbharat_theme'); if (s === 'light' || s === 'dark') t = s; } catch (e) {}\n      document.documentElement.setAttribute('data-theme', t);\n      document.documentElement.style.colorScheme = t;\n    })();\n  </script>\n`;
  return s.replace('</head>', script + '</head>');
});

// ------------------------------------------------------------------ 3. toggle button in the layouts
const page = (...p) => path.join(src, 'app', ...p);
const toggle = '<app-theme-toggle />\n      ';
for (const shell of ['builder/builder-shell/builder-shell', 'contractor/contractor-shell/contractor-shell', 'admin/admin-shell/admin-shell']) {
  insertBefore(page('pages', shell + '.component.html'), ['<div class="user">'], toggle, shell);
  addToImports(page('pages', shell + '.component.ts'));
}
insertBefore(page('components', 'navbar', 'navbar.component.html'),
  ['@if (auth.isLoggedIn())', 'routerLink="/login"'], toggle, 'navbar');
addToImports(page('components', 'navbar', 'navbar.component.ts'));

// ------------------------------------------------------------------ report
const left = new Map();
for (const f of cssFiles) {
  let css = fs.readFileSync(f, 'utf8');
  css = css.replace(ROOT_RE, '');
  for (const m of css.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    const k = rel(f); left.set(k, [...(left.get(k) ?? []), m[0]]);
  }
}
console.log(`\nUpdated ${changed.length} file(s):`); changed.forEach((f) => console.log('  ' + f));
if (left.size) {
  console.log('\nColours still written directly (check these look right in light mode):');
  for (const [f, v] of left) console.log(`  ${f}: ${[...new Set(v)].join(', ')}`);
}
if (warnings.length) { console.log('\nNeeds your attention:'); warnings.forEach((w) => console.log('  - ' + w)); }
console.log('\nDone. Run: npm start');
