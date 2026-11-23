#!/bin/sh
# Builds the theme and copies it into T3 Code's themes folder.
set -e
cd "$(dirname "$0")/.."
node scripts/build.mjs
dest="${T3_THEMES_DIR:-$HOME/.t3/userdata/themes}"
mkdir -p "$dest"
cp cursor-dark.json "$dest/cursor-dark.json"
echo "Installed to $dest/cursor-dark.json"
echo "In T3 Code, pick \"Cursor\" in Settings > Appearance (pick it again if it is already selected)."
