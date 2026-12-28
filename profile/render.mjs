import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const GITHUB_DATA_PATH = path.join(__dirname, 'data', 'github.json');
const CARDS_DIR = path.join(ROOT_DIR, 'cards');
const README_PATH = path.join(ROOT_DIR, 'README.md');

const FONTS = {
  cinzel700: path.join(ROOT_DIR, 'node_modules/@fontsource/cinzel/files/cinzel-latin-700-normal.woff2'),
  cinzel900: path.join(ROOT_DIR, 'node_modules/@fontsource/cinzel/files/cinzel-latin-900-normal.woff2'),
  mono400: path.join(ROOT_DIR, 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'),
  mono600: path.join(ROOT_DIR, 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2'),
  mono700: path.join(ROOT_DIR, 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2'),
  inter400: path.join(ROOT_DIR, 'node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2'),
  inter600: path.join(ROOT_DIR, 'node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2'),
  inter700: path.join(ROOT_DIR, 'node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2')
};

const FONT_BUFFERS = {};

async function loadFonts() {
  for (const [key, p] of Object.entries(FONTS)) {
    FONT_BUFFERS[key] = await fs.readFile(p);
  }
}

async function fontFaceCss(family, weight, key, text) {
  const uniqueChars = [...new Set(String(text) + ' ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;!?\'"-_/>@#%&*()+=[]{}|·↗✓')].join('');
  const buf = await subsetFont(FONT_BUFFERS[key], uniqueChars, { targetFormat: 'woff2' });
  const b64 = Buffer.from(buf).toString('base64');
  return `@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};src:url('data:font/woff2;base64,${b64}') format('woff2');}`;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const CUSTOM_ICONS = {
  linkedin:
    'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z',
  mail: 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z',
  shield: 'M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm0 2.18l6 2.25v4.66c0 4.08-2.55 7.91-6 8.95-3.45-1.04-6-4.87-6-8.95V6.43l6-2.25zm-1 11.32l5-5-1.41-1.41L11 12.67l-1.59-1.59L8 12.5l3 3z',
  map: 'M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z',
  utensils:
    'M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z',
  book: 'M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM9 4h2v5l-1-.75L9 9V4zm9 16H6V4h1v9l3-2.25L13 13V4h5v16z',
  swords:
    'M6.92 5H5l9 9 1-.94m4.96 6.06-1.41 1.41-2.83-2.83-2.12 2.12-1.41-1.41 2.12-2.12-1.41-1.41-2.12 2.12-1.41-1.41 2.12-2.12-1.42-1.42-1.41 1.41-1.41-1.41L9.75 7.75 5 3V5l4 4L4.76 13.24l1.41 1.41 4.24-4.24 1.41 1.41-4.24 4.24 1.41 1.41 4.24-4.24 2.83 2.83 1.41-1.41-2.83-2.83L19 7.5V5h-1.92l-3.84 3.84L6.92 5z',
  openai:
    'M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.8956zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z',
  xgboost: 'M12 2L3 7v10l9 5 9-5V7l-9-5zm0 2.2L19 8v8l-7 3.8L5 16V8l7-3.8zM8 9l3.1 3L8 15h2.2l2-2 2 2H16l-3.1-3L16 9h-2.2l-2 2-2-2H8z'
};

function getIcon(slug) {
  if (slug) {
    const key = 'si' + slug.charAt(0).toUpperCase() + slug.slice(1);
    if (simpleIcons[key]?.path) {
      return {
        path: simpleIcons[key].path,
        hex: simpleIcons[key].hex ? `#${simpleIcons[key].hex}` : null
      };
    }
    if (CUSTOM_ICONS[slug]) {
      const hexMap = {
        linkedin: '#0A66C2',
        mail: '#E5BE67',
        shield: '#38BDF8',
        map: '#FB7185',
        utensils: '#FBBF24',
        book: '#7DD3FC',
        openai: '#E2E8F0',
        xgboost: '#38BDF8'
      };
      return { path: CUSTOM_ICONS[slug], hex: hexMap[slug] || null };
    }
  }
  return { path: CUSTOM_ICONS.shield, hex: '#E5BE67' };
}

function hexToRgb(hex) {
  const clean = String(hex || '#888888').replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function readableIconColor(hex, mode, fallback) {
  if (!hex) return fallback;
  const { r, g, b } = hexToRgb(hex);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (mode === 'dark' && lum < 55) return '#f1f5f9';
  if (mode === 'light' && lum > 210) return '#2a1b0b';
  return hex;
}

function wrapLines(text, maxChars, maxLines = 3) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length === maxLines) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

// Shared motion helpers — inspired by inbesat's lively SVG choreography
// (every animated SVG also ships with a -still.svg for prefers-reduced-motion)
function baseRevealCss(animated) {
  if (!animated) return '';
  return `
    .rv { animation: rv .85s cubic-bezier(.2,.7,.2,1) both; animation-delay: var(--d, 0s); }
    @keyframes rv { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .blink { animation: bl 1.1s steps(2, start) infinite; }
    @keyframes bl { 0%,49% { opacity: 1; } 50%,100% { opacity: 0; } }
    .pulse { animation: pl 2.4s ease-in-out infinite; animation-delay: var(--d, 0s); }
    @keyframes pl { 0%,100% { opacity: .45; } 50% { opacity: 1; } }
    .sheen { animation: sh 6.5s ease-in-out infinite; animation-delay: var(--d, 0s); }
    @keyframes sh { 0%,100% { opacity: 0; transform: translateX(-180px); } 45%,65% { opacity: 0.28; } 100% { opacity: 0; transform: translateX(1280px); } }
  `;
}

// ---------------------------------------------------------------------------
// 1. HERO BANNER (Panoramic Fantasy Citadel + Celestial Astrolabe + Motion)
// ---------------------------------------------------------------------------
async function renderHero(config, t, mode, animated = true) {
  const W = 1200;
  const H = 330;
  const titleText = config.name.toUpperCase();
  const subText = config.tagline;
  const badgeText = `ESTATE OF @${config.username.toUpperCase()}  ·  BUILD · SHIP · SCALE`;

  const fonts = [
    await fontFaceCss('Cinzel', 900, 'cinzel900', titleText),
    await fontFaceCss('JetBrains Mono', 600, 'mono600', badgeText + subText)
  ].join('\n');

  // Deterministic starfield with subtle cross-sparkles on brightest stars
  let stars = '';
  for (let i = 0; i < 92; i++) {
    const sx = ((i * 197 + 41) % (W - 40)) + 20;
    const sy = ((i * 89 + 17) % 210) + 12;
    const sr = i % 9 === 0 ? 2.2 : i % 3 === 0 ? 1.3 : 0.8;
    const op = (0.24 + ((i * 13) % 62) / 100).toFixed(2);
    const delay = ((i * 0.29) % 4.2).toFixed(2);
    const cls = animated && i % 3 === 0 ? ` class="twinkle" style="--d:${delay}s"` : '';
    const fill = mode === 'dark' ? '#f8e6b4' : '#b38632';
    stars += `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${fill}" opacity="${op}"${cls}/>`;
    if (i % 15 === 0) {
      stars += `<path d="M${sx - 6} ${sy} L${sx + 6} ${sy} M${sx} ${sy - 6} L${sx} ${sy + 6}" stroke="${fill}" stroke-width="0.6" opacity="0.45"${cls}/>`;
    }
  }

  // Subtle constellation lines (left & right sky)
  const constellations = `
    <g stroke="${mode === 'dark' ? '#e5be67' : '#9a6b19'}" stroke-width="0.6" fill="none" opacity="${mode === 'dark' ? '0.2' : '0.24'}"${animated ? ' class="constel"' : ''}>
      <polyline points="118,62 168,44 218,74 268,52 312,86"/>
      <polyline points="920,58 972,82 1030,48 1084,76 1126,46"/>
      <circle cx="118" cy="62" r="2" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="168" cy="44" r="1.8" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="218" cy="74" r="2.2" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="268" cy="52" r="1.7" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="312" cy="86" r="1.9" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="920" cy="58" r="1.8" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="972" cy="82" r="2.2" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="1030" cy="48" r="1.9" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="1084" cy="76" r="2" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      <circle cx="1126" cy="46" r="1.6" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
    </g>
  `;

  // Astrolabe degree tick marks around central circle
  let ticks = '';
  for (let a = 0; a < 360; a += 15) {
    const rad = (a * Math.PI) / 180;
    const r1 = a % 45 === 0 ? 128 : 134;
    const r2 = 140;
    const x1 = (600 + r1 * Math.cos(rad)).toFixed(1);
    const y1 = (162 + r1 * Math.sin(rad)).toFixed(1);
    const x2 = (600 + r2 * Math.cos(rad)).toFixed(1);
    const y2 = (162 + r2 * Math.sin(rad)).toFixed(1);
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}" stroke-width="${a % 45 === 0 ? '1.3' : '0.7'}"/>`;
  }

  // Rising golden embers / fireflies across the valley
  let embers = '';
  for (let i = 0; i < 24; i++) {
    const ex = 48 + ((i * 51) % (W - 96));
    const ey = 230 + ((i * 23) % 78);
    const er = (1.3 + (i % 3) * 0.75).toFixed(1);
    const dur = (4.2 + (i % 5) * 1.1).toFixed(1);
    const delay = ((i * 0.37) % 4.5).toFixed(2);
    const cls = animated ? ` class="ember" style="animation-duration:${dur}s;animation-delay:${delay}s"` : '';
    embers += `<circle cx="${ex}" cy="${ey}" r="${er}" fill="#f3d58d" opacity="0.65"${cls}/>`;
  }

  // Shooting stars
  const shootingStars = animated
    ? `
    <g stroke-linecap="round">
      <line x1="180" y1="30" x2="290" y2="62" stroke="url(#meteor)" stroke-width="1.8" class="meteor m1"/>
      <line x1="760" y1="18" x2="880" y2="54" stroke="url(#meteor)" stroke-width="1.5" class="meteor m2"/>
    </g>`
    : '';

  // Citadel glowing lantern windows
  const windows = [
    [138, 198], [138, 218], [160, 188], [160, 210], [182, 204], [218, 218],
    [982, 212], [1006, 192], [1006, 214], [1034, 182], [1034, 206], [1058, 200], [1082, 218]
  ]
    .map(([wx, wy], i) => {
      const cls = animated ? ` class="lantern" style="--d:${(i * 0.41).toFixed(2)}s"` : '';
      return `<rect x="${wx}" y="${wy}" width="4.5" height="7" rx="1.2" fill="#f3d58d" opacity="0.9"${cls}/>`;
    })
    .join('');

  const animCss = animated
    ? `
    ${baseRevealCss(true)}
    .twinkle { animation: tw 3.1s ease-in-out infinite; animation-delay: var(--d, 0s); }
    @keyframes tw { 0%,100% { opacity: 0.14; } 50% { opacity: 1; } }
    .constel { animation: co 6.5s ease-in-out infinite; }
    @keyframes co { 0%,100% { opacity: 0.12; } 50% { opacity: 0.36; } }
    .lantern { animation: ln 3.9s ease-in-out infinite; animation-delay: var(--d, 0s); }
    @keyframes ln { 0%,100% { opacity: 0.4; } 50% { opacity: 1; } }
    .ember { animation: em 5s ease-in-out infinite; }
    @keyframes em { 0% { opacity: 0; transform: translate(0,0); } 28% { opacity: 0.9; } 70% { opacity: 0.45; } 100% { opacity: 0; transform: translate(12px,-92px); } }
    .orbit { transform-origin: 600px 162px; animation: orb 26s linear infinite; }
    .orbit-rev { transform-origin: 600px 162px; animation: orbR 40s linear infinite; }
    @keyframes orb { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes orbR { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
    .sweep { animation: sw 6.2s ease-in-out infinite; }
    @keyframes sw { 0% { transform: translateX(-360px) skewX(-18deg); opacity: 0; } 20% { opacity: 0.18; } 46% { transform: translateX(1320px) skewX(-18deg); opacity: 0; } 100% { transform: translateX(1320px) skewX(-18deg); opacity: 0; } }
    .meteor { opacity: 0; }
    .m1 { animation: mt 7.5s ease-in infinite 1.2s; }
    .m2 { animation: mt 9.2s ease-in infinite 4.4s; }
    @keyframes mt { 0% { opacity: 0; transform: translate(-120px,-35px); } 6% { opacity: 0.95; } 18% { opacity: 0; transform: translate(180px,54px); } 100% { opacity: 0; transform: translate(180px,54px); } }
    .mist-drift { animation: md 16s ease-in-out infinite; }
    @keyframes md { 0%,100% { transform: translateX(-18px); } 50% { transform: translateX(18px); } }
  `
    : '';

  const skyTop = mode === 'dark' ? '#070b12' : '#efe7d4';
  const skyMid = mode === 'dark' ? '#0d1320' : '#f7f1e3';
  const skyBot = mode === 'dark' ? '#161f33' : '#e5d4ae';
  const mtnFar = mode === 'dark' ? '#0f172a' : '#d9c59d';
  const mtnMid = mode === 'dark' ? '#0b101b' : '#c7ae7e';
  const mtnNear = mode === 'dark' ? '#070a11' : '#b39562';
  const castle = mode === 'dark' ? '#0a0f1a' : '#4a3820';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titleText)} — ${esc(subText)}">
  <defs>
    <style>${fonts}${animCss}</style>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${skyTop}"/>
      <stop offset="55%" stop-color="${skyMid}"/>
      <stop offset="100%" stop-color="${skyBot}"/>
    </linearGradient>
    <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f3d58d" stop-opacity="${mode === 'dark' ? '0.32' : '0.45'}"/>
      <stop offset="45%" stop-color="#d4a853" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#d4a853" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="goldTitle" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${mode === 'dark' ? '#fff4cf' : '#7a520e'}"/>
      <stop offset="50%" stop-color="${mode === 'dark' ? '#e5be67' : '#9a6b19'}"/>
      <stop offset="100%" stop-color="${mode === 'dark' ? '#b38632' : '#5e3d06'}"/>
    </linearGradient>
    <linearGradient id="goldRule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#d4a853" stop-opacity="0"/>
      <stop offset="50%" stop-color="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#d4a853" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${mode === 'dark' ? '#1e293b' : '#fff8ea'}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${mode === 'dark' ? '#090d14' : '#e8d7b2'}" stop-opacity="0.9"/>
    </linearGradient>
    <linearGradient id="meteor" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#f3d58d" stop-opacity="0"/>
      <stop offset="100%" stop-color="#fff8de" stop-opacity="0.95"/>
    </linearGradient>
    <filter id="goldShadow" x="-10%" y="-20%" width="120%" height="150%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="${mode === 'dark' ? '#000000' : '#b38632'}" flood-opacity="${mode === 'dark' ? '0.85' : '0.28'}"/>
    </filter>
    <clipPath id="heroClip">
      <rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="14"/>
    </clipPath>
  </defs>

  <g clip-path="url(#heroClip)">
    <!-- Sky -->
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    ${stars}
    ${constellations}
    ${shootingStars}

    <!-- Celestial Astrolabe / Physics Orbital Geometry -->
    <g opacity="${mode === 'dark' ? '0.32' : '0.35'}" stroke="${mode === 'dark' ? '#e5be67' : '#9a6b19'}" fill="none">
      <ellipse cx="600" cy="162" rx="330" ry="108" stroke-width="1" stroke-dasharray="5 8" transform="rotate(-8 600 162)"/>
      <ellipse cx="600" cy="162" rx="250" ry="82" stroke-width="1" transform="rotate(11 600 162)"/>
      <circle cx="600" cy="162" r="140" stroke-width="0.9" stroke-dasharray="2 6"/>
      <g class="${animated ? 'orbit-rev' : ''}">
        ${ticks}
      </g>
      <g class="${animated ? 'orbit' : ''}">
        <circle cx="600" cy="22" r="4" fill="${mode === 'dark' ? '#fff1c2' : '#9a6b19'}"/>
        <circle cx="600" cy="302" r="2.8" fill="${mode === 'dark' ? '#e5be67' : '#b38632'}"/>
        <circle cx="460" cy="162" r="2.4" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      </g>
      <g class="${animated ? 'orbit-rev' : ''}">
        <circle cx="740" cy="162" r="3" fill="${mode === 'dark' ? '#38bdf8' : '#b38632'}" opacity="0.9"/>
        <circle cx="600" cy="54" r="2" fill="${mode === 'dark' ? '#f3d58d' : '#9a6b19'}"/>
      </g>
    </g>

    <!-- Golden halo & crescent moon -->
    <circle cx="600" cy="138" r="185" fill="url(#moonGlow)"/>
    <circle cx="885" cy="76" r="28" fill="#f3d58d" opacity="${mode === 'dark' ? '0.18' : '0.32'}"/>
    <circle cx="885" cy="76" r="18" fill="${mode === 'dark' ? '#fae3a3' : '#d4a853'}" opacity="0.88"/>
    <circle cx="893" cy="71" r="16" fill="${skyTop}"/>

    <!-- Distant mountain range -->
    <path d="M0 235 L95 178 L185 208 L295 152 L405 212 L525 186 L640 218 L765 168 L885 205 L1000 148 L1115 190 L1200 162 L1200 300 L0 300 Z" fill="${mtnFar}"/>
    <path d="M0 250 L120 205 L245 232 L365 196 L510 240 L680 226 L830 194 L955 228 L1090 188 L1200 218 L1200 300 L0 300 Z" fill="${mtnMid}"/>

    <!-- Left Citadel Silhouette -->
    <g fill="${castle}">
      <rect x="128" y="166" width="24" height="100"/>
      <polygon points="124,166 140,122 156,166"/>
      <rect x="150" y="152" width="28" height="114"/>
      <polygon points="146,152 164,104 182,152"/>
      <rect x="176" y="172" width="22" height="94"/>
      <polygon points="173,172 187,138 201,172"/>
      <rect x="198" y="196" width="54" height="70"/>
      <!-- Arched bridge -->
      <path d="M252 216 Q292 204 332 222 L332 252 L316 252 A16 16 0 0 0 284 252 L268 252 L252 252 Z"/>
    </g>

    <!-- Right Citadel / Observatory Silhouette -->
    <g fill="${castle}">
      <rect x="972" y="182" width="26" height="92"/>
      <polygon points="969,182 985,146 1001,182"/>
      <rect x="996" y="156" width="30" height="118"/>
      <polygon points="992,156 1011,110 1030,156"/>
      <rect x="1024" y="144" width="34" height="130"/>
      <!-- Observatory dome -->
      <path d="M1024 144 A17 17 0 0 1 1058 144 Z"/>
      <line x1="1041" y1="127" x2="1041" y2="108" stroke="${castle}" stroke-width="2.5"/>
      <rect x="1058" y="168" width="24" height="106"/>
      <polygon points="1055,168 1070,136 1085,168"/>
      <rect x="1080" y="190" width="34" height="84"/>
    </g>

    <!-- Lantern Windows & Rising Golden Embers -->
    ${windows}
    ${embers}

    <!-- Foreground hill & drifting atmospheric mist -->
    <path d="M0 288 Q180 250 390 278 Q610 304 820 272 Q1020 248 1200 278 L1200 330 L0 330 Z" fill="${mtnNear}"/>
    <g class="${animated ? 'mist-drift' : ''}">
      <ellipse cx="260" cy="296" rx="340" ry="38" fill="${mode === 'dark' ? '#1b263b' : '#fff8ea'}" opacity="0.32"/>
      <ellipse cx="920" cy="292" rx="360" ry="42" fill="${mode === 'dark' ? '#1b263b' : '#fff8ea'}" opacity="0.28"/>
    </g>
    <rect x="0" y="198" width="${W}" height="132" fill="url(#mist)"/>

    <!-- Specular top gold rim -->
    <rect x="140" y="2" width="920" height="1.5" fill="url(#goldRule)" opacity="0.85"/>

    <!-- Diagonal gold sheen sweep -->
    ${animated ? `<rect x="0" y="0" width="110" height="${H}" fill="${mode === 'dark' ? '#f3d58d' : '#ffffff'}" class="sweep" pointer-events="none"/>` : ''}

    <!-- Corner ornamental gold brackets -->
    <g stroke="${t.border}" stroke-width="1.6" fill="none" opacity="0.78">
      <path d="M18 42 L18 18 L42 18"/>
      <path d="M${W - 42} 18 L${W - 18} 18 L${W - 18} 42"/>
      <path d="M18 ${H - 42} L18 ${H - 18} L42 ${H - 18}"/>
      <path d="M${W - 42} ${H - 18} L${W - 18} ${H - 18} L${W - 18} ${H - 42}"/>
    </g>

    <!-- Center Typography -->
    <g class="${animated ? 'rv' : ''}" text-anchor="middle">
      <text x="600" y="92" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="600" letter-spacing="3.2" fill="${mode === 'dark' ? '#e5be67' : '#8a5d12'}" opacity="0.94">${esc(badgeText)}</text>
      <text x="600" y="174" font-family="Cinzel, Georgia, serif" font-size="84" font-weight="900" letter-spacing="12" fill="url(#goldTitle)" filter="url(#goldShadow)">${esc(titleText)}</text>
      <rect x="370" y="194" width="460" height="1.5" fill="url(#goldRule)"/>
      <text x="600" y="224" font-family="JetBrains Mono, monospace" font-size="14" font-weight="600" letter-spacing="1.4" fill="${mode === 'dark' ? '#e2e8f0' : '#3a2b18'}" opacity="0.96">${esc(subText)}</text>
    </g>
  </g>

  <!-- Outer Gold Frame -->
  <rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="14" fill="none" stroke="${t.border}" stroke-width="2.2" opacity="0.88"/>
</svg>`;
}

// ---------------------------------------------------------------------------
// 2. TOP ROW BENTO: about_me.exe | estate.log --current_mission | stats.sh
// ---------------------------------------------------------------------------
async function renderTopRow(config, gh, t, mode, animated = true) {
  const W = 1200;
  const H = 316;
  const gap = 18;
  const w1 = 318; // about_me.exe
  const w2 = 528; // current quests parchment scroll
  const w3 = W - w1 - w2 - gap * 2; // 318 stats.sh
  const x1 = 0;
  const x2 = x1 + w1 + gap;
  const x3 = x2 + w2 + gap;

  const questTitles = config.quests.map((q) => q.title + ' ' + q.desc).join(' ');
  const aboutText = config.about.map((a) => a.text).join(' ');
  const statsLabels = `Total Repos Contributions Streak Stars Followers ${gh.publicRepos} ${gh.totalContributions} ${gh.currentStreak} days ${gh.totalStars} ${gh.followers}`;

  const fonts = [
    await fontFaceCss('Cinzel', 900, 'cinzel900', 'CURRENT QUESTS'),
    await fontFaceCss('JetBrains Mono', 600, 'mono600', '> about_me.exe > estate.log --current_mission > stats.sh' + statsLabels),
    await fontFaceCss('JetBrains Mono', 400, 'mono400', aboutText + statsLabels),
    await fontFaceCss('Inter', 400, 'inter400', questTitles),
    await fontFaceCss('Inter', 700, 'inter700', questTitles)
  ].join('\n');

  // About lines with gold highlighted keywords
  let aboutY = 74;
  const aboutSvg = config.about
    .map((item) => {
      const lines = wrapLines(item.text, 31, 3);
      const renderedLines = lines
        .map((line, li) => {
          const ly = aboutY + li * 19;
          let content = esc(line);
          for (const hl of item.highlights || []) {
            const escapedHl = esc(hl);
            content = content.replace(
              escapedHl,
              `<tspan fill="${t.goldLight}" font-weight="600">${escapedHl}</tspan>`
            );
          }
          return `<text x="${x1 + 34}" y="${ly}" font-family="JetBrains Mono, monospace" font-size="12" fill="${mode === 'dark' ? '#cbd5e1' : '#3a2d1c'}">${content}</text>`;
        })
        .join('');
      const prefix = `<text x="${x1 + 18}" y="${aboutY}" font-family="JetBrains Mono, monospace" font-size="12.5" font-weight="600" fill="${t.gold}">&gt;</text>`;
      aboutY += lines.length * 19 + 14;
      return prefix + renderedLines;
    })
    .join('\n');

  // Quest checklist inside Parchment Scroll
  const scrollX = x2 + 18;
  const scrollY = 58;
  const scrollW = w2 - 36;
  const scrollH = H - 76;

  let qy = scrollY + 86;
  const questsSvg = config.quests
    .map((q) => {
      const box = q.done
        ? `<rect x="${scrollX + 20}" y="${qy - 12}" width="16" height="16" rx="4" fill="${t.checkDone}"/>
           <path d="M${scrollX + 23.8} ${qy - 4} L${scrollX + 26.8} ${qy - 1} L${scrollX + 32.2} ${qy - 7.5}" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<rect x="${scrollX + 20}" y="${qy - 12}" width="16" height="16" rx="4" fill="${t.checkOpenBg}" stroke="${t.parchmentBorder}" stroke-width="1.8"/>`;

      const row = `${box}
        <text x="${scrollX + 46}" y="${qy}" font-family="Inter, sans-serif" font-size="12.5" fill="${t.parchmentInk}">
          <tspan font-weight="700">${esc(q.title)}</tspan>
          <tspan fill="${t.parchmentMuted}"> — ${esc(q.desc)}</tspan>
        </text>`;
      qy += 31;
      return row;
    })
    .join('\n');

  // Stats rows (using REAL fetched GitHub data!)
  const statRows = [
    { label: 'Public Repos', value: String(gh.publicRepos), dot: '#38bdf8' },
    { label: 'Contributions', value: gh.totalContributions.toLocaleString('en-US'), dot: '#39d353' },
    { label: 'Activity', value: 'HEATMAP', dot: null },
    { label: 'Current Streak', value: `${gh.currentStreak} days`, dot: '#f97316' },
    { label: 'Total Stars', value: String(gh.totalStars), dot: '#f3d58d' }
  ];

  const statsSvg = statRows
    .map((s, i) => {
      const ry = 78 + i * 47;
      const divider =
        i < statRows.length - 1
          ? `<line x1="${x3 + 18}" y1="${ry + 18}" x2="${x3 + w3 - 18}" y2="${ry + 18}" stroke="${t.divider}" stroke-width="1"/>`
          : '';
      const icon = s.dot
        ? `<circle cx="${x3 + 24}" cy="${ry - 4}" r="4.5" fill="${s.dot}"/>`
        : `<rect x="${x3 + 19.5}" y="${ry - 8.5}" width="9" height="9" rx="2" fill="${t.squares[3]}"/>`;
      const right =
        s.value === 'HEATMAP'
          ? t.squares
              .map(
                (col, ci) =>
                  `<rect x="${x3 + w3 - 18 - (5 - ci) * 14 + 3}" y="${ry - 9}" width="10.5" height="10.5" rx="2.2" fill="${col}"/>`
              )
              .join('')
          : `<text x="${x3 + w3 - 18}" y="${ry}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="13.5" font-weight="600" fill="${t.goldLight}">${esc(s.value)}</text>`;
      return `${icon}
        <text x="${x3 + 38}" y="${ry}" font-family="JetBrains Mono, monospace" font-size="12.5" fill="${mode === 'dark' ? '#cbd5e1' : '#3a2d1c'}">${esc(s.label)}</text>
        ${right}
        ${divider}`;
    })
    .join('\n');

  const cardShell = (x, w, title, cursor = false) => `
    <g>
      <rect x="${x + 1}" y="1" width="${w - 2}" height="${H - 2}" rx="10" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
      <path d="M${x + 1} 11 A10 10 0 0 1 ${x + 11} 1 L${x + w - 11} 1 A10 10 0 0 1 ${x + w - 1} 11 L${x + w - 1} 42 L${x + 1} 42 Z" fill="${t.headerBg}"/>
      <line x1="${x + 1}" y1="42" x2="${x + w - 1}" y2="42" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
      <text x="${x + 18}" y="27" font-family="JetBrains Mono, monospace" font-size="13" font-weight="600" fill="${t.gold}">${esc(title)}${cursor && animated ? '<tspan class="blink" fill="#f3d58d"> _</tspan>' : ''}</text>
    </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Profile overview, current quests, and GitHub stats">
  <defs>
    <style>${fonts}${baseRevealCss(animated)}</style>
    <linearGradient id="parchment" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.parchmentTop}"/>
      <stop offset="52%" stop-color="${t.parchmentMid}"/>
      <stop offset="100%" stop-color="${t.parchmentBot}"/>
    </linearGradient>
    <filter id="scrollShadow" x="-4%" y="-6%" width="108%" height="118%">
      <feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000000" flood-opacity="${mode === 'dark' ? '0.55' : '0.18'}"/>
    </filter>
  </defs>

  <g class="${animated ? 'rv' : ''}" style="--d:.05s">
    ${cardShell(x1, w1, '> about_me.exe', true)}
    ${aboutSvg}
  </g>

  <g class="${animated ? 'rv' : ''}" style="--d:.15s">
    ${cardShell(x2, w2, '> estate.log --current_mission')}
    <g filter="url(#scrollShadow)">
      <rect x="${scrollX}" y="${scrollY}" width="${scrollW}" height="${scrollH}" rx="8" fill="url(#parchment)" stroke="${t.parchmentBorder}" stroke-width="2"/>
      <rect x="${scrollX + 6}" y="${scrollY + 6}" width="${scrollW - 12}" height="${scrollH - 12}" rx="5" fill="none" stroke="${t.parchmentBorder}" stroke-width="0.7" opacity="0.4"/>
      <!-- Wax Seal -->
      <circle cx="${scrollX + 38}" cy="${scrollY + 34}" r="18" fill="${t.wax}" stroke="${t.waxBorder}" stroke-width="2"/>
      <circle cx="${scrollX + 38}" cy="${scrollY + 34}" r="14" fill="none" stroke="#f3d58d" stroke-width="0.8" opacity="0.65" class="${animated ? 'pulse' : ''}"/>
      <g transform="translate(${scrollX + 27}, ${scrollY + 23}) scale(0.92)">
        <path d="${CUSTOM_ICONS.swords}" fill="#f5e6c0"/>
      </g>
      <text x="${scrollX + 68}" y="${scrollY + 42}" font-family="Cinzel, Georgia, serif" font-size="22" font-weight="900" letter-spacing="1.6" fill="${t.parchmentInk}">CURRENT QUESTS</text>
      <line x1="${scrollX + 20}" y1="${scrollY + 60}" x2="${scrollX + scrollW - 20}" y2="${scrollY + 60}" stroke="${t.parchmentBorder}" stroke-width="1" opacity="0.35"/>
      ${questsSvg}
    </g>
  </g>

  <g class="${animated ? 'rv' : ''}" style="--d:.25s">
    ${cardShell(x3, w3, '> stats.sh')}
    ${statsSvg}
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 3. TECH STACK CARD (9 x 2 crisp icon tiles with subtle staggered glow)
// ---------------------------------------------------------------------------
async function renderTechStack(config, t, mode, animated = true) {
  const W = 1200;
  const cols = 9;
  const rows = Math.ceil(config.techStack.length / cols);
  const padX = 20;
  const padTop = 60;
  const gap = 12;
  const tileW = (W - padX * 2 - gap * (cols - 1)) / cols;
  const tileH = 76;
  const H = padTop + rows * tileH + (rows - 1) * gap + 22;

  const allText = '> tech_stack ' + config.techStack.map((i) => i.name).join(' ');
  const fonts = [
    await fontFaceCss('JetBrains Mono', 600, 'mono600', '> tech_stack tools'),
    await fontFaceCss('Inter', 600, 'inter600', allText)
  ].join('\n');

  const tiles = config.techStack
    .map((item, idx) => {
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      const tx = padX + c * (tileW + gap);
      const ty = padTop + r * (tileH + gap);
      const icon = getIcon(item.slug);
      const fill = readableIconColor(icon.hex, mode, t.gold);
      const delay = ((idx * 0.22) % 3.6).toFixed(2);

      return `<g>
        <rect x="${tx}" y="${ty}" width="${tileW}" height="${tileH}" rx="9" fill="${t.tileBg}" stroke="${t.borderSoft}" stroke-width="1.2"/>
        <line x1="${tx + 12}" y1="${ty + 0.8}" x2="${tx + tileW - 12}" y2="${ty + 0.8}" stroke="${fill}" stroke-width="1.2" opacity="${animated ? '0.6' : '0.35'}"${animated ? ` class="tileGlow" style="--d:${delay}s"` : ''}/>
        <g transform="translate(${tx + tileW / 2 - 13}, ${ty + 14}) scale(${26 / 24})"${animated ? ` class="tileBob" style="--d:${delay}s"` : ''}>
          <path d="${icon.path}" fill="${fill}"/>
        </g>
        <text x="${tx + tileW / 2}" y="${ty + 60}" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" fill="${mode === 'dark' ? '#cbd5e1' : '#3a2d1c'}">${esc(item.name)}</text>
      </g>`;
    })
    .join('\n');

  const anim = animated
    ? `.tileGlow { animation: tg 3.6s ease-in-out infinite; animation-delay: var(--d, 0s); } @keyframes tg { 0%,100% { opacity: 0.2; } 50% { opacity: 0.95; } }
       .tileBob { animation: tb 4.2s ease-in-out infinite; animation-delay: var(--d, 0s); } @keyframes tb { 0%,100% { opacity: 0.86; } 50% { opacity: 1; } }`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tech stack">
  <defs><style>${fonts}${anim}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <path d="M1 11 A10 10 0 0 1 11 1 L${W - 11} 1 A10 10 0 0 1 ${W - 1} 11 L${W - 1} 42 L1 42 Z" fill="${t.headerBg}"/>
  <line x1="1" y1="42" x2="${W - 1}" y2="42" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
  <text x="20" y="27" font-family="JetBrains Mono, monospace" font-size="13" font-weight="600" fill="${t.gold}">&gt; tech_stack</text>
  <text x="${W - 20}" y="27" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="${t.faint}">${config.techStack.length} tools</text>
  ${tiles}
</svg>`;
}

