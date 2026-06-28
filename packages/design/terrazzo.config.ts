import { defineConfig } from "@terrazzo/cli";
import css from "@terrazzo/plugin-css";
import cssInJs from "@terrazzo/plugin-css-in-js";

export default defineConfig({
  tokens: "./token.d/token.resolver.yaml",
  outDir: "./",

  plugins: [
    css({
      filename: "dist/tokens.css",

      permutations: [
        {
          input: {},
          prepare: (contents) => `:root {\n  color-scheme: light;\n  ${contents}\n}`,
        },
        {
          input: { mode: "light" },
          prepare: (contents) => `[data-theme="light"] {\n  color-scheme: light;\n  ${contents}\n}`,
        },
        {
          input: { mode: "dark" },
          prepare: (contents) =>
            `[data-theme="dark"] {\n  color-scheme: dark;\n  ${contents}\n}`,
        },
        {
          input: { mode: "dark" },
          prepare: (contents) =>
            `@media (prefers-color-scheme: dark) {\n  :root:not([data-theme]) {\n    color-scheme: dark;\n    ${contents}\n  }\n}`,
        },
      ],

      variableName: (token) => {
        const id = token.id.replace(/\.default(?=\.|$)/g, "");
        return `--hub-${id.replace(/\./g, "-")}`;
      },
    }),
    cssInJs({
      filename: "dist/vars.js",
    }),
  ],
});
