#!/bin/sh
# Install both choices in T3 Code's Appearance settings.
set -e
cd "$(dirname "$0")/.."
dest="${T3_THEMES_DIR:-$HOME/.t3/userdata/themes}"
mkdir -p "$dest"
node scripts/build.mjs --plain-dir "$dest"
cp cursor-dark.png cursor-dark.json "$dest/"
echo "Installed to $dest"
echo 'In T3 Code, pick "Cursor" for snow or "Cursor (No Snow)" in Settings > Appearance.'
