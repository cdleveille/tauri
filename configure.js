#!/usr/bin/env node
/**
 * Reads config.json and generates src-tauri/tauri.conf.json.
 * Run this before every build: node configure.js
 *
 * Environment variable overrides (useful in CI):
 *   APP_URL, APP_NAME, APP_IDENTIFIER, APP_VERSION
 */

const fs = require('fs');
const path = require('path');

// ── Load config ──────────────────────────────────────────────────────────────
const configPath = path.join(__dirname, 'config.json');
if (!fs.existsSync(configPath)) {
  console.error('Error: config.json not found.');
  process.exit(1);
}

const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));

// Allow CI overrides via env vars
const url        = process.env.APP_URL        || cfg.url;
const appName    = process.env.APP_NAME       || cfg.appName;
const identifier = process.env.APP_IDENTIFIER || cfg.identifier;
const version    = process.env.APP_VERSION    || cfg.version    || '0.1.0';

// ── Validate ─────────────────────────────────────────────────────────────────
for (const [k, v] of [['url', url], ['appName', appName], ['identifier', identifier]]) {
  if (!v) { console.error(`Error: "${k}" is required in config.json`); process.exit(1); }
}

if (!/^https?:\/\//.test(url)) {
  console.error('Error: "url" must start with http:// or https://');
  process.exit(1);
}

if (!/^[a-z0-9]+(\.[a-z0-9]+){2,}$/.test(identifier)) {
  console.error('Error: "identifier" must be a reverse-domain name like com.example.myapp');
  process.exit(1);
}

// ── Icons (prefer larger sizes first) ────────────────────────────────────────
const iconsDir = path.join(__dirname, 'icons');
const wantedPngs = ['icon1024.png', 'icon512.png', 'icon256.png', 'icon128.png',
                    'icon64.png', 'icon32.png'];
const available = new Set(fs.readdirSync(iconsDir));

const icons = [];
for (const f of wantedPngs) {
  if (available.has(f)) icons.push(`../icons/${f}`);
}
if (available.has('icon.ico'))  icons.push('../icons/icon.ico');
if (available.has('icon.icns')) icons.push('../icons/icon.icns');

if (icons.length === 0) {
  console.warn('Warning: No icons found — the build may fail. Run: npx @tauri-apps/cli icon icons/icon1024.png');
}

// ── Generate tauri.conf.json ──────────────────────────────────────────────────
const conf = {
  $schema: 'https://schema.tauri.app/config/2',
  productName: appName,
  version,
  identifier,
  build: {
    frontendDist: '../dist',
    beforeDevCommand: '',
    beforeBuildCommand: ''
  },
  app: {
    windows: [
      {
        title: cfg.windowTitle || appName,
        width:  cfg.windowWidth  || 1280,
        height: cfg.windowHeight || 800,
        resizable: cfg.resizable !== false,
        url
      }
    ],
    security: {
      csp: null
    }
  },
  bundle: {
    active: true,
    targets: 'all',
    icon: icons,
    category:         cfg.category    || 'Utility',
    shortDescription: cfg.description || `${appName} — powered by Tauri`,
    longDescription:  cfg.description || `${appName} — powered by Tauri`
  }
};

const outPath = path.join(__dirname, 'src-tauri', 'tauri.conf.json');
fs.writeFileSync(outPath, JSON.stringify(conf, null, 2) + '\n');

console.log('✓ src-tauri/tauri.conf.json written');
console.log(`  name       : ${appName}`);
console.log(`  identifier : ${identifier}`);
console.log(`  version    : ${version}`);
console.log(`  url        : ${url}`);
console.log(`  icons      : ${icons.length} file(s)`);
