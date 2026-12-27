// 只更新 Pages 静态文件，不触发远程部署。
import { readFile, writeFile, copyFile } from "node:fs/promises";
const page = new URL("../../../legal/design/", import.meta.url);
const html = await readFile(new URL("spec.html", import.meta.url), "utf8");
await copyFile(new URL("../dist/tokens.css", import.meta.url), new URL("hub-tokens.css", page));
await writeFile(new URL("spec.html", page), html
  .replace("../ref/source-token.css", "./tokens.css?v=20260619-md3")
  .replace("../dist/tokens.css", "./hub-tokens.css"));
