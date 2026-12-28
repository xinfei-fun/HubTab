#!/usr/bin/env node
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  argbFromHex,
  Hct,
  hexFromArgb,
  SchemeTonalSpot,
  SchemeVibrant,
} from '@material/material-color-utilities';

const DEFAULT_SEED = '#0044A0';
const OUT_DIR = new URL('../ref/', import.meta.url);
const TONES = [0, 10, 20, 25, 30, 35, 40, 50, 60, 70, 80, 90, 95, 98, 99, 100];

const colorRoles = [
  ['background', 'background'],
  ['on-background', 'onBackground'],
  ['surface', 'surface'],
  ['surface-dim', 'surfaceDim'],
  ['surface-bright', 'surfaceBright'],
  ['surface-container-lowest', 'surfaceContainerLowest'],
  ['surface-container-low', 'surfaceContainerLow'],
  ['surface-container', 'surfaceContainer'],
  ['surface-container-high', 'surfaceContainerHigh'],
  ['surface-container-highest', 'surfaceContainerHighest'],
  ['surface-tint', 'surfaceTint'],
  ['surface-variant', 'surfaceVariant'],
  ['on-surface', 'onSurface'],
  ['on-surface-variant', 'onSurfaceVariant'],
  ['inverse-surface', 'inverseSurface'],
  ['inverse-on-surface', 'inverseOnSurface'],
  ['inverse-primary', 'inversePrimary'],
  ['primary', 'primary'],
  ['on-primary', 'onPrimary'],
  ['primary-container', 'primaryContainer'],
  ['on-primary-container', 'onPrimaryContainer'],
  ['primary-fixed', 'primaryFixed'],
  ['primary-fixed-dim', 'primaryFixedDim'],
  ['on-primary-fixed', 'onPrimaryFixed'],
  ['on-primary-fixed-variant', 'onPrimaryFixedVariant'],
  ['secondary', 'secondary'],
  ['on-secondary', 'onSecondary'],
  ['secondary-container', 'secondaryContainer'],
  ['on-secondary-container', 'onSecondaryContainer'],
  ['secondary-fixed', 'secondaryFixed'],
  ['secondary-fixed-dim', 'secondaryFixedDim'],
  ['on-secondary-fixed', 'onSecondaryFixed'],
  ['on-secondary-fixed-variant', 'onSecondaryFixedVariant'],
  ['tertiary', 'tertiary'],
  ['on-tertiary', 'onTertiary'],
  ['tertiary-container', 'tertiaryContainer'],
  ['on-tertiary-container', 'onTertiaryContainer'],
  ['tertiary-fixed', 'tertiaryFixed'],
  ['tertiary-fixed-dim', 'tertiaryFixedDim'],
  ['on-tertiary-fixed', 'onTertiaryFixed'],
  ['on-tertiary-fixed-variant', 'onTertiaryFixedVariant'],
  ['error', 'error'],
  ['on-error', 'onError'],
  ['error-container', 'errorContainer'],
  ['on-error-container', 'onErrorContainer'],
  ['outline', 'outline'],
  ['outline-variant', 'outlineVariant'],
  ['shadow', 'shadow'],
  ['scrim', 'scrim'],
];

const typeface =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

const typeScale = [
  ['display-large', '57px', '400', '64px', '-0.25px'],
  ['display-medium', '45px', '400', '52px', '0px'],
  ['display-small', '36px', '400', '44px', '0px'],
  ['headline-large', '32px', '400', '40px', '0px'],
  ['headline-medium', '28px', '400', '36px', '0px'],
  ['headline-small', '24px', '400', '32px', '0px'],
  ['title-large', '22px', '400', '28px', '0px'],
  ['title-medium', '16px', '500', '24px', '0.15px'],
  ['title-small', '14px', '500', '20px', '0.1px'],
  ['label-large', '14px', '500', '20px', '0.1px'],
  ['label-medium', '12px', '500', '16px', '0.5px'],
  ['label-small', '11px', '500', '16px', '0.5px'],
  ['body-large', '16px', '400', '24px', '0.5px'],
  ['body-medium', '14px', '400', '20px', '0.25px'],
  ['body-small', '12px', '400', '16px', '0.4px'],
];

const spacing = [
  ['1', '4px'], ['2', '8px'], ['3', '12px'], ['4', '16px'],
  ['5', '20px'], ['6', '24px'], ['8', '32px'], ['12', '48px'], ['16', '64px'],
];

