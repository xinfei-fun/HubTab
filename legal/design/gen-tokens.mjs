#!/usr/bin/env node
import { writeFileSync } from 'node:fs';
import {
  argbFromHex,
  Hct,
  hexFromArgb,
  SchemeTonalSpot,
  SchemeVibrant,
} from '@material/material-color-utilities';

const DEFAULT_SEED = '#0044A0';
const DEFAULT_OUTPUT = new URL('./tokens.css', import.meta.url);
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
  ['1', '4px'],
  ['2', '8px'],
  ['3', '12px'],
  ['4', '16px'],
  ['5', '20px'],
  ['6', '24px'],
  ['8', '32px'],
  ['12', '48px'],
  ['16', '64px'],
];

const shapeCorners = [
  ['none', '0px'],
  ['extra-small', '4px'],
  ['small', '8px'],
  ['medium', '12px'],
  ['large', '16px'],
  ['large-increased', '20px'],
  ['extra-large', '28px'],
  ['extra-large-increased', '32px'],
  ['extra-extra-large', '48px'],
  ['full', '9999px'],
];

const elevations = [
  ['0', 'none'],
  ['1', '0 1px 2px 0 rgb(0 0 0 / 0.3), 0 1px 3px 1px rgb(0 0 0 / 0.15)'],
  ['2', '0 1px 2px 0 rgb(0 0 0 / 0.3), 0 2px 6px 2px rgb(0 0 0 / 0.15)'],
  ['3', '0 4px 8px 3px rgb(0 0 0 / 0.15), 0 1px 3px 0 rgb(0 0 0 / 0.3)'],
  ['4', '0 6px 10px 4px rgb(0 0 0 / 0.15), 0 2px 3px 0 rgb(0 0 0 / 0.3)'],
  ['5', '0 8px 12px 6px rgb(0 0 0 / 0.15), 0 4px 4px 0 rgb(0 0 0 / 0.3)'],
];

const stateOpacities = [
  ['normal', '0%'],
  ['hover', '8%'],
  ['focus', '10%'],
  ['pressed', '10%'],
  ['dragged', '16%'],
];

function normalizeHex(value) {
  const hex = String(value).trim().replace(/^#/, '');
  const expanded = hex.length === 3 ? [...hex].map((char) => char + char).join('') : hex;
  if (!/^[\da-f]{6}$/i.test(expanded)) {
    throw new Error(`Invalid seed color: ${value}`);
  }
  return `#${expanded.toUpperCase()}`;
}

function parseArgs(argv) {
  const args = {
    seed: DEFAULT_SEED,
    output: DEFAULT_OUTPUT,
    variant: 'tonal-spot',
    contrast: 0,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '-o' || arg === '--output') {
      args.output = new URL(argv[++index], `file://${process.cwd()}/`);
    } else if (arg === '--variant') {
      args.variant = argv[++index];
    } else if (arg === '--contrast') {
      args.contrast = Number(argv[++index]);
    } else if (!arg.startsWith('-')) {
      args.seed = arg;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  if (!Number.isFinite(args.contrast) || args.contrast < -1 || args.contrast > 1) {
    throw new Error('--contrast must be a number from -1 to 1');
  }

  return args;
}

function createScheme(sourceHct, isDark, contrast, variant) {
  if (variant === 'tonal-spot') return new SchemeTonalSpot(sourceHct, isDark, contrast);
  if (variant === 'vibrant') return new SchemeVibrant(sourceHct, isDark, contrast);
  throw new Error('--variant must be "tonal-spot" or "vibrant"');
}

function color(value) {
  return hexFromArgb(value).toUpperCase();
}

function renderThemeBlock(selector, scheme, indent = '  ') {
  const lines = [`${selector} {`];
  for (const [tokenName, schemeKey] of colorRoles) {
    lines.push(`${indent}--md-sys-color-${tokenName}: ${color(scheme[schemeKey])};`);
  }
  lines.push('}');
  return lines;
}

function renderTokens({ seed, variant, contrast }) {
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
    `   HubTab Design Tokens - Material 3 from seed ${seed}`,
    `   Variant: ${variant}; contrast: ${contrast}`,
    '   Generated by legal/design/gen-tokens.mjs',
    '   ============================================= */',
    '',
    '/* Tier 1: Primitive tonal palettes */',
    ':root {',
  ];

  for (const [name, palette] of paletteMap) {
    for (const tone of TONES) {
      lines.push(`  --md-ref-palette-${name}${tone}: ${color(palette.tone(tone))};`);
    }
  }
  lines.push('}', '');

  lines.push('/* Tier 2: Light scheme */');
  lines.push(...renderThemeBlock(':root, [data-theme="light"]', light), '');

  lines.push('/* Tier 2: Dark scheme */');
  lines.push(...renderThemeBlock('[data-theme="dark"]', dark), '');

  lines.push('@media (prefers-color-scheme: dark) {');
  for (const line of renderThemeBlock(':root:not([data-theme="light"])', dark, '    ')) {
    lines.push(`  ${line}`);
  }
  lines.push('}', '');

  lines.push('/* Tier 3: Type scale, spacing, shape, elevation */');
  lines.push(':root {');
  lines.push('  --md-ref-typeface-brand: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;');
  lines.push('  --md-ref-typeface-plain: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;');
  for (const [name, size, weight, lineHeight, tracking] of typeScale) {
    lines.push(`  --md-sys-typescale-${name}-font: var(--md-ref-typeface-plain);`);
    lines.push(`  --md-sys-typescale-${name}-size: ${size};`);
    lines.push(`  --md-sys-typescale-${name}-weight: ${weight};`);
    lines.push(`  --md-sys-typescale-${name}-line-height: ${lineHeight};`);
    lines.push(`  --md-sys-typescale-${name}-tracking: ${tracking};`);
  }
  lines.push('');
  for (const [name, value] of spacing) {
    lines.push(`  --md-sys-spacing-${name}: ${value};`);
  }
  lines.push('');
  for (const [name, value] of shapeCorners) {
    lines.push(`  --md-sys-shape-corner-${name}: ${value};`);
  }
  lines.push('');
  for (const [name, value] of elevations) {
    lines.push(`  --md-sys-elevation-level-${name}: ${value};`);
  }
  lines.push('');
  for (const [name, value] of stateOpacities) {
    lines.push(`  --state-${name}-opacity: ${value};`);
  }
  lines.push('}');

  return `${lines.join('\n')}\n`;
}

try {
  const args = parseArgs(process.argv.slice(2));
  const seed = normalizeHex(args.seed);
  const css = renderTokens({ seed, variant: args.variant, contrast: args.contrast });
  writeFileSync(args.output, css);
  console.log(`Wrote ${args.output.pathname}`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
