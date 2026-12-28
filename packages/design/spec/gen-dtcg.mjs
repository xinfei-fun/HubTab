#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { compileString } from "sass";

const SPEC_DIR = fileURLToPath(new URL(".", import.meta.url));
const OUT_DIR = new URL("../token.d/", import.meta.url);

const BRIDGE_SCSS = `
@use "sass:map";
@use "tokens";

@mixin emit-palette {
  @each $name, $tones in tokens.$palette {
    @each $tone, $value in $tones {
      --hub-palette-#{$name}-#{$tone}: #{$value};
    }
  }
}

@mixin emit-semantic($items) {
  @each $name, $value in $items {
    --hub-color-#{$name}: #{$value};
  }
}

@mixin emit-foundations {
  --hub-typeface-brand: #{tokens.$typeface};
  --hub-typeface-plain: #{tokens.$typeface};

  @each $name, $spec in tokens.$typography {
    --hub-type-#{$name}-font: #{tokens.$typeface};
    --hub-type-#{$name}-size: #{map.get($spec, size)};
    --hub-type-#{$name}-weight: #{map.get($spec, weight)};
    --hub-type-#{$name}-line-height: #{map.get($spec, line-height)};
    --hub-type-#{$name}-letter-spacing: #{map.get($spec, letter-spacing)};
  }

  @each $name, $value in tokens.$control-height {
    --hub-control-height-#{$name}: #{$value};
  }
  @each $name, $value in tokens.$icon-size {
    --hub-icon-size-#{$name}: #{$value};
  }
  @each $name, $value in tokens.$spacing {
    --hub-spacing-#{$name}: #{$value};
  }

  @each $name, $value in tokens.$corner {
    --hub-corner-#{$name}: #{$value};
  }

  @each $level, $value in tokens.$elevation {
    --hub-elevation-level-#{$level}: #{$value};
  }

  @each $state, $value in tokens.$state-opacity {
    --hub-state-#{$state}-opacity: #{$value};
  }
}

:root {
  @include emit-palette;
  @include emit-foundations;
}

:root,
[data-theme="light"] {
  @include emit-semantic(tokens.$semantic-light);
}

[data-theme="dark"] {
  @include emit-semantic(tokens.$semantic-dark);
}
`;

