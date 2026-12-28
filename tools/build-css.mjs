/**
 * Bundles the stylesheet sources into assets/css/styles.css, in cascade order.
 * Run after editing any file in assets/css:  npm run build:css
 */
import { readFile, writeFile } from "node:fs/promises";

const ROOT = new URL("../assets/css/", import.meta.url);
const FILES = ["tokens.css", "base.css", "components.css", "sections.css", "hud.css", "motion.css"];

const parts = [];

for (const file of FILES) {
  const css = await readFile(new URL(file, ROOT), "utf8");
  parts.push("/* ==========================================================================\n   " + file + "\n   ========================================================================== */\n" + css.trim() + "\n");
}

const output = parts.join("\n");
await writeFile(new URL("styles.css", ROOT), output);

console.log("styles.css written (" + output.length + " bytes, " + FILES.length + " sources)");