const shapeCorners = [
  ['none', '0px'], ['extra-small', '4px'], ['small', '8px'],
  ['medium', '12px'], ['large', '16px'], ['large-increased', '20px'],
  ['extra-large', '28px'], ['extra-large-increased', '32px'],
  ['extra-extra-large', '48px'], ['full', '9999px'],
];

const elevations = [
  ['1', '0 1px 2px 0 rgb(0 0 0 / 0.3), 0 1px 3px 1px rgb(0 0 0 / 0.15)'],
  ['2', '0 1px 2px 0 rgb(0 0 0 / 0.3), 0 2px 6px 2px rgb(0 0 0 / 0.15)'],
  ['3', '0 4px 8px 3px rgb(0 0 0 / 0.15), 0 1px 3px 0 rgb(0 0 0 / 0.3)'],
  ['4', '0 6px 10px 4px rgb(0 0 0 / 0.15), 0 2px 3px 0 rgb(0 0 0 / 0.3)'],
  ['5', '0 8px 12px 6px rgb(0 0 0 / 0.15), 0 4px 4px 0 rgb(0 0 0 / 0.3)'],
];

const stateOpacities = [
  ['normal', '0%'], ['hover', '8%'], ['focus', '10%'], ['pressed', '10%'], ['dragged', '16%'],
];

function normalizeHex(value) {
  const hex = String(value).trim().replace(/^#/, '');
  const expanded = hex.length === 3 ? [...hex].map((char) => char + char).join('') : hex;
  if (!/^[\da-f]{6}$/i.test(expanded)) throw new Error(`Invalid seed color: ${value}`);
  return `#${expanded.toUpperCase()}`;
}

function parseArgs(argv) {
  const args = { seed: DEFAULT_SEED, variant: 'tonal-spot', contrast: 0 };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--variant') args.variant = argv[++index];
    else if (arg === '--contrast') args.contrast = Number(argv[++index]);
    else if (!arg.startsWith('-')) args.seed = arg;
    else throw new Error(`Unknown option: ${arg}`);
  }
  if (!Number.isFinite(args.contrast) || args.contrast < -1 || args.contrast > 1)
    throw new Error('--contrast must be a number from -1 to 1');
  return args;
}

function createScheme(sourceHct, isDark, contrast, variant) {
  if (variant === 'tonal-spot') return new SchemeTonalSpot(sourceHct, isDark, contrast);
  if (variant === 'vibrant') return new SchemeVibrant(sourceHct, isDark, contrast);
  throw new Error('--variant must be "tonal-spot" or "vibrant"');
}

function clr(val) { return hexFromArgb(val).toUpperCase(); }

function buildCSS({ seed, variant, contrast }) {
  const sourceArgb = argbFromHex(seed);
  const sourceHct = Hct.fromInt(sourceArgb);
  const light = createScheme(sourceHct, false, contrast, variant);
  const dark = createScheme(sourceHct, true, contrast, variant);

  const paletteMap = [
    ['primary', light.primaryPalette],
    ['secondary', light.secondaryPalette],
    ['tertiary', light.tertiaryPalette],
    ['neutral', light.neutralPalette],
    ['neutral-variant', light.neutralVariantPalette],
    ['error', light.errorPalette],
  ];

  const lines = [
    '/* =============================================',
    `   HubTab M3 令牌参考 · 种子色 ${seed}`,
    `   变体: ${variant} · 对比度: ${contrast}`,
    '   生成: node ref/gen-tokens.mjs',
    '   ============================================= */',
    '', '/* Tier 1: Primitive tonal palettes */', ':root {',
  ];

  for (const [name, palette] of paletteMap)
    for (const tone of TONES)
      lines.push(`  --md-ref-palette-${name}${tone}: ${clr(palette.tone(tone))};`);
  lines.push('}', '');

  function themeBlock(selector, scheme, indent) {
    const out = [`${selector} {`];
    for (const [tokenName, schemeKey] of colorRoles)
      out.push(`${indent}--md-sys-color-${tokenName}: ${clr(scheme[schemeKey])};`);
    out.push('}');
    return out;
  }

  lines.push('/* Tier 2: Light scheme */');
  lines.push(...themeBlock(':root, [data-theme="light"]', light, '  '), '');

  lines.push('/* Tier 2: Dark scheme */');
  lines.push(...themeBlock('[data-theme="dark"]', dark, '  '), '');

  lines.push('@media (prefers-color-scheme: dark) {');
  for (const l of themeBlock(':root:not([data-theme="light"])', dark, '    '))
    lines.push(`  ${l}`);
  lines.push('}', '');

  lines.push('/* Tier 3: Type scale, spacing, shape, elevation */', ':root {');
  lines.push(`  --md-ref-typeface-brand: ${typeface};`);
  lines.push(`  --md-ref-typeface-plain: ${typeface};`);
  for (const [name, size, weight, lineHeight, tracking] of typeScale) {
    lines.push(`  --md-sys-typescale-${name}-font: var(--md-ref-typeface-plain);`);
    lines.push(`  --md-sys-typescale-${name}-size: ${size};`);
    lines.push(`  --md-sys-typescale-${name}-weight: ${weight};`);
    lines.push(`  --md-sys-typescale-${name}-line-height: ${lineHeight};`);
    lines.push(`  --md-sys-typescale-${name}-tracking: ${tracking};`);
  }
  lines.push('');
  for (const [name, value] of spacing) lines.push(`  --md-sys-spacing-${name}: ${value};`);
  lines.push('');
  for (const [name, value] of shapeCorners) lines.push(`  --md-sys-shape-corner-${name}: ${value};`);
  lines.push('');
  for (const [name, value] of elevations) lines.push(`  --md-sys-elevation-level-${name}: ${value};`);
  lines.push('');
  for (const [name, value] of stateOpacities) lines.push(`  --state-${name}-opacity: ${value};`);
  lines.push('}');

  return `${lines.join('\n')}\n`;
}

