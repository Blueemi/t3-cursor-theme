// Checks the five-threads-per-project "Show more" / "Show less" behavior in headless Chrome.
// The page copies the sidebar markup T3 Code renders (folder rows, thread rows, a gap-px list).
// Run: node test/show-more.test.mjs   (set CHROME to use another Chromium binary)
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "theme/cursor.css"), "utf8");
const chromePath = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const work = mkdtempSync(join(tmpdir(), "t3-cursor-theme-"));
const port = 9400 + Math.floor(Math.random() * 400);

const folder = (name, expanded = true) =>
  `<li data-testid="sidebar-project-folder"><button data-sidebar-row="folder:${name}" aria-expanded="${expanded}"><span>M</span><span class="text-sm">${name}</span><svg></svg></button></li>`;
const project = (name, count) =>
  folder(name) +
  Array.from({ length: count }, (_, i) =>
    `<li data-thread-item="${name}${i + 1}" id="${name}${i + 1}" style="content-visibility:auto;contain-intrinsic-size:auto 36px">` +
    `<div data-testid="sidebar-row-folder" data-sidebar-row="t" role="button" tabindex="0" style="display:flex;height:36px">${name} thread ${i + 1}</div></li>`,
  ).join("");
// "x" and "y" are collapsed projects right before an expanded one: they must not shift the count.
writeFileSync(
  join(work, "page.html"),
  `<!doctype html><html class="dark"><head><style>${css}</style>
<style>ul{list-style:none;margin:0;padding:0;width:260px;display:flex;flex-direction:column;gap:1px}</style></head>
<body><div data-slot="sidebar"><ul>${folder("x", false)}${project("a", 8)}${project("b", 7)}${folder("y", false)}${project("c", 3)}
<li data-testid="sidebar-settled-header">Settled</li></ul></div></body></html>`,
);

const chrome = spawn(chromePath, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${join(work, "profile")}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;

try {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
    } catch {}
    if (!target) await sleep(200);
  }
  if (!target) throw new Error("Chrome did not start");

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) pending.get(m.id)(m), pending.delete(m.id);
  };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result.result.value;
  const press = async ([x, y]) => {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
    await sleep(70);
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
    await sleep(600);
  };
  // Below a row: the "Show more" / "Show less" line drawn by the li's ::after.
  const belowRow = (id) => evaluate(`(()=>{const b=document.getElementById('${id}').getBoundingClientRect();return [b.x+60,b.bottom-14]})()`);
  const onRow = (id) => evaluate(`(()=>{const b=document.getElementById('${id}').firstElementChild.getBoundingClientRect();return [b.x+40,b.y+10]})()`);
  const snapshot = () => evaluate(`(()=>{
    const rows={}, labels={};
    for (const li of document.querySelectorAll('li[data-thread-item]')) {
      rows[li.id]=Math.round(li.firstElementChild.getBoundingClientRect().height);
      const a=getComputedStyle(li,'::after');
      if (a.content!=='none') labels[li.id]=a.content.replace(/"/g,'')+(a.visibility==='visible'&&parseFloat(a.height)>0?'':' (hidden)');
    }
    return {rows,labels};
  })()`);
  const check = (name, condition) => {
    console.log(`${condition ? "ok  " : "FAIL"} ${name}`);
    if (!condition) failures++;
  };
  const shown = (s, ids) => ids.every((i) => s.rows[i] === 30);
  const hidden = (s, ids) => ids.every((i) => s.rows[i] === 0);

  await send("Page.navigate", { url: "file://" + join(work, "page.html") });
  await sleep(800);

  let s = await snapshot();
  check("five threads per project, the rest hidden", shown(s, ["a1", "a5", "b5", "c3"]) && hidden(s, ["a6", "a8", "b6", "b7"]));
  check("one Show more per long project, none for short ones", s.labels.a5 === "Show more" && s.labels.b5 === "Show more" && !s.labels.c3 && !s.labels.a4);

  await press(await onRow("a5"));
  check("clicking the fifth thread does not expand", hidden(await snapshot(), ["a6"]));

  await press(await belowRow("a5"));
  s = await snapshot();
  check("Show more opens only its own project", shown(s, ["a6", "a7", "a8"]) && hidden(s, ["b6", "b7"]));
  check("Show more hides itself and Show less appears", s.labels.a5 === "Show more (hidden)" && s.labels.a8 === "Show less");

  for (const row of ["a6", "a8", "a2", "b5"]) await press(await onRow(row));
  check("clicking threads keeps the project open", shown(await snapshot(), ["a6", "a8"]));

  await press(await belowRow("a8"));
  s = await snapshot();
  check("Show less folds back to five", hidden(s, ["a6", "a7", "a8"]) && s.labels.a5 === "Show more");

  await press(await belowRow("a5"));
  check("Show more works again after Show less", shown(await snapshot(), ["a6", "a8"]));
} finally {
  chrome.kill();
  await sleep(300);
  rmSync(work, { recursive: true, force: true });
}

console.log(failures ? `${failures} check(s) failed` : "all checks passed");
process.exit(failures ? 1 : 0);
