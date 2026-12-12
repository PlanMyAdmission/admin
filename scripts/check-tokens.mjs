import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ENTRY = join(ROOT, 'app/tokens/index.css');
const SOURCE_DIRS = [
  'app',
  'views',
  'widgets',
  'features',
  'entities',
  'shared',
  'edition',
];
const THEMES = ['dark', 'light', 'warm'];
const TEXT_CONTRAST = 4.5;
const UI_CONTRAST = 3;

const failures = [];

function fail(message) {
  failures.push(message);
}

function readTokenFiles(file) {
  const root = postcss.parse(readFileSync(file, 'utf8'), { from: file });
  const imports = [];
  root.walkAtRules('import', (rule) => {
    imports.push(join(dirname(file), rule.params.replace(/['";]/g, '')));
  });
  return imports.length > 0
    ? imports.flatMap(readTokenFiles)
    : [{ file, root }];
}

function declarationsOf(root) {
  const blocks = [];
  root.walkRules((rule) => {
    if (rule.parent.type !== 'root') return;
    const values = new Map();
    rule.walkDecls((decl) => {
      if (decl.prop.startsWith('--')) values.set(decl.prop, decl.value);
    });
    blocks.push({ selector: rule.selector.replace(/\s+/g, ' '), values });
  });
  return blocks;
}

const files = readTokenFiles(ENTRY).map(({ file, root }) => ({
  name: relative(join(ROOT, 'app/tokens'), file),
  blocks: declarationsOf(root),
}));

function layer(name) {
  const entry = files.find((file) => file.name === name);
  if (!entry) throw new Error(`app/tokens/${name} is not imported`);
  if (entry.blocks.length !== 1) {
    throw new Error(`app/tokens/${name} must hold exactly one rule`);
  }
  return entry.blocks[0].values;
}

const base = new Map([
  ...layer('primitives.css'),
  ...layer('fixed.css'),
  ...layer('foundation.css'),
]);
const shared = layer('themes/shared.css');
const dark = layer('themes/dark.css');
const light = layer('themes/light.css');
const warm = layer('themes/warm.css');

const darkNames = [...dark.keys()].sort();
const lightNames = [...light.keys()].sort();
for (const name of darkNames) {
  if (!light.has(name)) fail(`${name} is set by dark.css but not light.css`);
}
for (const name of lightNames) {
  if (!dark.has(name)) fail(`${name} is set by light.css but not dark.css`);
}
for (const name of warm.keys()) {
  if (!name.startsWith('--color-bg-')) {
    fail(`warm.css may only change surfaces, not ${name}`);
  }
  if (!light.has(name)) fail(`warm.css sets ${name}, which light.css lacks`);
}
for (const name of shared.keys()) {
  if (dark.has(name)) fail(`${name} is in shared.css and dark.css`);
  if (base.has(name)) fail(`${name} is in shared.css and a base layer`);
}
for (const name of dark.keys()) {
  if (base.has(name)) fail(`${name} is in dark.css and a base layer`);
}

function tokensFor(theme) {
  const tokens = new Map([...base, ...shared, ...dark]);
  if (theme !== 'dark') for (const [k, v] of light) tokens.set(k, v);
  if (theme === 'warm') for (const [k, v] of warm) tokens.set(k, v);
  return tokens;
}

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(css|tsx?)$/.test(entry) ? [path] : [];
  });
}

const sources = SOURCE_DIRS.map((dir) => join(ROOT, dir))
  .filter((dir) => existsSync(dir))
  .flatMap((dir) => sourceFiles(dir));
const declared = new Set(tokensFor('dark').keys());
for (const name of light.keys()) declared.add(name);
for (const path of sources) {
  const text = readFileSync(path, 'utf8');
  for (const match of text.matchAll(/(--[\w-]+)['"]?\s*:/g)) {
    declared.add(match[1]);
  }
  for (const match of text.matchAll(
    /(?:variable:|setProperty\()\s*['"](--[\w-]+)['"]/g,
  )) {
    declared.add(match[1]);
  }
}

const READS = [
  /var\(\s*(--[\w-]+)/g,
  /getPropertyValue\(\s*['"](--[\w-]+)['"]/g,
];
for (const path of sources) {
  const text = readFileSync(path, 'utf8');
  for (const pattern of READS) {
    for (const match of text.matchAll(pattern)) {
      if (!declared.has(match[1])) {
        fail(
          `${relative(ROOT, path)} reads ${match[1]}, which nothing defines`,
        );
      }
    }
  }
}

function parseColor(value) {
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const rgb = value.match(
    /^rgb\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+)%)?\s*\)$/,
  );
  if (rgb) {
    const alpha = rgb[4] === undefined ? 1 : Number(rgb[4]) / 100;
    return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), alpha];
  }
  return null;
}

function resolve(tokens, name, depth = 0) {
  if (depth > 20) throw new Error(`${name} does not resolve`);
  const value = tokens.get(name);
  if (value === undefined) throw new Error(`${name} is not defined`);
  const alias = value.match(/^var\((--[\w-]+)\)$/);
  if (alias) return resolve(tokens, alias[1], depth + 1);
  const mix = value.match(
    /^color-mix\(\s*in srgb,\s*var\((--[\w-]+)\)\s+([\d.]+)%,\s*transparent\s*\)$/,
  );
  if (mix) {
    const [r, g, b, a] = resolve(tokens, mix[1], depth + 1);
    return [r, g, b, a * (Number(mix[2]) / 100)];
  }
  const color = parseColor(value.trim());
  if (!color) throw new Error(`${name} has an unsupported value: ${value}`);
  return color;
}

function over(top, bottom) {
  const [r, g, b, a] = top;
  return [
    r * a + bottom[0] * (1 - a),
    g * a + bottom[1] * (1 - a),
    b * a + bottom[2] * (1 - a),
    1,
  ];
}

function luminance([r, g, b]) {
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

const SURFACES = ['--color-bg-plane', '--color-bg-raised'];
const ALL_SURFACES = [
  '--color-bg-deep',
  '--color-bg-sunken',
  '--color-bg-plane',
  '--color-bg-raised',
  '--color-bg-high',
];

const PAIRS = [
  ...[
    '--color-text-primary',
    '--color-text-muted',
    '--color-text-subtle',
  ].flatMap((text) => ALL_SURFACES.map((ground) => [text, ground])),
  ...[
    '--color-accent-text',
    '--color-accent-text-soft',
    '--color-danger-text',
    '--color-success-text',
    '--color-warning-text',
  ].flatMap((text) => SURFACES.map((ground) => [text, ground])),
  ...SURFACES.flatMap((ground) => [
    ['--color-success-text', ground, '--color-success-wash-strong'],
    ['--color-warning-text', ground, '--color-warning-wash-strong'],
    ['--color-warning-text', ground, '--color-warning-wash'],
    ['--color-danger-text', ground, '--color-danger-wash-strong'],
    ['--color-danger-text', ground, '--color-danger-wash'],
    ['--color-text-muted', ground, '--color-state-hover'],
  ]),
  ['--color-action-primary-text', '--color-action-primary'],
  ['--color-action-primary-text', '--color-action-primary-hover'],
  ['--color-action-positive-text', '--color-action-positive'],
  ['--color-action-positive-text', '--color-action-positive-hover'],
  ['--color-selection-text', '--color-selection-bg'],
];

const UI_PAIRS = SURFACES.map((ground) => ['--color-focus-ring', ground]);

const report = [];
for (const theme of THEMES) {
  const tokens = tokensFor(theme);
  const check = ([fg, ground, fill], minimum) => {
    let background = resolve(tokens, ground);
    if (fill) background = over(resolve(tokens, fill), background);
    const ratio = contrast(over(resolve(tokens, fg), background), background);
    const label = fill
      ? `${fg} on ${fill} over ${ground}`
      : `${fg} on ${ground}`;
    report.push(
      `${theme.padEnd(5)}  ${ratio.toFixed(2).padStart(5)}  ${label}`,
    );
    if (ratio < minimum) {
      fail(`${theme}: ${label} is ${ratio.toFixed(2)}:1, below ${minimum}:1`);
    }
  };
  for (const pair of PAIRS) check(pair, TEXT_CONTRAST);
  for (const pair of UI_PAIRS) check(pair, UI_CONTRAST);
}

if (process.argv.includes('--report')) console.log(report.join('\n'));

if (failures.length > 0) {
  console.error(failures.map((message) => `✗ ${message}`).join('\n'));
  process.exit(1);
}

console.log(
  `Tokens: ${THEMES.length} themes, ${dark.size} themed roles, ${PAIRS.length + UI_PAIRS.length} contrast pairs each, all pass.`,
);