function buildHTML({ seed, variant, contrast }) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HubTab · M3 令牌参考</title><meta name="color-scheme" content="light dark">
<link rel="stylesheet" href="source-token.css">
<style>
:root { font-family: -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif; font-size: 14px; line-height: 1.5; }
body { margin: 0; padding: 32px; max-width: 1200px; margin-inline: auto; background: var(--md-sys-color-background); color: var(--md-sys-color-on-surface); }
h1 { font-size: 28px; margin: 0 0 4px; }
h2 { font-size: 20px; margin: 40px 0 12px; border-bottom: 1px solid var(--md-sys-color-outline-variant); padding-bottom: 4px; }
.meta { color: var(--md-sys-color-on-surface-variant); margin: 0 0 32px; }
table { border-collapse: collapse; width: 100%; margin-bottom: 32px; }
th, td { padding: 6px 14px; text-align: left; border: 1px solid var(--md-sys-color-outline-variant); font-variant-numeric: tabular-nums; vertical-align: middle; }
th { background: var(--md-sys-color-primary-container); color: var(--md-sys-color-on-primary-container); font-weight: 600; }
code { font-family: "SF Mono",Monaco,"Cascadia Code",monospace; font-size: 13px; white-space: nowrap; }
.copy{cursor:pointer;user-select:none}
.copy:hover{opacity:.85}
</style></head><body>
<h1>M3 设计令牌参考</h1>
<p class="meta">种子色 <code>${esc(seed)}</code> &middot; 变体 <code>${esc(variant)}</code> &middot; 对比度 <code>${esc(contrast)}</code> &middot; <code>node ref/gen-tokens.mjs</code></p>

<h2>调色板色阶</h2><div id="palette"></div>
<h2>语义色方案</h2><div id="semantic"></div>
<h2>排版</h2><div id="typescale"></div>
<h2>间距</h2><div id="spacing"></div>
<h2>圆角</h2><div id="shape"></div>
<h2>阴影</h2><div id="elevation"></div>
<h2>状态透明度</h2><div id="state"></div>

<script>
const root=document.documentElement,tokens=new Set();

function collect(rules){
  for(const r of rules){if(r.cssRules)collect(r.cssRules);if(r.style)for(const p of r.style)if(p.startsWith('--'))tokens.add(p)}
}
for(const s of document.styleSheets)try{collect(s.cssRules)}catch(_){}
const all=[...tokens].sort();
function v(n){return getComputedStyle(root).getPropertyValue(n).trim()}
function names(prefix){return all.filter(t=>t.startsWith(prefix))}
function e(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function tc(h){let r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);return(0.299*r+0.587*g+0.114*b)/255>.58?'#111827':'#fff'}
function html(t){return t.map(c=>typeof c==='string'?c:c()).join('')}

