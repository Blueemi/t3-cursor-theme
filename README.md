# Cursor theme for T3 Code

A T3 Code theme that makes the desktop and web app look like Cursor's agent window, in dark and light mode.

## Install

```sh
./scripts/install.sh
```

In **Settings → Appearance**, pick **Cursor** for Christmas or **Cursor (No Snow)** for the original look. The installer puts both choices in `~/.t3/userdata/themes/`. Both follow T3's Light, Dark or System setting.

To go back to the stock look, pick **T3 Code**.

## Christmas pixel art

The lights above the chat twinkle slowly. Holly decorates **New Chat**, and the active thread has a green background and a gold dot. A snowman and a Christmas tree sit beside the message box. The decorations shrink or disappear when space is tight.

- Hover over the snowman to see him wave and wink. Click him to throw a snowball at the tree.
- Hover over the tree to light it up. Click it to send a star back to the snowman.
- Hold either one to see it get ready. Release to throw. Reduce Motion keeps the poses and skips the flight.

The decorations respond to the pointer while the chat controls keep their normal shortcuts.

## Winter effects

[Google's Antigravity winter demo](https://x.com/googledevs/status/2132566425483235503) inspired the falling snow, the thin ridge above the message box, and the frost in two corners.

- Move across the box to change the wind. Hover over the attachment or send controls for a puff of snow.
- The snow grows with the width of your text up to a limit. A second paragraph fills the ridge. Clear the draft to let the snow settle.
- Press and hold the snowy edge to flatten it. Release it to let the snow build back up.
- Turn on Reduce Motion in your system settings to keep the winter scene still.

The choice stays active until you switch themes. If you install manually, put `cursor-dark.png` next to `cursor-dark.json` so T3 can load the decorations and snow.

## What it changes

**Sidebar**
- The wordmark is hidden, and the back/forward arrows sit at the right edge.
- **New Chat** and **Search** appear as rows.
- The thread list has **Pinned** and **Projects** section labels.
- Projects show a folder icon: open when the project is expanded, closed when it is collapsed.
- Each thread is a single line: a ring dot, the title, then the time. The open thread has a filled dot and a highlight.

**Header and chat**
- The thread title is a tab chip in the header.
- Chat text is 15px, with Cursor's link blue and inline-code chips.
- Code blocks and user messages are flat cards.
- The details panel on the right is flat.

**Composer**
- Inside a thread, the composer is a single pill-shaped row: a round **+**, the text, the model name with a ⌄, the mic, and a round send button.
- A new, empty thread shows a 608pt-wide composer with the project picker above it.

## Files

| File | What it is |
| --- | --- |
| `theme/palette.json` | Name, color roles for dark mode, and `variants.light` for light mode |
| `theme/cursor.css` | Base theme CSS. Colors are `--cx-*` variables, set for light on `:root` and for dark on `:root.dark` |
| `theme/winter.css` | Snow, frost and pointer effects |
| `theme/christmas.css` | Lights, illustrations and holiday colors |
| `cursor-dark.png` | Pixel art for all poses, lights, holly, snow and frost |
| `scripts/texture.py` | Edit the color palette and pixel grids here. Run `uv run scripts/texture.py` to rebuild the PNG, then `./scripts/install.sh` to install it. |
| `cursor-dark.json` | The built theme file T3 Code loads (`node scripts/build.mjs`) |
| `scripts/install.sh` | Build and copy into T3's themes folder |
| `test/winter.test.mjs`, `test/winter.mjs` | Test the winter effects in headless Chrome with `node scripts/build.mjs && node test/winter.test.mjs` |

## Caveats

Most selectors are the stable ones from T3's theme guide (`data-slot`, `data-testid`, `data-chat-*`). The sidebar layout also relies on some markup that may change between T3 releases:
- the `aria-label`s of the New thread, Search and back/forward controls;
- the order of rows in the thread list.

If a release breaks something, start with the sidebar rules in `theme/cursor.css`.

A theme cannot add parts of the app, so Cursor's Automations/Customize rows, account footer and repo/branch pickers are not reproduced. It also cannot use real macOS window blur, because T3's window is opaque.