// ---------------------------------------------------------------------------
// 4. FEATURED PROJECTS HEADING + CLICKABLE CARDS
// ---------------------------------------------------------------------------
async function renderProjectsHeading(t) {
  const W = 1200;
  const H = 48;
  const fonts = await fontFaceCss('JetBrains Mono', 600, 'mono600', '> featured_projects --portfolio CLICK TO OPEN');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Featured projects">
  <defs><style>${fonts}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="${t.headerBg}" stroke="${t.border}" stroke-width="1.6"/>
  <text x="20" y="29" font-family="JetBrains Mono, monospace" font-size="13.5" font-weight="600" fill="${t.gold}">&gt; featured_projects --portfolio</text>
  <text x="${W - 20}" y="29" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="${t.faint}">CLICK ANY CARD TO OPEN ↗</text>
</svg>`;
}

async function renderProjectCard(project, t, mode, animated = true) {
  const W = 590;
  const H = 178;
  const descLines = wrapLines(project.description, 62, 2);
  const allText = `${project.name} ${project.statusLabel} ${project.description} ${project.tags.join(' ')}`;

  const fonts = [
    await fontFaceCss('Inter', 700, 'inter700', project.name),
    await fontFaceCss('Inter', 400, 'inter400', project.description),
    await fontFaceCss('JetBrains Mono', 600, 'mono600', project.statusLabel + ' ' + project.tags.join(' ') + ' ↗')
  ].join('\n');

  const icon = getIcon(project.icon);
  const descSvg = descLines
    .map(
      (line, i) =>
        `<text x="24" y="${84 + i * 21}" font-family="Inter, sans-serif" font-size="13.2" fill="${t.muted}">${esc(line)}</text>`
    )
    .join('\n');

  let tx = 24;
  const tagsSvg = project.tags
    .map((tag) => {
      const tw = Math.max(48, tag.length * 7.8 + 20);
      const pill = `<g>
        <rect x="${tx}" y="132" width="${tw}" height="24" rx="5" fill="${t.tagBg}" stroke="${t.tagBorder}" stroke-width="1"/>
        <text x="${tx + tw / 2}" y="148" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="${t.tagText}">${esc(tag)}</text>
      </g>`;
      tx += tw + 8;
      return pill;
    })
    .join('\n');

  const statusW = Math.max(82, project.statusLabel.length * 6.8 + 28);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(project.name)} — ${esc(project.description)}">
  <defs>
    <style>${fonts}${baseRevealCss(animated)}</style>
    <radialGradient id="projGlow" cx="92%" cy="15%" r="65%">
      <stop offset="0%" stop-color="${project.accent}" stop-opacity="${mode === 'dark' ? '0.18' : '0.14'}"/>
      <stop offset="55%" stop-color="${t.gold}" stop-opacity="${mode === 'dark' ? '0.06' : '0.05'}"/>
      <stop offset="100%" stop-color="${t.cardBg}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="projSheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.cardBg}"/>
      <stop offset="100%" stop-color="${mode === 'dark' ? '#131b29' : '#f7efe0'}"/>
    </linearGradient>
    <clipPath id="pClip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10"/></clipPath>
  </defs>
  <g clip-path="url(#pClip)">
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="url(#projSheen)"/>
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="url(#projGlow)"/>
    ${animated ? `<rect x="-120" y="0" width="90" height="${H}" fill="${project.accent}" opacity="0.12" class="sheen" style="--d:${(Math.random() * 2).toFixed(1)}s"/>` : ''}
    <!-- Left accent bar -->
    <rect x="1" y="20" width="4" height="${H - 40}" rx="2" fill="${project.accent}" opacity="0.92"/>
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="none" stroke="${t.border}" stroke-width="1.5"/>

  <!-- Icon badge -->
  <rect x="24" y="20" width="32" height="32" rx="7" fill="${t.headerBg}" stroke="${t.borderSoft}" stroke-width="1"/>
  <g transform="translate(30, 26) scale(${20 / 24})">
    <path d="${icon.path}" fill="${project.accent}"/>
  </g>

  <!-- Title -->
  <text x="66" y="42" font-family="Inter, sans-serif" font-size="17" font-weight="700" fill="${t.text}">${esc(project.name)}</text>

  <!-- Status pill with live pulsing dot & arrow -->
  <rect x="${W - 44 - statusW}" y="24" width="${statusW}" height="22" rx="11" fill="${t.headerBg}" stroke="${t.borderSoft}" stroke-width="1"/>
  <circle cx="${W - 44 - statusW + 11}" cy="35" r="3" fill="${project.accent}" class="${animated ? 'pulse' : ''}"/>
  <text x="${W - 44 - statusW / 2 + 5}" y="39" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.2" font-weight="600" fill="${t.gold}">${esc(project.statusLabel)}</text>
  <text x="${W - 22}" y="42" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="16" font-weight="600" fill="${t.gold}">↗</text>

  ${descSvg}
  ${tagsSvg}
</svg>`;
}