// Palettes
const pNames=['primary','secondary','tertiary','neutral','neutral-variant','error'];
let pal='<table><thead><tr><th>Tone</th>'+pNames.map(n=>'<th>'+e(n)+'</th>').join('')+'</tr></thead><tbody>';
for(const tone of [0,10,20,25,30,35,40,50,60,70,80,90,95,98,99,100]){
  pal+='<tr><td>'+tone+'</td>';
  for(const name of pNames){
    const h=v('--md-ref-palette-'+name+tone);
    pal+='<td class="copy" style="background:'+h+';color:'+tc(h)+'" title="'+h+'"><code>'+h+'</code></td>';
  }
  pal+='</tr>';
}
document.getElementById('palette').innerHTML=pal+'</tbody></table>';

// Semantic
const roles=[['background','on-background'],['surface','on-surface'],['surface-dim','on-surface-variant'],
['surface-bright','on-surface-variant'],['surface-container-lowest','on-surface'],
['surface-container-low','on-surface'],['surface-container','on-surface'],
['surface-container-high','on-surface'],['surface-container-highest','on-surface'],
['surface-tint','on-surface-variant'],['surface-variant','on-surface-variant'],
['on-surface','surface'],['on-surface-variant','surface'],['inverse-surface','inverse-on-surface'],
['inverse-on-surface','inverse-surface'],['inverse-primary','on-primary'],
['primary','on-primary'],['on-primary','primary'],['primary-container','on-primary-container'],
['on-primary-container','primary-container'],['primary-fixed','on-primary-fixed'],
['primary-fixed-dim','on-primary-fixed-variant'],['on-primary-fixed','primary-fixed'],
['on-primary-fixed-variant','primary-fixed-dim'],['secondary','on-secondary'],
['on-secondary','secondary'],['secondary-container','on-secondary-container'],
['on-secondary-container','secondary-container'],['secondary-fixed','on-secondary-fixed'],
['secondary-fixed-dim','on-secondary-fixed-variant'],['on-secondary-fixed','secondary-fixed'],
['on-secondary-fixed-variant','secondary-fixed-dim'],['tertiary','on-tertiary'],
['on-tertiary','tertiary'],['tertiary-container','on-tertiary-container'],
['on-tertiary-container','tertiary-container'],['tertiary-fixed','on-tertiary-fixed'],
['tertiary-fixed-dim','on-tertiary-fixed-variant'],['on-tertiary-fixed','tertiary-fixed'],
['on-tertiary-fixed-variant','tertiary-fixed-dim'],['error','on-error'],['on-error','error'],
['error-container','on-error-container'],['on-error-container','error-container'],
['outline','on-surface-variant'],['outline-variant','on-surface-variant'],
['shadow','on-surface'],['scrim','on-surface']];

let sem='<table><thead><tr><th>Role</th><th>Light</th><th>Dark</th></tr></thead><tbody>';
for(const [role] of roles){
  const ln='--md-sys-color-'+role;
  const ls=v(ln), ds=getComputedStyle(document.querySelector('[data-theme="dark"]')||root).getPropertyValue(ln)||v(ln);
  const dh=ds.trim();
  sem+='<tr><td><code>'+e(role)+'</code></td>';
  sem+='<td class="copy" style="background:'+ls+';color:'+tc(ls)+'" title="'+ls+'"><code>'+ls+'</code></td>';
  sem+='<td class="copy" style="background:'+dh+';color:'+tc(dh)+'" title="'+dh+'"><code>'+dh+'</code></td></tr>';
}
document.getElementById('semantic').innerHTML=sem+'</tbody></table>';

// Typescale
const tsLevels=names('--md-sys-typescale-').map(t=>t.replace('--md-sys-typescale-','')).filter(t=>!t.includes('-')).sort();
let ts='<table><thead><tr><th>Level</th><th>Size</th><th>Weight</th><th>Line Height</th><th>Letter Spacing</th></tr></thead><tbody>';
for(const lv of tsLevels){
  ts+='<tr><td><code>'+e(lv)+'</code></td>';
  ts+='<td>'+e(v('--md-sys-typescale-'+lv+'-size'))+'</td>';
  ts+='<td>'+e(v('--md-sys-typescale-'+lv+'-weight'))+'</td>';
  ts+='<td>'+e(v('--md-sys-typescale-'+lv+'-line-height'))+'</td>';
  ts+='<td>'+e(v('--md-sys-typescale-'+lv+'-tracking'))+'</td></tr>';
}
document.getElementById('typescale').innerHTML=ts+'</tbody></table>';

