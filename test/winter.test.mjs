// Run with Node 22+ and Chrome. Set CHROME to use another Chromium binary.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkWinter } from "./winter.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { css } = JSON.parse(readFileSync(join(root, "cursor-dark.json"), "utf8"));
const chromePath = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const work = mkdtempSync(join(tmpdir(), "t3-cursor-theme-"));
const profile = join(work, "profile");
const page = join(work, "page.html");
let chrome;
let socket;
let failures = 0;

try {
  copyFileSync(join(root, "cursor-dark.png"), join(work, "cursor-dark.png"));
  writeFileSync(page, `<!doctype html><html class="dark"><head>
    <style>:root{--theme-background-image:url("./cursor-dark.png")}</style>
    <style>${css}</style></head><body></body></html>`);

  chrome = spawn(chromePath, [
    "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
    "--no-first-run", pathToFileURL(page).href,
  ], { stdio: "ignore" });
  await once(chrome, "spawn");

  // Use only the temporary profile's debugging port and test page.
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(100);
    try {
      const port = parseInt(readFileSync(join(profile, "DevToolsActivePort"), "utf8"), 10);
      const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      target = pages.find(t => t.type === "page" && t.url === pathToFileURL(page).href);
    } catch (error) {
      if (error.code !== "ENOENT" && error.cause?.code !== "ECONNREFUSED") throw error;
    }
  }
  if (!target) throw new Error("Chrome did not open the test page");

  socket = new WebSocket(target.webSocketDebuggerUrl);
  await once(socket, "open");
  let id = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message));
    else request.resolve(message.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await send("Runtime.evaluate", { expression, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  const check = (name, condition) => {
    console.log(`${condition ? "ok  " : "FAIL"} ${name}`);
    if (!condition) failures++;
  };

  // Chrome can list the page before it has parsed the styles and body.
  const ready = `location.href === ${JSON.stringify(pathToFileURL(page).href)} && document.readyState === "complete"`;
  for (let i = 0; !(await evaluate(ready)); i++) {
    if (i === 50) throw new Error("The theme test page did not finish loading");
    await sleep(100);
  }
  await checkWinter({ check, evaluate, send, sleep });
} finally {
  socket?.close();
  if (chrome?.pid && chrome.exitCode === null && chrome.signalCode === null) {
    const exit = once(chrome, "exit");
    chrome.kill();
    await exit;
  }
  rmSync(work, { recursive: true, force: true, maxRetries: 3 });
}

console.log(failures ? `${failures} check(s) failed` : "all checks passed");
process.exitCode = failures ? 1 : 0;
