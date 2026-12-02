# Cursor theme for T3 Code

A T3 Code theme that makes the desktop and web app look like Cursor's agent window, in dark and light mode.

## Install

```sh
./scripts/install.sh
```

This builds `cursor-dark.json` and copies it to `~/.t3/userdata/themes/`. Then pick **Cursor** in T3 Code under Settings → Appearance. If it is already selected, pick it again to reload it. Light or dark follows T3's own appearance setting (Light, Dark or System).

To go back to the stock look, pick the **T3 Code** theme.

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
| `theme/cursor.css` | All custom CSS. Colors are `--cx-*` variables, set for light on `:root` and for dark on `:root.dark` |
| `cursor-dark.json` | The built theme file T3 Code loads (`node scripts/build.mjs`) |
| `scripts/install.sh` | Build and copy into T3's themes folder |

## Caveats

Most selectors are the stable ones from T3's theme guide (`data-slot`, `data-testid`, `data-chat-*`). The sidebar layout also relies on some markup that may change between T3 releases:
- the `aria-label`s of the New thread, Search and back/forward controls;
- the order of rows in the thread list.

If a release breaks something, start with the sidebar rules in `theme/cursor.css`.

A theme cannot add parts of the app, so Cursor's Automations/Customize rows, account footer and repo/branch pickers are not reproduced. It also cannot use real macOS window blur, because T3's window is opaque.
