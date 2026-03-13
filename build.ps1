# build.ps1 — build the site-wrapper app for Windows
#
# Usage:
#   .\build.ps1              # builds NSIS installer
#   .\build.ps1 -Bundle nsis # same
#   .\build.ps1 -Bundle msi  # MSI package
#   .\build.ps1 -Bundle all  # NSIS + MSI
#
# Prerequisites:
#   cargo install tauri-cli --version "^2"
#   Install Microsoft Visual C++ Build Tools (MSVC)

param(
    [string]$Bundle = 'nsis'
)

$ErrorActionPreference = 'Stop'

Write-Host '==> Configuring from config.json...' -ForegroundColor Cyan
node configure.js

Write-Host "==> Building (bundles: $Bundle)..." -ForegroundColor Cyan
if ($Bundle -eq 'all') {
    cargo tauri build --bundles nsis,msi
} else {
    cargo tauri build --bundles $Bundle
}

Write-Host ''
Write-Host '==> Done! Artifacts:' -ForegroundColor Green
Get-ChildItem -Recurse src-tauri/target/release/bundle -Include '*.exe','*.msi' | ForEach-Object { $_.FullName }
