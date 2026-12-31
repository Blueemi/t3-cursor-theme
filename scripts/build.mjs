// Build the Cursor theme. The installer also requests the plain variant.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = file => readFileSync(join(root, "theme", file), "utf8");
const { variants, ...base } = JSON.parse(read("palette.json"));
const cursor = read("cursor.css");

function build(file, name, css) {
  if (css.length > 100_000) throw new Error(`theme CSS is ${css.length} characters; T3 allows 100,000`);
  writeFileSync(file, JSON.stringify({ ...base, name, css, variants }, null, 1) + "\n");
  console.log(`${file} written (${css.length} characters of CSS)`);
}

build(join(root, "cursor-dark.json"), base.name, [cursor, read("winter.css"), read("christmas.css")].join("\n"));
if (process.argv[2] === "--plain-dir") {
  build(join(process.argv[3], "cursor-no-snow.json"), base.name + " (No Snow)", cursor);
}