// Spacing, Shape, Elevation, State
function simpleTable(id,prefix,cols){
  const ns=names(prefix).sort((a,b)=>parseInt(a.replace(/\\D/g,''))-parseInt(b.replace(/\\D/g,'')));
  let t='<table><thead><tr>'+cols.map(c=>'<th>'+e(c)+'</th>').join('')+'</tr></thead><tbody>';
  for(const n of ns){t+='<tr><td><code>'+e(n.replace(prefix,''))+'</code></td><td>'+e(v(n))+'</td></tr>'}
  document.getElementById(id).innerHTML=t+'</tbody></table>';
}
simpleTable('spacing','--md-sys-spacing-',['Name','Value']);
simpleTable('shape','--md-sys-shape-corner-',['Name','Value']);
simpleTable('elevation','--md-sys-elevation-level-',['Level','Box Shadow']);
simpleTable('state','--state-',['State','Opacity']);
</script></body></html>\n`;
}

function buildMarkdown({ seed, variant, contrast }) {
  const sourceArgb = argbFromHex(seed);
  const sourceHct = Hct.fromInt(sourceArgb);
  const light = createScheme(sourceHct, false, contrast, variant);
  const dark = createScheme(sourceHct, true, contrast, variant);

  const paletteMap = [
    ['Primary', light.primaryPalette],
    ['Secondary', light.secondaryPalette],
    ['Tertiary', light.tertiaryPalette],
    ['Neutral', light.neutralPalette],
    ['Neutral-Variant', light.neutralVariantPalette],
    ['Error', light.errorPalette],
  ];

  const lines = [
    `# M3 设计令牌参考`,
    `> 种子色: \`${seed}\` &nbsp;|&nbsp; 变体: \`${variant}\` &nbsp;|&nbsp; 对比度: \`${contrast}\``,
    `> 生成: \`node ref/gen-tokens.mjs\``,
    `---`, `## 调色板色阶`, ``,
  ];

  const header = ['Tone', ...paletteMap.map(([name]) => name)];
  lines.push(`| ${header.join(' | ')} |`);
  lines.push(`| ${header.map(() => '---').join(' | ')} |`);
  for (const tone of TONES) {
    const row = [String(tone), ...paletteMap.map(([, pal]) => clr(pal.tone(tone)))];
    lines.push(`| ${row.join(' | ')} |`);
  }

  lines.push('', '---', '', '## 语义色方案', '');
  lines.push('| Role | Light | Dark |');
  lines.push('| --- | --- | --- |');
  for (const [tokenName, schemeKey] of colorRoles) {
    lines.push(`| \`${tokenName}\` | ${clr(light[schemeKey])} | ${clr(dark[schemeKey])} |`);
  }

  lines.push('', '---', '', '## 排版', '');
  lines.push('| Level | Size | Weight | Line Height | Letter Spacing |');
  lines.push('| --- | --- | --- | --- | --- |');
  for (const [name, size, weight, lineHeight, tracking] of typeScale)
    lines.push(`| \`${name}\` | ${size} | ${weight} | ${lineHeight} | ${tracking} |`);
  lines.push('', `> 字体: ${typeface}`);

  lines.push('', '---', '', '## 间距', '');
  lines.push('| Name | Value |'); lines.push('| --- | --- |');
  for (const [name, value] of spacing) lines.push(`| \`${name}\` | ${value} |`);

  lines.push('', '---', '', '## 圆角', '');
  lines.push('| Name | Value |'); lines.push('| --- | --- |');
  for (const [name, value] of shapeCorners) lines.push(`| \`${name}\` | ${value} |`);

  lines.push('', '---', '', '## 阴影', '');
  lines.push('| Level | CSS |'); lines.push('| --- | --- |');
  for (const [name, value] of elevations) lines.push(`| ${name} | \`${value}\` |`);

  lines.push('', '---', '', '## 状态透明度', '');
  lines.push('| State | Opacity |'); lines.push('| --- | --- |');
  for (const [name, value] of stateOpacities) lines.push(`| ${name} | ${value} |`);

  return `${lines.join('\n')}\n`;
}

try {
  const args = parseArgs(process.argv.slice(2));
  const seed = normalizeHex(args.seed);
  const params = { seed, variant: args.variant, contrast: args.contrast };

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(new URL('./source-token.css', OUT_DIR), buildCSS(params));
  writeFileSync(new URL('./source-token.md', OUT_DIR), buildMarkdown(params));
  writeFileSync(new URL('./source-token.html', OUT_DIR), buildHTML(params));
  console.log(`Wrote ${fileURLToPath(OUT_DIR)}source-token.css + .md + .html`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
