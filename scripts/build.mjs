// Joins theme/palette.json and theme/cursor.css into cursor-dark.json, the file T3 Code loads.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const palette = JSON.parse(readFileSync(join(root, "theme/palette.json"), "utf8"));
const css = readFileSync(join(root, "theme/cursor.css"), "utf8");

if (css.length > 100_000) throw new Error(`theme CSS is ${css.length} characters; T3 allows 100,000`);

const { variants, ...base } = palette;
const theme = { ...base, css, variants };
writeFileSync(join(root, "cursor-dark.json"), JSON.stringify(theme, null, 1) + "\n");
console.log(`cursor-dark.json written (${css.length} characters of CSS)`);