// ---------------------------------------------------------------------------
// 5. GITHUB ACTIVITY HEATMAP (Real fetched 52-week contribution calendar)
// ---------------------------------------------------------------------------
async function renderActivity(gh, t, mode, animated = true) {
  const W = 1200;
  const H = 262;
  const summary = `${gh.totalContributions.toLocaleString('en-US')} contributions in the last year  ·  Streak: ${gh.currentStreak}d`;
  const fonts = [
    await fontFaceCss('JetBrains Mono', 600, 'mono600', '> github_activity' + summary),
    await fontFaceCss('JetBrains Mono', 400, 'mono400', 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec Mon Wed Fri Less More')
  ].join('\n');

  const days = gh.days || [];
  // Align start to Sunday so rows map cleanly Sun..Sat
  const firstDate = days[0]?.date ? new Date(days[0].date + 'T00:00:00Z') : new Date();
  const padStart = firstDate.getUTCDay();
  const grid = Array(padStart).fill(null).concat(days);
  const cols = Math.ceil(grid.length / 7);

  const cellSize = 15.2;
  const cellGap = 4.6;
  const step = cellSize + cellGap;
  const gridWidth = cols * step - cellGap;
  const startX = Math.max(58, (W - gridWidth) / 2 + 14);
  const startY = 80;

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let lastMonth = -1;
  let lastMonthX = -999;
  let monthLabels = '';
  let cells = '';

  for (let c = 0; c < cols; c++) {
    const firstInCol = grid.slice(c * 7, c * 7 + 7).find(Boolean);
    if (firstInCol) {
      const m = new Date(firstInCol.date + 'T00:00:00Z').getUTCMonth();
      if (m !== lastMonth) {
        lastMonth = m;
        const mx = startX + c * step;
        // Prevent crowded month labels at the far left edge (e.g. "Dec Jan")
        if (mx - lastMonthX >= 42 && c < cols - 1) {
          monthLabels += `<text x="${mx}" y="${startY - 12}" font-family="JetBrains Mono, monospace" font-size="10.5" fill="${t.faint}">${MONTHS[m]}</text>`;
          lastMonthX = mx;
        }
      }
    }
    for (let r = 0; r < 7; r++) {
      const d = grid[c * 7 + r];
      if (!d) continue;
      const fill = t.squares[d.level] || t.squares[0];
      const cx = startX + c * step;
      const cy = startY + r * step;
      const tip = `${d.count} contribution${d.count === 1 ? '' : 's'} on ${d.date}`;
      const cls = animated && d.level > 0 ? ` class="lit" style="--d:${((c * 0.045) % 2.4).toFixed(2)}s"` : '';
      cells += `<rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="${cellSize}" height="${cellSize}" rx="3.2" fill="${fill}"${cls}><title>${esc(tip)}</title></rect>`;
    }
  }

  const dayLabels = [
    { row: 1, label: 'Mon' },
    { row: 3, label: 'Wed' },
    { row: 5, label: 'Fri' }
  ]
    .map(
      (dl) =>
        `<text x="${startX - 12}" y="${startY + dl.row * step + 11.5}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10.5" fill="${t.faint}">${dl.label}</text>`
    )
    .join('');

  // Legend bottom-right with generous breathing room below row 7 (startY + 7*step ≈ 218)
  const legendX = W - 165;
  const legendY = H - 26;
  const legend = `<text x="${legendX - 8}" y="${legendY + 10}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10.5" fill="${t.faint}">Less</text>
    ${t.squares.map((col, i) => `<rect x="${legendX + i * 16}" y="${legendY}" width="12" height="12" rx="2.5" fill="${col}"/>`).join('')}
    <text x="${legendX + 5 * 16 + 6}" y="${legendY + 10}" font-family="JetBrains Mono, monospace" font-size="10.5" fill="${t.faint}">More</text>`;

  const litCss = animated
    ? `.lit { animation: lit 3.6s ease-in-out infinite; animation-delay: var(--d, 0s); } @keyframes lit { 0%,100% { opacity: 0.72; } 50% { opacity: 1; } }
       .scan { animation: sc 6.4s linear infinite; } @keyframes sc { 0% { transform: translateX(-80px); opacity: 0; } 12% { opacity: 0.22; } 85% { opacity: 0.22; } 100% { transform: translateX(1180px); opacity: 0; } }`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub contribution heatmap — ${esc(summary)}">
  <defs>
    <style>${fonts}${litCss}</style>
    <linearGradient id="scanBeam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.gold}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.goldLight}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${t.gold}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="heatClip"><rect x="44" y="64" width="${W - 64}" height="156"/></clipPath>
  </defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <path d="M1 11 A10 10 0 0 1 11 1 L${W - 11} 1 A10 10 0 0 1 ${W - 1} 11 L${W - 1} 42 L1 42 Z" fill="${t.headerBg}"/>
  <line x1="1" y1="42" x2="${W - 1}" y2="42" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
  <text x="20" y="27" font-family="JetBrains Mono, monospace" font-size="13" font-weight="600" fill="${t.gold}">&gt; github_activity</text>
  <text x="${W - 20}" y="27" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="600" fill="${t.muted}">${esc(summary)}</text>
  ${monthLabels}
  ${dayLabels}
  <g clip-path="url(#heatClip)">
    ${cells}
    ${animated ? `<rect x="0" y="64" width="68" height="156" fill="url(#scanBeam)" class="scan" pointer-events="none"/>` : ''}
  </g>
  <line x1="20" y1="${H - 40}" x2="${W - 20}" y2="${H - 40}" stroke="${t.divider}" stroke-width="1" opacity="0.65"/>
  <text x="22" y="${H - 16}" font-family="JetBrains Mono, monospace" font-size="10.5" fill="${t.faint}">Live from github.com/users/${esc(gh.username)}/contributions</text>
  ${legend}
</svg>`;
}

// ---------------------------------------------------------------------------
// 6. CONTACT LINK CARDS (4 clickable pills)
// ---------------------------------------------------------------------------
async function renderLinkCard(link, t, mode) {
  const W = 288;
  const H = 68;
  const fonts = [
    await fontFaceCss('JetBrains Mono', 600, 'mono600', link.label + ' ' + link.value + ' ↗')
  ].join('\n');
  const icon = getIcon(link.icon);
  const iconColor = readableIconColor(link.accent || icon.hex, mode, t.gold);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(link.label)}: ${esc(link.value)}">
  <defs><style>${fonts}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="14" y="14" width="40" height="40" rx="8" fill="${t.headerBg}" stroke="${t.borderSoft}" stroke-width="1"/>
  <g transform="translate(23, 23) scale(${22 / 24})">
    <path d="${icon.path}" fill="${iconColor}"/>
  </g>
  <text x="66" y="30" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="${t.gold}">${esc(link.label.toUpperCase())}</text>
  <text x="66" y="49" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600" fill="${t.text}">${esc(link.value)}</text>
  <text x="${W - 14}" y="26" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600" fill="${t.faint}">↗</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 7. FOOTER (Mini Fantasy Skyline Silhouette + Pulsing Beacon)
// ---------------------------------------------------------------------------
async function renderFooter(config, gh, t, mode, animated = true) {
  const W = 1200;
  const H = 104;
  const left = `> estate.status --all_systems_nominal`;
  const right = `AUTO-UPDATED VIA GITHUB ACTIONS  ·  @${config.username.toUpperCase()}`;
  const fonts = await fontFaceCss('JetBrains Mono', 600, 'mono600', left + right);
  const pulse = animated
    ? `.pulse { animation: pl 2.1s ease-in-out infinite; } @keyframes pl { 0%,100%{opacity:.4} 50%{opacity:1} }
       .win { animation: wn 3.8s ease-in-out infinite; animation-delay: var(--d, 0s); } @keyframes wn { 0%,100%{opacity:.25} 50%{opacity:.95} }
       .horz { animation: hz 7s ease-in-out infinite; } @keyframes hz { 0% { transform: translateX(-220px); opacity:0; } 35% { opacity:0.85; } 70% { transform: translateX(1200px); opacity:0; } 100% { transform: translateX(1200px); opacity:0; } }`
    : '';

  // Mini skyline towers across the bottom
  const heights = [24, 38, 28, 48, 34, 54, 40, 26, 44, 62, 36, 30, 50, 42, 28, 56, 34, 46, 26, 40, 32, 52, 36, 24];
  let skyline = '';
  let wins = '';
  heights.forEach((h, i) => {
    const bx = i * 50;
    const bw = 46;
    const by = H - h;
    skyline += `<rect x="${bx}" y="${by}" width="${bw}" height="${h}" fill="${mode === 'dark' ? '#080c13' : '#d6c192'}" opacity="${mode === 'dark' ? '0.92' : '0.45'}"/>`;
    if (h >= 34) {
      wins += `<rect x="${bx + 12}" y="${by + 10}" width="4" height="5" rx="0.8" fill="#f3d58d" class="${animated ? 'win' : ''}" style="--d:${((i * 0.37) % 4).toFixed(2)}s"/>`;
      wins += `<rect x="${bx + 28}" y="${by + 18}" width="4" height="5" rx="0.8" fill="#f3d58d" class="${animated ? 'win' : ''}" style="--d:${((i * 0.61) % 4).toFixed(2)}s"/>`;
    }
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Footer — all systems nominal">
  <defs>
    <style>${fonts}${pulse}</style>
    <linearGradient id="fBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.headerBg}"/>
      <stop offset="100%" stop-color="${mode === 'dark' ? '#0d1320' : '#eadbc0'}"/>
    </linearGradient>
    <clipPath id="fClip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10"/></clipPath>
  </defs>
  <g clip-path="url(#fClip)">
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="url(#fBg)"/>
    ${skyline}
    ${wins}
    ${animated ? `<rect x="0" y="1" width="180" height="2" fill="${t.goldLight}" class="horz"/>` : ''}
    <circle cx="28" cy="30" r="4.5" fill="#22c55e" class="${animated ? 'pulse' : ''}"/>
    <text x="44" y="35" font-family="JetBrains Mono, monospace" font-size="12.5" font-weight="600" fill="${t.gold}">${esc(left)}</text>
    <text x="${W - 22}" y="35" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="${t.faint}" letter-spacing="0.8">${esc(right)}</text>
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="none" stroke="${t.border}" stroke-width="1.4"/>
</svg>`;
}

function pic(name, alt, width, hasStill = false) {
  const v = '?v=3';
  const stillSources = hasStill
    ? `  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="cards/${name}-dark-still.svg${v}" />\n` +
      `  <source media="(prefers-reduced-motion: reduce)" srcset="cards/${name}-light-still.svg${v}" />\n`
    : '';
  return `<picture>\n${stillSources}  <source media="(prefers-color-scheme: dark)" srcset="cards/${name}-dark.svg${v}" />\n  <source media="(prefers-color-scheme: light)" srcset="cards/${name}-light.svg${v}" />\n  <img src="cards/${name}-dark.svg${v}" alt="${esc(alt)}" width="${width}" />\n</picture>`;
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const gh = JSON.parse(await fs.readFile(GITHUB_DATA_PATH, 'utf8'));
  await loadFonts();
  await fs.mkdir(CARDS_DIR, { recursive: true });

  const writes = [];
  for (const mode of ['dark', 'light']) {
    const t = config.themes[mode];
    writes.push(fs.writeFile(path.join(CARDS_DIR, `hero-${mode}.svg`), await renderHero(config, t, mode, true)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `hero-${mode}-still.svg`), await renderHero(config, t, mode, false)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `top-row-${mode}.svg`), await renderTopRow(config, gh, t, mode)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `tech-stack-${mode}.svg`), await renderTechStack(config, t, mode)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `projects-heading-${mode}.svg`), await renderProjectsHeading(t)));
    for (const p of config.projects) {
      writes.push(fs.writeFile(path.join(CARDS_DIR, `${p.id}-${mode}.svg`), await renderProjectCard(p, t, mode)));
    }
    writes.push(fs.writeFile(path.join(CARDS_DIR, `activity-${mode}.svg`), await renderActivity(gh, t, mode)));
    for (const l of config.links) {
      writes.push(fs.writeFile(path.join(CARDS_DIR, `link-${l.id}-${mode}.svg`), await renderLinkCard(l, t, mode)));
    }
    writes.push(fs.writeFile(path.join(CARDS_DIR, `footer-${mode}.svg`), await renderFooter(config, gh, t, mode, true)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `footer-${mode}-still.svg`), await renderFooter(config, gh, t, mode, false)));
  }

  await Promise.all(writes);

  const readme = `<div align="center">

${pic('hero', `${config.name} — ${config.tagline}`, '100%', true)}

<br/>

${pic('top-row', 'About Me, Current Quests, and GitHub Stats', '100%')}

<br/>

${pic('tech-stack', 'Technology Stack', '100%')}

<br/>

${pic('projects-heading', 'Featured Projects', '100%')}

<p align="center">
  <a href="${config.projects[0].url}">${pic('project-1', config.projects[0].name, '49%')}</a>
  <a href="${config.projects[1].url}">${pic('project-2', config.projects[1].name, '49%')}</a>
</p>
<p align="center">
  <a href="${config.projects[2].url}">${pic('project-3', config.projects[2].name, '49%')}</a>
  <a href="${config.projects[3].url}">${pic('project-4', config.projects[3].name, '49%')}</a>
</p>

${pic('activity', `GitHub Contribution Activity — ${gh.totalContributions} contributions`, '100%')}

<p align="center">
  <a href="${config.links[0].url}">${pic('link-linkedin', 'LinkedIn', '24%')}</a>
  <a href="${config.links[1].url}">${pic('link-github', 'GitHub', '24%')}</a>
  <a href="${config.links[2].url}">${pic('link-email', 'Email', '24%')}</a>
  <a href="${config.links[3].url}">${pic('link-x', 'X / Twitter', '24%')}</a>
</p>

${pic('footer', 'Estate Status — All systems nominal', '100%', true)}

</div>
`;

  await fs.writeFile(README_PATH, readme);
  console.log(`Generated ${writes.length} SVG cards in cards/ and updated README.md`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