function stripComments(input) {
  return input.replace(/\/\*[\s\S]*?\*\//g, "");
}

function readBlocks(source) {
  const blocks = [];
  const blockPattern = /([^{}]+)\{([^{}]*)\}/g;
  let match;
  while ((match = blockPattern.exec(stripComments(source)))) {
    const selector = match[1].trim();
    const declarations = [...match[2].matchAll(/(--hub-[\w-]+)\s*:\s*([^;]+);/g)].map(
      ([, name, value]) => [name, value.trim()],
    );
    if (declarations.length) blocks.push({ selector, declarations });
  }
  return blocks;
}

function splitSelectors(selector) {
  return selector.split(",").map((item) => item.trim());
}

function isBaseSelector(selector) {
  return splitSelectors(selector).some((item) => item === ":root");
}

function isDarkSelector(selector) {
  return splitSelectors(selector).some(
    (item) => item === '[data-theme="dark"]' || item === "[data-theme=dark]",
  );
}

function collectVariables(blocks, predicate) {
  const values = new Map();
  for (const block of blocks) {
    if (!predicate(block.selector)) continue;
    for (const [name, value] of block.declarations) values.set(name, value);
  }
  return values;
}

function cssVarToPath(name) {
  const token = name.replace(/^--hub-/, "");

  if (token.startsWith("palette-")) {
    const match = token.match(/^palette-(.+)-(\d+)$/);
    if (!match) throw new Error(`Unsupported palette token: ${name}`);
    return ["palette", match[1], match[2]];
  }

  if (token.startsWith("color-")) {
    return ["color", token.replace(/^color-/, "")];
  }

  if (token.startsWith("typeface-")) return ["typeface", token.replace(/^typeface-/, "")];

  if (token.startsWith("type-")) {
    const match = token.match(/^type-(.+)-(font|size|weight|line-height|letter-spacing)$/);
    if (!match) throw new Error(`Unsupported type token: ${name}`);
    return ["type", match[1], match[2]];
  }

  if (token.startsWith("control-height-") || token.startsWith("icon-size-")) return token.split("-");
  if (token.startsWith("spacing-")) return ["spacing", token.replace(/^spacing-/, "")];
  if (token.startsWith("corner-")) return ["corner", token.replace(/^corner-/, "")];

  if (token.startsWith("elevation-level-")) {
    return ["elevation", "level", token.replace(/^elevation-level-/, "")];
  }

  if (token.startsWith("state-")) {
    const match = token.match(/^state-(.+)-opacity$/);
    if (!match) throw new Error(`Unsupported state token: ${name}`);
    return ["state", match[1], "opacity"];
  }

  throw new Error(`Unsupported HubTab token: ${name}`);
}

function tokenType(name, value) {
  if (/^--hub-(control-height|icon-size)-/.test(name)) return "dimension";
  if (name.startsWith("--hub-palette-") || name.startsWith("--hub-color-")) return "color";
  if (name.startsWith("--hub-spacing-") || name.startsWith("--hub-corner-")) return "dimension";
  if (/(?:-size|-line-height|-letter-spacing)$/.test(name)) return "dimension";
  // state-opacity 是百分比（如 8%）：以字符串保留 %，供 color-mix / opacity 直接使用；Terrazzo 不支持 % 作为 dimension 单位
  if (name.startsWith("--hub-state-")) return "string";
  if (/(?:-weight|-opacity)$/.test(name)) return "number";
  return "string";
}

function parseValue(name, value) {
  const type = tokenType(name, value);
  if (type === "color") return colorValue(value);
  if (type === "dimension") return dimensionValue(value);
  if (type === "number") return numberValue(value);
  return value;
}

function colorValue(value) {
  const match = value.match(/^#([\da-f]{6})$/i);
  if (!match) throw new Error(`Expected hex color, got ${value}`);
  const raw = match[1];
  return {
    colorSpace: "srgb",
    components: [
      roundColor(parseInt(raw.slice(0, 2), 16) / 255),
      roundColor(parseInt(raw.slice(2, 4), 16) / 255),
      roundColor(parseInt(raw.slice(4, 6), 16) / 255),
    ],
  };
}

function roundColor(value) {
  return Number(value.toFixed(4));
}

function dimensionValue(value) {
  const match = value.match(/^(-?\d+(?:\.\d+)?)(px|rem|em|%)$/);
  if (!match) throw new Error(`Expected dimension, got ${value}`);
  return { value: Number(match[1]), unit: match[2] };
}

function numberValue(value) {
  if (value.endsWith("%")) return Number((parseFloat(value) / 100).toFixed(4));
  const number = Number(value);
  if (!Number.isFinite(number)) throw new Error(`Expected number, got ${value}`);
  return number;
}

function setToken(target, path, token) {
  let node = target;
  for (const part of path.slice(0, -1)) {
    node[part] ??= {};
    node = node[part];
  }
  node[path.at(-1)] = token;
}

function buildTree(values, mode) {
  const tree = {};
  for (const [name, value] of values) {
    setToken(tree, cssVarToPath(name), {
      $type: tokenType(name, value),
      $value: parseValue(name, value),
      $description: descriptionFor(name, mode),
    });
  }
  return tree;
}

function descriptionFor(name, mode) {
  if (/^--hub-(control-height|icon-size)-/.test(name)) return `Controls / ${mode} / ${name.slice(6)}`;
  const section = name.startsWith("--hub-palette-")
    ? "Color palettes"
    : name.startsWith("--hub-color-")
      ? "Semantic colors"
      : name.startsWith("--hub-type-") || name.startsWith("--hub-typeface-")
        ? "Typography"
        : name.startsWith("--hub-spacing-")
          ? "Spacing"
          : name.startsWith("--hub-corner-")
            ? "Radius"
            : name.startsWith("--hub-elevation-")
              ? "Elevation"
              : "State layers";
  return `${section} / ${mode} / ${name.replace(/^--hub-/, "")}`;
}

function yamlScalar(value) {
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return String(value);
  return JSON.stringify(value);
}

function isScalar(value) {
  return value === null || ["string", "number", "boolean"].includes(typeof value);
}

function yaml(value, indent = 0) {
  const pad = " ".repeat(indent);
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (isScalar(item)) return `${pad}- ${yamlScalar(item)}\n`;
        return `${pad}-\n${yaml(item, indent + 2)}`;
      })
      .join("");
  }
  if (isScalar(value)) return `${pad}${yamlScalar(value)}\n`;
  return Object.entries(value)
    .map(([key, child]) => {
      const safeKey = /^[A-Za-z_$][\w$-]*$/.test(key) ? key : JSON.stringify(key);
      if (isScalar(child)) return `${pad}${safeKey}: ${yamlScalar(child)}\n`;
      if (Array.isArray(child) && child.every(isScalar)) {
        return `${pad}${safeKey}: [${child.map(yamlScalar).join(", ")}]\n`;
      }
      return `${pad}${safeKey}:\n${yaml(child, indent + 2)}`;
    })
    .join("");
}

function fileHeader(title) {
  return [
    `# ${title}`,
    "# Generated from spec/tokens.scss by spec/gen-dtcg.mjs.",
    "# Edit spec/tokens.scss instead of this file.",
    "",
  ].join("\n");
}

try {
  const source = compileString(BRIDGE_SCSS, {
    loadPaths: [SPEC_DIR],
    style: "expanded",
  }).css;
  const blocks = readBlocks(source);
  const base = collectVariables(blocks, isBaseSelector);
  const dark = collectVariables(blocks, isDarkSelector);

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(
    new URL("./tokens-light.yaml", OUT_DIR),
    `${fileHeader("HubTab base tokens")}${yaml(buildTree(base, "base"))}`,
  );
  writeFileSync(
    new URL("./tokens-dark.yaml", OUT_DIR),
    `${fileHeader("HubTab dark mode overrides")}${yaml(buildTree(dark, "dark"))}`,
  );
  console.log("Wrote token.d/tokens-light.yaml + tokens-dark.yaml from spec/tokens.scss");
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
