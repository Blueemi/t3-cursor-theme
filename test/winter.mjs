// Exercise the built theme against the T3 Code composer markup.
export async function checkWinter({ check, evaluate, send, sleep }) {
  const page = `
    <div data-slot="sidebar" style="position:absolute"><button aria-label="New thread"></button></div>
    <header data-chat-header style="position:relative;height:48px"></header>
    <div data-chat-column data-chat-composer-overlay id="overlay" style="position:absolute;bottom:0;width:100%;pointer-events:none">
      <div data-timeline-row-kind></div>
      <div id="lane"><div data-chat-composer-stack id="stack" style="position:relative;z-index:10;margin:auto;width:500px;pointer-events:auto">
      <div data-slot="composer-shell" id="shell" style="position:relative;margin:auto;width:500px">
        <div data-slot="composer-host" style="position:relative"><div style="position:relative">
          <form data-chat-composer-form>
            <div style="position:relative" id="frame">
              <div data-chat-composer-main-surface style="position:relative">
                <div data-chat-composer-surface>
                  <div data-chat-composer-body>
                    <div class="composer-tiptap" id="draft" contenteditable><p><br></p></div>
                  </div>
                  <div data-chat-composer-footer>
                    <div><button id="attach" type="button" aria-label="Attach files or a folder">+</button></div>
                    <div data-chat-composer-actions><button id="send" type="button" aria-label="Send message">↑</button></div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div></div>
      </div>
      </div></div>
    </div>`;
  await evaluate(`document.body.innerHTML = ${JSON.stringify(
    '<div id="viewport" style="position:relative;overflow:auto;width:560px;height:220px">' + page + '</div>',
  )}`);
  check("only the holiday art uses pixel scaling", await evaluate(`(() => {
    const sprites = [
      ["[data-chat-header]", "::before"], ["[data-chat-header]", "::after"],
      ["[data-slot=sidebar] button", "::before"], ["#lane", "::after"], ["#overlay", "::after"],
      ["#stack", "::before"], ["#stack", "::after"], ["#shell", "::after"],
      ["[data-chat-composer-main-surface]", "::before"], ["[data-chat-composer-surface]", "::before"],
    ];
    return sprites.every(([sel, part]) => getComputedStyle(document.querySelector(sel), part).imageRendering === "pixelated")
      && getComputedStyle(document.getElementById("draft")).imageRendering === "auto";
  })()`));
  check("Christmas lights fit the header and leave controls clickable", await evaluate(`(() => {
    const header = document.querySelector("[data-chat-header]");
    const lights = getComputedStyle(header, "::before");
    if (lights.width !== "0px" || lights.pointerEvents !== "none") return false;
    header.style.width = "1100px";
    const expanded = lights.width;
    header.style.width = "";
    return expanded === "420px";
  })()`));
  check("tree and snowman stay in the margins without adding scrollbars", await evaluate(`(() => {
    const viewport = document.getElementById("viewport");
    const tree = getComputedStyle(document.querySelector("[data-chat-composer-overlay]"), "::after");
    const snowman = getComputedStyle(document.getElementById("lane"), "::after");
    const ok = [740, 560, 500].every(width => {
      viewport.style.width = width + "px";
      const size = Math.min(84, Math.max(0, (width - 500) / 2 - 9));
      return [tree, snowman].every(s => s.pointerEvents === "auto" && s.cursor === "pointer" && parseFloat(s.width) === size)
        && viewport.scrollWidth === width && viewport.scrollHeight === viewport.clientHeight;
    });
    viewport.style.width = "560px";
    return ok;
  })()`));
  const count = () => evaluate('document.getAnimations().filter(a => a.animationName === "cx-snowfall").length');
  const scale = () => evaluate(`(() => {
    const s = getComputedStyle(document.getElementById("shell"), "::after");
    void s.transform;
    for (const a of document.getAnimations()) if (a instanceof CSSTransition) a.finish();
    return new DOMMatrix(s.transform).d;
  })()`);
  const depth = () => evaluate('parseFloat(getComputedStyle(document.getElementById("shell"), "::after").height)');
  const empty = await depth();
  check("three falling layers above the empty composer", await count() === 3 && empty > 0);
  check("no extra scroll range through an entire snowfall cycle", await evaluate(`(() => {
    const viewport = document.getElementById("viewport");
    const snow = document.getAnimations().filter(a => a.animationName === "cx-snowfall");
    const positions = new Set();
    for (let frame = 0; frame < 20; frame++) {
      for (const a of snow) a.currentTime = a.effect.getTiming().duration * frame / 20;
      const flakes = getComputedStyle(document.querySelector("form"), "::after");
      if (flakes.backgroundImage === "none") return false;
      positions.add(flakes.backgroundPosition);
      if (viewport.scrollHeight !== viewport.clientHeight || viewport.scrollWidth !== viewport.clientWidth) return false;
    }
    return positions.size === 20;
  })()`));

  // Exercise plain text edits within the same paragraph, as in TipTap.
  await evaluate('document.getElementById("draft").focus()');
  await send("Input.insertText", { text: "Snow" });
  const first = await depth();
  await send("Input.insertText", { text: " builds with each word" });
  const longer = await depth();
  check("snow grows within one line", first > empty && longer > first + 3);
  await evaluate('document.getElementById("draft").insertAdjacentHTML("beforeend", "<p>More</p>")');
  check("a second paragraph adds snow", await depth() > longer);
  await evaluate('document.getElementById("draft").innerHTML = "<p><br></p>"');
  check("clearing a draft restores the ridge", await depth() === empty);

  const pointer = (type, x, y) => send("Input.dispatchMouseEvent", {
    type, x, y, ...(type === "mouseMoved" ? {} : { button: "left", clickCount: 1 }),
  });
  const point = (id, offset = 0) => evaluate(`(() => {
    const r = document.getElementById("${id}").getBoundingClientRect();
    return [r.left + r.width / 2, r.top + (${offset} || r.height / 2)];
  })()`);
  for (const id of ["attach", "send"]) {
    const [x, y] = await point(id);
    await pointer("mouseMoved", x, y);
    const puff = await evaluate(`(() => {
      const s = getComputedStyle(document.getElementById("frame"), "::after");
      return [document.elementFromPoint(${x}, ${y}).id, s.animationName, parseFloat(s.left)];
    })()`);
    check(id + " stays clickable and lifts powder on its own side",
      puff[0] === id && puff[1] === "cx-powder" && (id === "attach" ? puff[2] < 100 : puff[2] > 300));
    await pointer("mouseMoved", 2, 2);
  }

  const [x, y] = await point("shell", -1);
  await pointer("mouseMoved", x, y);
  await pointer("mousePressed", x, y);
  await sleep(50);
  check("pressing the ridge flattens it", await scale() < .2);
  await pointer("mouseReleased", x, y);
  check("releasing restores the snow", await scale() === 1);

  // A click in the editor must never count as a press on either illustration.
  const draft = await point("draft");
  await pointer("mouseMoved", ...draft);
  await pointer("mousePressed", ...draft);
  const armed = () => evaluate(`["::before", "::after"].some(part =>
    getComputedStyle(document.getElementById("stack"), part).getPropertyValue("--cx-windup") === "1")`);
  check("editor clicks do not start a throw", !await armed());
  await pointer("mouseReleased", ...draft);
  await send("Input.insertText", { text: "Keep my draft" });

  const figure = id => evaluate(`(() => {
    const rect = document.getElementById("overlay").getBoundingClientRect();
    const s = getComputedStyle(document.getElementById("${id}"), "::after");
    return [rect.left + parseFloat(s.left) + parseFloat(s.width) / 2,
      rect.bottom - parseFloat(s.bottom) - parseFloat(s.height) / 2];
  })()`);
  for (const [id, name, receiver, part] of [
    ["lane", "snowman", "overlay", "::before"],
    ["overlay", "tree", "lane", "::after"],
  ]) {
    const target = await figure(id);
    await pointer("mouseMoved", ...target);
    check(name + " reacts to hover independently", await evaluate(`(() => {
      const pose = id => getComputedStyle(document.getElementById(id), "::after").animationName;
      return pose("${id}") === "cx-poses" && pose("${receiver}") === "none";
    })()`));
    check(name + " shows all five pixel poses", await evaluate(`(() => {
      const motion = document.getAnimations().find(a => a.animationName === "cx-poses");
      if (!motion) return false;
      const style = getComputedStyle(document.getElementById("${id}"), "::after");
      motion.pause();
      const poses = [];
      for (let i = 0; i < 5; i++) {
        motion.currentTime = motion.effect.getTiming().duration * (i + .5) / 5;
        poses.push(parseFloat(style.backgroundPositionX));
      }
      return poses.join(",") === "0,25,50,75,100";
    })()`));
    await pointer("mousePressed", ...target);
    check(name + " prepares to throw", await armed());
    await pointer("mouseReleased", ...target);
    await pointer("mouseMoved", 2, 2);

    // Advance the actual transitions to known times to avoid racing a frame.
    check(name + " throws across the box and gets a reaction", await evaluate(`(() => {
      const viewport = document.getElementById("viewport");
      const stack = document.getElementById("stack");
      const flight = getComputedStyle(stack, "${part}");
      const receiver = getComputedStyle(document.getElementById("${receiver}"), "::after");
      const motions = document.getAnimations().filter(a =>
        ["--cx-windup", "--cx-landing"].includes(a.transitionProperty));
      if (motions.length !== 2 || flight.pointerEvents !== "none") return false;
      const duration = motions.find(a => a.transitionProperty === "--cx-windup").effect.getTiming().duration;
      const seek = ms => motions.forEach(a => { a.pause(); a.currentTime = ms; });
      const stable = () => viewport.scrollWidth === viewport.clientWidth && viewport.scrollHeight === viewport.clientHeight;
      const hit = () => parseFloat(receiver.backgroundPositionY) > 70;
      let ok = true;
      for (const width of [740, 560]) {
        viewport.style.width = width + "px";
        seek(duration / 2);
        ok &&= stable() && !hit() && Number(flight.opacity) > .95 &&
          Math.abs(parseFloat(flight.left) - stack.clientWidth / 2) < 25 &&
          parseFloat(flight.bottom) > stack.clientHeight;
        seek(duration + 200);
        ok &&= stable() && hit() && Number(flight.opacity) === 0;
      }
      motions.forEach(a => a.finish());
      return ok && !hit();
    })()`));
  }
  check("both throws preserve the draft", await evaluate('document.getElementById("draft").textContent === "Keep my draft"'));

  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  const tree = await figure("overlay");
  await pointer("mouseMoved", ...tree);
  await pointer("mousePressed", ...tree);
  check("Reduce Motion allows static reactions without a flight", !await armed() &&
    await evaluate('getComputedStyle(document.getElementById("stack"), "::after").content === "none"'));
  await pointer("mouseReleased", ...tree);
  await pointer("mouseMoved", ...await point("send"));
  check("Reduce Motion stops snowfall, powder and twinkling", await evaluate(
    '!document.getAnimations().some(a => ["cx-snowfall", "cx-powder", "cx-glimmer"].includes(a.animationName))'));
}
