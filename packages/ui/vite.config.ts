import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import { libInjectCss } from "vite-plugin-lib-inject-css";

const src = fileURLToPath(new URL("./src", import.meta.url));

function componentEntries() {
  const entries: Record<string, string> = {};
  const dir = resolve(src, "components");
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    if (!item.isDirectory()) continue;
    const entry = resolve(dir, item.name, "index.ts");
    if (existsSync(entry)) entries[item.name] = entry;
  }
  return entries;
}

export default defineConfig({
  plugins: [vue(), libInjectCss()],
  build: {
    cssCodeSplit: true,
    lib: {
      entry: { index: resolve(src, "index.ts"), ...componentEntries() },
      formats: ["es"],
      fileName: (_, name) => name === "index" ? "index.js" : `components/${name}/index.js`,
    },
    rolldownOptions: {
      external: ["vue", "reka-ui", "@hubtab/design", "@hubtab/design/vars"],
    },
    sourcemap: true,
  },
});
