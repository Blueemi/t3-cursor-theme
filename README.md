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
- Each project shows 5 threads, then **Show more**. Clicking it slides the rest open. **Show less** at the bottom folds the list back to 5.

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
| `test/show-more.test.mjs` | Headless Chrome check of Show more / Show less (`node test/show-more.test.mjs`) |

## How "Show more" works without JavaScript

A theme can only add CSS, and CSS cannot remember a click, so the expand and collapse are built from a few tricks:

1. **Which threads hide.** A thread hides when it is not one of the first five rows after a project folder row (`li[data-testid="sidebar-project-folder"] + li[data-thread-item] …`).
2. **Where the open/closed state lives.** The 5th row and every hidden row carry a registered custom property, `--cx-open`. A paused, 1ms animation sets it to 0 at the start and 1 at the end.
3. **Show more.** Pressing the 5th row's `::after` ("Show more") sets `animation-play-state: running` while the mouse is down. The 1ms animation finishes and stays at 1.
4. **Show less.** Pressing the last row's `::after` ("Show less") swaps the animation name to `cx-close`. When the mouse is released, a fresh, paused `cx-open` starts again at 0.
5. **Animating the rows.** Rows read `--cx-open` from their `li` with `@container style(--cx-open: …)` queries. Their height, margin and opacity change through ordinary transitions, which gives the slide.
6. **Ignoring clicks on threads.** A press only counts when the row itself is not hovered, so clicking a thread never opens or closes the list.
7. **List spacing.** Hidden rows pull up 1px to cancel the list's `gap-px`.

Limits:
- An open project folds back to 5 after a restart, or when you collapse and re-expand it.
- If the thread you are in is past the 5th, it stays visible while the list is folded.
- Show more and Show less cannot be reached with the keyboard.

## Caveats

Most selectors are the stable ones from T3's theme guide (`data-slot`, `data-testid`, `data-chat-*`). The sidebar layout also relies on some markup that may change between T3 releases:
- the `aria-label`s of the New thread, Search and back/forward controls;
- the order of rows in the thread list;
- the 1px gap between list rows.

If a release breaks something, start with the sidebar rules in `theme/cursor.css`.

A theme cannot add parts of the app, so Cursor's Automations/Customize rows, account footer and repo/branch pickers are not reproduced. It also cannot use real macOS window blur, because T3's window is opaque.
