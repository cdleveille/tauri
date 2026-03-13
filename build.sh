#!/usr/bin/env bash
# build.sh — build the site-wrapper app for Linux (AppImage by default)
#
# Usage:
#   ./build.sh                  # builds AppImage
#   ./build.sh appimage         # same
#   ./build.sh deb              # Debian package
#   ./build.sh rpm              # RPM package
#   ./build.sh all              # all Linux bundle types
#
# Prerequisites:
#   cargo install tauri-cli --version "^2"
#   sudo apt install libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf   # Debian/Ubuntu
#   sudo pacman -S webkit2gtk-4.1 libappindicator-gtk3 librsvg                          # Arch

set -euo pipefail

BUNDLE=${1:-appimage}

echo "==> Configuring from config.json..."
node configure.js

echo "==> Building (bundles: $BUNDLE)..."
# APPIMAGE_EXTRACT_AND_RUN=1 — required on Arch/CachyOS (no FUSE2 by default).
# NO_STRIP=1 — linuxdeploy bundles an old `strip` that can't handle the modern
# .relr.dyn ELF section type used by Arch's system libraries; disabling strip
# avoids library corruption and the resulting build failure.
export APPIMAGE_EXTRACT_AND_RUN=1
export NO_STRIP=1
if [ "$BUNDLE" = "all" ]; then
  cargo tauri build --bundles appimage,deb,rpm
else
  cargo tauri build --bundles "$BUNDLE"
fi

echo ""
echo "==> Cleaning up build artifacts..."
find src-tauri/target/release/bundle/appimage -maxdepth 1 -name "*.AppDir" -type d -exec rm -rf {} + 2>/dev/null || true

echo "==> Done! Artifacts:"
find src-tauri/target/release/bundle -type f \( -name "*.AppImage" -o -name "*.deb" -o -name "*.rpm" \) 2>/dev/null | sort
