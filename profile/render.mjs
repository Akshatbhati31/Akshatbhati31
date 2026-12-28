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

function baseMotionCss(animated) {
  if (!animated) return '';
  return `
    .rv { animation: rv .85s cubic-bezier(.2,.7,.2,1) both; animation-delay: var(--d, 0s); }
    @keyframes rv { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .blink { animation: bl 1.1s steps(2, start) infinite; }
    @keyframes bl { 0%,49% { opacity: 1; } 50%,100% { opacity: 0; } }
    .pulse { animation: pl 2.3s ease-in-out infinite; animation-delay: var(--d, 0s); }
    @keyframes pl { 0%,100% { opacity: .45; } 50% { opacity: 1; } }
    .sheen { animation: sh 6.2s ease-in-out infinite; animation-delay: var(--d, 0s); }
    @keyframes sh { 0% { opacity: 0; transform: translateX(-180px) skewX(-16deg); } 22% { opacity: 0.24; } 55% { opacity: 0; transform: translateX(760px) skewX(-16deg); } 100% { opacity: 0; transform: translateX(760px) skewX(-16deg); } }
  `;
}

// ---------------------------------------------------------------------------
// 1. HERO BANNER — Asymmetric Editorial Observatory Plate (no AI tells)
// ---------------------------------------------------------------------------
async function renderHero(config, t, mode, animated = true) {
  const W = 1200;
  const H = 360;
  const titleText = config.name;
  const handle = `@${config.username}`;
  const summary = 'Engineering Physics at DTU.';
  const summary2 = 'Building AI systems that ship.';
  const coords = '28.75° N, 77.12° E  ·  New Delhi';

  const fonts = [
    await fontFaceCss('Cinzel', 700, 'cinzel700', titleText),
    await fontFaceCss('Inter', 400, 'inter400', summary + ' ' + summary2),
    await fontFaceCss('JetBrains Mono', 400, 'mono400', handle + ' ' + coords),
    await fontFaceCss('JetBrains Mono', 600, 'mono600', handle)
  ].join('\n');

  const isDark = mode === 'dark';
  const bgA = isDark ? '#0c1018' : '#f7f2e7';
  const bgB = isDark ? '#111723' : '#ede4d1';
  const plateBg = isDark ? '#090d14' : '#e6dac1';
  const ink = isDark ? '#f3efe6' : '#1d1812';
  const muted = isDark ? '#9ea8b8' : '#574a38';
  const accent = isDark ? '#d9b15f' : '#8d6218';
  const rule = isDark ? 'rgba(217,177,95,0.22)' : 'rgba(141,98,24,0.25)';

  // Quiet starfield strictly inside the right observatory window (x: 700..1180)
  let stars = '';
  for (let i = 0; i < 42; i++) {
    const sx = 720 + ((i * 113 + 29) % 452);
    const sy = 22 + ((i * 71 + 13) % 210);
    const sr = i % 9 === 0 ? 1.8 : i % 3 === 0 ? 1.2 : 0.75;
    const op = (0.28 + ((i * 17) % 58) / 100).toFixed(2);
    const delay = ((i * 0.43) % 4.5).toFixed(2);
    const cls = animated && i % 4 === 0 ? ` class="tw" style="--d:${delay}s"` : '';
    stars += `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${isDark ? '#f4e6c0' : '#8d6218'}" opacity="${op}"${cls}/>`;
  }

  // Brass astrolabe tick marks around observatory reticle (cx=965, cy=148)
  let ticks = '';
  for (let a = 0; a < 360; a += 10) {
    const rad = (a * Math.PI) / 180;
    const r1 = a % 30 === 0 ? 94 : 100;
    const r2 = 105;
    const x1 = (965 + r1 * Math.cos(rad)).toFixed(1);
    const y1 = (148 + r1 * Math.sin(rad)).toFixed(1);
    const x2 = (965 + r2 * Math.cos(rad)).toFixed(1);
    const y2 = (148 + r2 * Math.sin(rad)).toFixed(1);
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${accent}" stroke-width="${a % 30 === 0 ? '1.2' : '0.7'}" opacity="${a % 30 === 0 ? '0.65' : '0.32'}"/>`;
  }

  // Warm amber slit windows in the observatory ridge
  const wins = [
    [838, 256], [838, 272], [858, 246], [892, 266],
    [1036, 250], [1036, 268], [1058, 242], [1096, 260], [1114, 276]
  ]
    .map(([wx, wy], i) => {
      const cls = animated ? ` class="ln" style="--d:${(i * 0.55).toFixed(2)}s"` : '';
      return `<rect x="${wx}" y="${wy}" width="3.5" height="7" rx="0.8" fill="#e9c87a" opacity="0.85"${cls}/>`;
    })
    .join('');

  const animCss = animated
    ? `
    .tw { animation: tw 3.8s ease-in-out infinite; animation-delay: var(--d, 0s); }
    @keyframes tw { 0%,100% { opacity: 0.18; } 50% { opacity: 0.95; } }
    .ln { animation: ln 4.6s ease-in-out infinite; animation-delay: var(--d, 0s); }
    @keyframes ln { 0%,100% { opacity: 0.38; } 50% { opacity: 1; } }
    .dial { transform-origin: 965px 148px; animation: spin 64s linear infinite; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .meteor { opacity: 0; animation: mt 11s ease-in infinite 2.5s; }
    @keyframes mt { 0% { opacity: 0; transform: translate(-80px,-28px); } 5% { opacity: 0.9; } 14% { opacity: 0; transform: translate(120px,42px); } 100% { opacity: 0; transform: translate(120px,42px); } }
    .rv { animation: rv 0.8s cubic-bezier(.2,.7,.2,1) both; }
    @keyframes rv { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  `
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titleText)} — ${esc(summary)} ${esc(summary2)}">
  <defs>
    <style>${fonts}${animCss}</style>
    <linearGradient id="bgMain" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgA}"/>
      <stop offset="100%" stop-color="${bgB}"/>
    </linearGradient>
    <linearGradient id="meteor" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0"/>
      <stop offset="100%" stop-color="#f8ecc9" stop-opacity="0.95"/>
    </linearGradient>
    <linearGradient id="ridgeGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${isDark ? '#101827' : '#cbb996'}"/>
      <stop offset="100%" stop-color="${isDark ? '#070a10' : '#b29d76'}"/>
    </linearGradient>
    <mask id="crescentMask">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
      <circle cx="979" cy="136" r="30" fill="#000000"/>
    </mask>
    <clipPath id="cardClip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
    <clipPath id="obsClip"><rect x="692" y="1" width="${W - 693}" height="${H - 2}"/></clipPath>
  </defs>

  <g clip-path="url(#cardClip)">
    <!-- Base editorial surface -->
    <rect width="${W}" height="${H}" fill="url(#bgMain)"/>

    <!-- Subtle engraved left accent edge -->
    <rect x="0" y="0" width="5" height="${H}" fill="${accent}"/>

    <!-- Right observatory plate -->
    <g clip-path="url(#obsClip)">
      <rect x="692" y="0" width="${W - 692}" height="${H}" fill="${plateBg}"/>
      ${stars}

      <!-- One calm shooting star -->
      ${animated ? `<line x1="780" y1="42" x2="870" y2="74" stroke="url(#meteor)" stroke-width="1.5" stroke-linecap="round" class="meteor"/>` : ''}

      <!-- Brass astrolabe reticle -->
      <g fill="none">
        <circle cx="965" cy="148" r="105" stroke="${accent}" stroke-width="0.9" opacity="0.28"/>
        <circle cx="965" cy="148" r="68" stroke="${accent}" stroke-width="0.7" stroke-dasharray="3 6" opacity="0.32"/>
        <g class="${animated ? 'dial' : ''}">${ticks}</g>
        <!-- True crosshairs -->
        <line x1="965" y1="30" x2="965" y2="52" stroke="${accent}" stroke-width="0.8" opacity="0.4"/>
        <line x1="965" y1="244" x2="965" y2="266" stroke="${accent}" stroke-width="0.8" opacity="0.4"/>
      </g>

      <!-- Clean true-masked crescent moon (no hard flat cutout disc) -->
      <circle cx="965" cy="148" r="32" fill="${isDark ? '#f2dfb0' : '#c69a40'}" mask="url(#crescentMask)" opacity="0.92"/>

      <!-- Minimal mountain & observatory silhouette -->
      <path d="M692 292 L765 248 L825 268 L890 228 L965 256 L1042 220 L1118 250 L1200 226 L1200 360 L692 360 Z" fill="${isDark ? '#0e1522' : '#d8c8a8'}"/>
      <g fill="url(#ridgeGrad)">
        <!-- Left watchtower -->
        <rect x="830" y="242" width="22" height="72"/>
        <polygon points="826,242 841,208 856,242"/>
        <rect x="852" y="232" width="24" height="82"/>
        <rect x="876" y="254" width="38" height="60"/>
        <!-- Right observatory dome -->
        <rect x="1028" y="236" width="36" height="78"/>
        <path d="M1028 236 A18 18 0 0 1 1064 236 Z"/>
        <line x1="1046" y1="218" x2="1046" y2="202" stroke="${isDark ? '#101827' : '#b29d76'}" stroke-width="2"/>
        <rect x="1064" y="250" width="22" height="64"/>
        <rect x="1086" y="244" width="38" height="70"/>
      </g>
      ${wins}
      <path d="M692 318 Q840 296 990 314 Q1100 326 1200 306 L1200 360 L692 360 Z" fill="${isDark ? '#070a10' : '#b39e79'}"/>
    </g>

    <!-- Crisp vertical divider between typography and observatory plate -->
    <line x1="692" y1="24" x2="692" y2="${H - 24}" stroke="${rule}" stroke-width="1"/>

    <!-- Left-aligned editorial typography (zero overlaps, confident hierarchy) -->
    <g class="${animated ? 'rv' : ''}">
      <text x="58" y="76" font-family="JetBrains Mono, monospace" font-size="16" font-weight="600" fill="${accent}">${esc(handle)}</text>
      <text x="56" y="182" font-family="Cinzel, Georgia, serif" font-size="108" font-weight="700" letter-spacing="3" fill="${ink}">${esc(titleText)}</text>
      <text x="58" y="236" font-family="Inter, sans-serif" font-size="22" font-weight="400" fill="${muted}">${esc(summary)}</text>
      <text x="58" y="266" font-family="Inter, sans-serif" font-size="22" font-weight="400" fill="${muted}">${esc(summary2)}</text>
      <text x="58" y="318" font-family="JetBrains Mono, monospace" font-size="13.5" font-weight="400" fill="${accent}" opacity="0.82">${esc(coords)}</text>
    </g>
  </g>

  <!-- Quiet hairline border (no cliché L-brackets) -->
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="none" stroke="${rule}" stroke-width="1.4"/>
</svg>`;
}

// ---------------------------------------------------------------------------
// 2A. SEPARATE CARD: CURRENT QUESTS Parchment Scroll (1200 x 308)
// ---------------------------------------------------------------------------
async function renderQuests(config, t, mode, animated = true) {
  const W = 1200;
  const H = 318;
  const sx = 24;
  const sy = 64;
  const sw = W - 48;
  const sh = H - 84;
  const questText = config.quests.map((q) => q.title + ' ' + q.desc).join(' ');

  const fonts = [
    await fontFaceCss('Cinzel', 900, 'cinzel900', 'CURRENT QUESTS'),
    await fontFaceCss('JetBrains Mono', 600, 'mono600', '> estate.log --current_mission active quests'),
    await fontFaceCss('Inter', 400, 'inter400', questText),
    await fontFaceCss('Inter', 700, 'inter700', questText)
  ].join('\n');

  // Arrange 5 quests neatly across 2 generous columns so typography stays huge (19px)
  const items = config.quests
    .map((q, i) => {
      const col = i < 3 ? 0 : 1;
      const row = i < 3 ? i : i - 3;
      const ix = col === 0 ? sx + 34 : sx + sw / 2 + 20;
      const iy = sy + 104 + row * 44;

      const box = q.done
        ? `<rect x="${ix}" y="${iy - 16}" width="22" height="22" rx="5" fill="${t.checkDone}"/>
           <path d="M${ix + 5} ${iy - 5} L${ix + 9.5} ${iy - 0.5} L${ix + 17} ${iy - 10}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<rect x="${ix}" y="${iy - 16}" width="22" height="22" rx="5" fill="${t.checkOpenBg}" stroke="${t.parchmentBorder}" stroke-width="2.2"/>`;

      return `<g>
        ${box}
        <text x="${ix + 34}" y="${iy + 2}" font-family="Inter, sans-serif" font-size="18.5" fill="${t.parchmentInk}">
          <tspan font-weight="700">${esc(q.title)}</tspan>
          <tspan fill="${t.parchmentMuted}" font-size="17"> — ${esc(q.desc)}</tspan>
        </text>
      </g>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Current Quests">
  <defs>
    <style>${fonts}${baseMotionCss(animated)}</style>
    <linearGradient id="parchment" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.parchmentTop}"/>
      <stop offset="52%" stop-color="${t.parchmentMid}"/>
      <stop offset="100%" stop-color="${t.parchmentBot}"/>
    </linearGradient>
    <filter id="scrollShadow" x="-2%" y="-6%" width="104%" height="118%">
      <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000000" flood-opacity="${mode === 'dark' ? '0.55' : '0.18'}"/>
    </filter>
  </defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <path d="M1 13 A12 12 0 0 1 13 1 L${W - 13} 1 A12 12 0 0 1 ${W - 1} 13 L${W - 1} 48 L1 48 Z" fill="${t.headerBg}"/>
  <line x1="1" y1="48" x2="${W - 1}" y2="48" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
  <text x="24" y="31" font-family="JetBrains Mono, monospace" font-size="19" font-weight="600" fill="${t.gold}">&gt; estate.log --current_mission</text>
  <text x="${W - 24}" y="31" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="15.5" font-weight="600" fill="${t.faint}">${config.quests.filter((q) => q.done).length}/${config.quests.length} completed</text>

  <g filter="url(#scrollShadow)">
    <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="10" fill="url(#parchment)" stroke="${t.parchmentBorder}" stroke-width="2.2"/>
    <rect x="${sx + 7}" y="${sy + 7}" width="${sw - 14}" height="${sh - 14}" rx="6" fill="none" stroke="${t.parchmentBorder}" stroke-width="0.9" opacity="0.38"/>
    <circle cx="${sx + 48}" cy="${sy + 42}" r="23" fill="${t.wax}" stroke="${t.waxBorder}" stroke-width="2.2"/>
    <circle cx="${sx + 48}" cy="${sy + 42}" r="18" fill="none" stroke="#f3d58d" stroke-width="1" opacity="0.7" class="${animated ? 'pulse' : ''}"/>
    <g transform="translate(${sx + 34}, ${sy + 28}) scale(1.16)">
      <path d="${CUSTOM_ICONS.swords}" fill="#f5e6c0"/>
    </g>
    <text x="${sx + 88}" y="${sy + 53}" font-family="Cinzel, Georgia, serif" font-size="33" font-weight="900" letter-spacing="2" fill="${t.parchmentInk}">CURRENT QUESTS</text>
    <line x1="${sx + 34}" y1="${sy + 74}" x2="${sx + sw - 34}" y2="${sy + 74}" stroke="${t.parchmentBorder}" stroke-width="1.2" opacity="0.32"/>
    ${items}
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 2B. SEPARATE CARD: about_me.exe (590 x 340)
// ---------------------------------------------------------------------------
async function renderAbout(config, t, mode, animated = true) {
  const W = 590;
  const H = 344;
  const aboutText = config.about.map((a) => a.text).join(' ');
  const fonts = [
    await fontFaceCss('JetBrains Mono', 600, 'mono600', '> about_me.exe _' + aboutText),
    await fontFaceCss('JetBrains Mono', 400, 'mono400', aboutText)
  ].join('\n');

  let y = 94;
  const rows = config.about
    .map((item) => {
      const lines = wrapLines(item.text, 44, 3);
      const rendered = lines
        .map((line, li) => {
          let content = esc(line);
          for (const hl of item.highlights || []) {
            const ehl = esc(hl);
            content = content.replace(ehl, `<tspan fill="${t.goldLight}" font-weight="600">${ehl}</tspan>`);
          }
          return `<text x="48" y="${y + li * 26}" font-family="JetBrains Mono, monospace" font-size="18.2" fill="${mode === 'dark' ? '#cbd5e1' : '#3a2d1c'}">${content}</text>`;
        })
        .join('');
      const prefix = `<text x="24" y="${y}" font-family="JetBrains Mono, monospace" font-size="19" font-weight="600" fill="${t.gold}">&gt;</text>`;
      y += lines.length * 26 + 20;
      return prefix + rendered;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="About Me">
  <defs><style>${fonts}${baseMotionCss(animated)}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <path d="M1 13 A12 12 0 0 1 13 1 L${W - 13} 1 A12 12 0 0 1 ${W - 1} 13 L${W - 1} 50 L1 50 Z" fill="${t.headerBg}"/>
  <line x1="1" y1="50" x2="${W - 1}" y2="50" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
  <text x="24" y="32" font-family="JetBrains Mono, monospace" font-size="19.5" font-weight="600" fill="${t.gold}">&gt; about_me.exe${animated ? '<tspan class="blink" fill="#f3d58d"> _</tspan>' : ''}</text>
  ${rows}
</svg>`;
}

// ---------------------------------------------------------------------------
// 2C. SEPARATE CARD: stats.sh (590 x 340)
// ---------------------------------------------------------------------------
async function renderStats(gh, t, mode, animated = true) {
  const W = 590;
  const H = 344;
  const statRows = [
    { label: 'Public Repos', value: String(gh.publicRepos), dot: '#38bdf8' },
    { label: 'Contributions', value: gh.totalContributions.toLocaleString('en-US'), dot: '#39d353' },
    { label: 'Activity', value: 'HEATMAP', dot: null },
    { label: 'Current Streak', value: `${gh.currentStreak} days`, dot: '#f97316' },
    { label: 'Total Stars', value: String(gh.totalStars), dot: '#f3d58d' }
  ];
  const allText = '> stats.sh live ' + statRows.map((s) => s.label + ' ' + s.value).join(' ');
  const fonts = [
    await fontFaceCss('JetBrains Mono', 600, 'mono600', allText),
    await fontFaceCss('JetBrains Mono', 400, 'mono400', allText)
  ].join('\n');

  const rowsSvg = statRows
    .map((s, i) => {
      const ry = 96 + i * 54;
      const divider =
        i < statRows.length - 1
          ? `<line x1="24" y1="${ry + 22}" x2="${W - 24}" y2="${ry + 22}" stroke="${t.divider}" stroke-width="1"/>`
          : '';
      const dot = s.dot
        ? `<circle cx="34" cy="${ry - 6}" r="5.8" fill="${s.dot}" class="${animated ? 'pulse' : ''}" style="--d:${(i * 0.4).toFixed(1)}s"/>`
        : `<rect x="28" y="${ry - 12}" width="12" height="12" rx="3" fill="${t.squares[3]}"/>`;
      const right =
        s.value === 'HEATMAP'
          ? t.squares
              .map(
                (col, ci) =>
                  `<rect x="${W - 24 - (5 - ci) * 20 + 4}" y="${ry - 13}" width="15" height="15" rx="3.2" fill="${col}"/>`
              )
              .join('')
          : `<text x="${W - 24}" y="${ry}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="22" font-weight="600" fill="${t.goldLight}">${esc(s.value)}</text>`;
      return `${dot}
        <text x="54" y="${ry}" font-family="JetBrains Mono, monospace" font-size="18.5" fill="${mode === 'dark' ? '#cbd5e1' : '#3a2d1c'}">${esc(s.label)}</text>
        ${right}
        ${divider}`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub Stats">
  <defs><style>${fonts}${baseMotionCss(animated)}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <path d="M1 13 A12 12 0 0 1 13 1 L${W - 13} 1 A12 12 0 0 1 ${W - 1} 13 L${W - 1} 50 L1 50 Z" fill="${t.headerBg}"/>
  <line x1="1" y1="50" x2="${W - 1}" y2="50" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
  <text x="24" y="32" font-family="JetBrains Mono, monospace" font-size="19.5" font-weight="600" fill="${t.gold}">&gt; stats.sh</text>
  <text x="${W - 24}" y="32" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="15.5" font-weight="600" fill="${t.faint}">live API</text>
  ${rowsSvg}
</svg>`;
}

// ---------------------------------------------------------------------------
// 3. TECH STACK CARD (6 x 3 grid — huge inbesat-scale icons & 17.5px labels)
// ---------------------------------------------------------------------------
async function renderTechStack(config, t, mode, animated = true) {
  const W = 1200;
  const cols = 6;
  const rows = Math.ceil(config.techStack.length / cols);
  const padX = 24;
  const padTop = 74;
  const gap = 14;
  const tileW = (W - padX * 2 - gap * (cols - 1)) / cols;
  const tileH = 104;
  const H = padTop + rows * tileH + (rows - 1) * gap + 26;

  const allText = '> tech_stack tools ' + config.techStack.map((i) => i.name).join(' ');
  const fonts = [
    await fontFaceCss('JetBrains Mono', 600, 'mono600', '> tech_stack 18 tools'),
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
        <rect x="${tx}" y="${ty}" width="${tileW}" height="${tileH}" rx="10" fill="${t.tileBg}" stroke="${t.borderSoft}" stroke-width="1.3"/>
        <line x1="${tx + 18}" y1="${ty + 1}" x2="${tx + tileW - 18}" y2="${ty + 1}" stroke="${fill}" stroke-width="1.8" opacity="${animated ? '0.6' : '0.4'}"${animated ? ` class="tileGlow" style="--d:${delay}s"` : ''}/>
        <g transform="translate(${tx + tileW / 2 - 19}, ${ty + 18}) scale(${38 / 24})"${animated ? ` class="tileBob" style="--d:${delay}s"` : ''}>
          <path d="${icon.path}" fill="${fill}"/>
        </g>
        <text x="${tx + tileW / 2}" y="${ty + 84}" text-anchor="middle" font-family="Inter, sans-serif" font-size="17.5" font-weight="600" fill="${mode === 'dark' ? '#e2e8f0' : '#3a2d1c'}">${esc(item.name)}</text>
      </g>`;
    })
    .join('\n');

  const anim = animated
    ? `.tileGlow { animation: tg 3.6s ease-in-out infinite; animation-delay: var(--d, 0s); } @keyframes tg { 0%,100% { opacity: 0.22; } 50% { opacity: 0.95; } }
       .tileBob { animation: tb 4.2s ease-in-out infinite; animation-delay: var(--d, 0s); } @keyframes tb { 0%,100% { opacity: 0.86; } 50% { opacity: 1; } }`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tech stack">
  <defs><style>${fonts}${anim}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <path d="M1 13 A12 12 0 0 1 13 1 L${W - 13} 1 A12 12 0 0 1 ${W - 1} 13 L${W - 1} 50 L1 50 Z" fill="${t.headerBg}"/>
  <line x1="1" y1="50" x2="${W - 1}" y2="50" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
  <text x="24" y="32" font-family="JetBrains Mono, monospace" font-size="19.5" font-weight="600" fill="${t.gold}">&gt; tech_stack</text>
  <text x="${W - 24}" y="32" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="16" font-weight="600" fill="${t.faint}">${config.techStack.length} tools</text>
  ${tiles}
</svg>`;
}

// ---------------------------------------------------------------------------
// 4. FEATURED PROJECTS HEADING + SEPARATE CLICKABLE CARDS (inbesat-scale)
// ---------------------------------------------------------------------------
async function renderProjectsHeading(t) {
  const W = 1200;
  const H = 62;
  const fonts = await fontFaceCss('JetBrains Mono', 600, 'mono600', '> featured_projects --portfolio CLICK TO OPEN ↗');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Featured projects">
  <defs><style>${fonts}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.headerBg}" stroke="${t.border}" stroke-width="1.6"/>
  <text x="24" y="38" font-family="JetBrains Mono, monospace" font-size="21" font-weight="600" fill="${t.gold}">&gt; featured_projects --portfolio</text>
  <text x="${W - 24}" y="38" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="16" font-weight="600" fill="${t.faint}">CLICK ANY CARD TO OPEN ↗</text>
</svg>`;
}

async function renderProjectCard(project, t, mode, animated = true) {
  const W = 590;
  const H = 252;
  const descLines = wrapLines(project.description, 46, 3);

  const fonts = [
    await fontFaceCss('Inter', 700, 'inter700', project.name),
    await fontFaceCss('Inter', 400, 'inter400', project.description),
    await fontFaceCss('JetBrains Mono', 600, 'mono600', project.statusLabel + ' ' + project.tags.join(' ') + ' ↗')
  ].join('\n');

  const icon = getIcon(project.icon);
  const descSvg = descLines
    .map(
      (line, i) =>
        `<text x="28" y="${108 + i * 28}" font-family="Inter, sans-serif" font-size="19" fill="${t.muted}">${esc(line)}</text>`
    )
    .join('\n');

  let tx = 28;
  const tagsSvg = project.tags
    .map((tag) => {
      const tw = Math.max(66, tag.length * 10.2 + 26);
      const pill = `<g>
        <rect x="${tx}" y="196" width="${tw}" height="32" rx="7" fill="${t.tagBg}" stroke="${t.tagBorder}" stroke-width="1.2"/>
        <text x="${tx + tw / 2}" y="218" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="15" font-weight="600" fill="${t.tagText}">${esc(tag)}</text>
      </g>`;
      tx += tw + 10;
      return pill;
    })
    .join('\n');

  const statusW = Math.max(106, project.statusLabel.length * 8.6 + 34);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(project.name)} — ${esc(project.description)}">
  <defs>
    <style>${fonts}${baseMotionCss(animated)}</style>
    <radialGradient id="projGlow" cx="92%" cy="15%" r="65%">
      <stop offset="0%" stop-color="${project.accent}" stop-opacity="${mode === 'dark' ? '0.2' : '0.14'}"/>
      <stop offset="55%" stop-color="${t.gold}" stop-opacity="${mode === 'dark' ? '0.07' : '0.05'}"/>
      <stop offset="100%" stop-color="${t.cardBg}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="projSheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.cardBg}"/>
      <stop offset="100%" stop-color="${mode === 'dark' ? '#131b29' : '#f7efe0'}"/>
    </linearGradient>
    <clipPath id="pClip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
  </defs>
  <g clip-path="url(#pClip)">
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="url(#projSheen)"/>
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="url(#projGlow)"/>
    ${animated ? `<rect x="-120" y="0" width="96" height="${H}" fill="${project.accent}" opacity="0.14" class="sheen" style="--d:${(Math.random() * 2.5).toFixed(1)}s"/>` : ''}
    <rect x="1" y="24" width="5" height="${H - 48}" rx="2.5" fill="${project.accent}" opacity="0.92"/>
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="none" stroke="${t.border}" stroke-width="1.6"/>

  <rect x="28" y="26" width="42" height="42" rx="9" fill="${t.headerBg}" stroke="${t.borderSoft}" stroke-width="1.2"/>
  <g transform="translate(36, 34) scale(${26 / 24})">
    <path d="${icon.path}" fill="${project.accent}"/>
  </g>

  <text x="84" y="57" font-family="Inter, sans-serif" font-size="27" font-weight="700" fill="${t.text}">${esc(project.name)}</text>

  <rect x="${W - 52 - statusW}" y="31" width="${statusW}" height="30" rx="15" fill="${t.headerBg}" stroke="${t.borderSoft}" stroke-width="1.1"/>
  <circle cx="${W - 52 - statusW + 14}" cy="46" r="3.8" fill="${project.accent}" class="${animated ? 'pulse' : ''}"/>
  <text x="${W - 52 - statusW / 2 + 6}" y="51" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13.5" font-weight="600" fill="${t.gold}">${esc(project.statusLabel)}</text>
  <text x="${W - 24}" y="55" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="22" font-weight="600" fill="${t.gold}">↗</text>

  ${descSvg}
  ${tagsSvg}
</svg>`;
}

// ---------------------------------------------------------------------------
// 5. GITHUB ACTIVITY HEATMAP (1200 x 284, larger inbesat-scale typography)
// ---------------------------------------------------------------------------
async function renderActivity(gh, t, mode, animated = true) {
  const W = 1200;
  const H = 286;
  const summary = `${gh.totalContributions.toLocaleString('en-US')} contributions · Streak: ${gh.currentStreak}d`;
  const fonts = [
    await fontFaceCss('JetBrains Mono', 600, 'mono600', '> github_activity ' + summary),
    await fontFaceCss('JetBrains Mono', 400, 'mono400', `Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec Mon Wed Fri Less More Live from github.com/users/${gh.username}/contributions`)
  ].join('\n');

  const days = gh.days || [];
  const firstDate = days[0]?.date ? new Date(days[0].date + 'T00:00:00Z') : new Date();
  const padStart = firstDate.getUTCDay();
  const grid = Array(padStart).fill(null).concat(days);
  const cols = Math.ceil(grid.length / 7);

  const cellSize = 15.2;
  const cellGap = 4.6;
  const step = cellSize + cellGap;
  const gridWidth = cols * step - cellGap;
  const startX = Math.max(66, (W - gridWidth) / 2 + 18);
  const startY = 92;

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
        if (mx - lastMonthX >= 48 && c < cols - 1) {
          monthLabels += `<text x="${mx}" y="${startY - 12}" font-family="JetBrains Mono, monospace" font-size="14" fill="${t.faint}">${MONTHS[m]}</text>`;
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
        `<text x="${startX - 12}" y="${startY + dl.row * step + 12}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="14" fill="${t.faint}">${dl.label}</text>`
    )
    .join('');

  const legendX = W - 196;
  const legendY = H - 30;
  const legend = `<text x="${legendX - 10}" y="${legendY + 12}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="14" fill="${t.faint}">Less</text>
    ${t.squares.map((col, i) => `<rect x="${legendX + i * 19}" y="${legendY}" width="14" height="14" rx="3" fill="${col}"/>`).join('')}
    <text x="${legendX + 5 * 19 + 8}" y="${legendY + 12}" font-family="JetBrains Mono, monospace" font-size="14" fill="${t.faint}">More</text>`;

  const litCss = animated
    ? `.lit { animation: lit 3.6s ease-in-out infinite; animation-delay: var(--d, 0s); } @keyframes lit { 0%,100% { opacity: 0.72; } 50% { opacity: 1; } }
       .scan { animation: sc 6.4s linear infinite; } @keyframes sc { 0% { transform: translateX(-80px); opacity: 0; } 12% { opacity: 0.24; } 85% { opacity: 0.24; } 100% { transform: translateX(1180px); opacity: 0; } }`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub contribution heatmap — ${esc(summary)}">
  <defs>
    <style>${fonts}${litCss}</style>
    <linearGradient id="scanBeam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.gold}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.goldLight}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${t.gold}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="heatClip"><rect x="44" y="76" width="${W - 64}" height="156"/></clipPath>
  </defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <path d="M1 13 A12 12 0 0 1 13 1 L${W - 13} 1 A12 12 0 0 1 ${W - 1} 13 L${W - 1} 50 L1 50 Z" fill="${t.headerBg}"/>
  <line x1="1" y1="50" x2="${W - 1}" y2="50" stroke="${t.border}" stroke-width="1" opacity="0.45"/>
  <text x="24" y="32" font-family="JetBrains Mono, monospace" font-size="19.5" font-weight="600" fill="${t.gold}">&gt; github_activity</text>
  <text x="${W - 24}" y="32" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="17" font-weight="600" fill="${t.muted}">${esc(summary)}</text>
  ${monthLabels}
  ${dayLabels}
  <g clip-path="url(#heatClip)">
    ${cells}
    ${animated ? `<rect x="0" y="76" width="72" height="156" fill="url(#scanBeam)" class="scan" pointer-events="none"/>` : ''}
  </g>
  <line x1="24" y1="${H - 46}" x2="${W - 24}" y2="${H - 46}" stroke="${t.divider}" stroke-width="1" opacity="0.65"/>
  <text x="24" y="${H - 18}" font-family="JetBrains Mono, monospace" font-size="14" fill="${t.faint}">Live from github.com/users/${esc(gh.username)}/contributions</text>
  ${legend}
</svg>`;
}

// ---------------------------------------------------------------------------
// 6. CONTACT LINK CARDS (4 separate clickable cards, larger readable type)
// ---------------------------------------------------------------------------
async function renderLinkCard(link, t, mode) {
  const W = 288;
  const H = 88;
  const fonts = await fontFaceCss('JetBrains Mono', 600, 'mono600', link.label.toUpperCase() + ' ' + link.value + ' ↗');
  const icon = getIcon(link.icon);
  const iconColor = readableIconColor(link.accent || icon.hex, mode, t.gold);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(link.label)}: ${esc(link.value)}">
  <defs><style>${fonts}</style></defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.6"/>
  <rect x="14" y="18" width="52" height="52" rx="10" fill="${t.headerBg}" stroke="${t.borderSoft}" stroke-width="1.1"/>
  <g transform="translate(26, 30) scale(${28 / 24})">
    <path d="${icon.path}" fill="${iconColor}"/>
  </g>
  <text x="78" y="38" font-family="JetBrains Mono, monospace" font-size="13.5" font-weight="600" fill="${t.gold}">${esc(link.label.toUpperCase())}</text>
  <text x="78" y="61" font-family="JetBrains Mono, monospace" font-size="13.2" font-weight="600" fill="${t.text}">${esc(link.value)}</text>
  <text x="${W - 14}" y="30" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="15" font-weight="600" fill="${t.faint}">↗</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 7. FOOTER (Mini Fantasy Skyline Silhouette + Pulsing Beacon)
// ---------------------------------------------------------------------------
async function renderFooter(config, gh, t, mode, animated = true) {
  const W = 1200;
  const H = 122;
  const left = `> estate.status --all_systems_nominal`;
  const right = `AUTO-UPDATED VIA GITHUB ACTIONS  ·  @${config.username.toUpperCase()}`;
  const fonts = await fontFaceCss('JetBrains Mono', 600, 'mono600', left + right);
  const pulse = animated
    ? `.pulse { animation: pl 2.1s ease-in-out infinite; } @keyframes pl { 0%,100%{opacity:.4} 50%{opacity:1} }
       .win { animation: wn 3.8s ease-in-out infinite; animation-delay: var(--d, 0s); } @keyframes wn { 0%,100%{opacity:.25} 50%{opacity:.95} }
       .horz { animation: hz 7s ease-in-out infinite; } @keyframes hz { 0% { transform: translateX(-220px); opacity:0; } 35% { opacity:0.85; } 70% { transform: translateX(1200px); opacity:0; } 100% { transform: translateX(1200px); opacity:0; } }`
    : '';

  const heights = [26, 44, 32, 54, 38, 60, 44, 30, 50, 68, 40, 34, 56, 46, 32, 62, 38, 52, 30, 44, 36, 58, 40, 26];
  let skyline = '';
  let wins = '';
  heights.forEach((h, i) => {
    const bx = i * 50;
    const bw = 46;
    const by = H - h;
    skyline += `<rect x="${bx}" y="${by}" width="${bw}" height="${h}" fill="${mode === 'dark' ? '#080c13' : '#d6c192'}" opacity="${mode === 'dark' ? '0.92' : '0.45'}"/>`;
    if (h >= 38) {
      wins += `<rect x="${bx + 12}" y="${by + 11}" width="4.5" height="6" rx="0.8" fill="#f3d58d" class="${animated ? 'win' : ''}" style="--d:${((i * 0.37) % 4).toFixed(2)}s"/>`;
      wins += `<rect x="${bx + 28}" y="${by + 20}" width="4.5" height="6" rx="0.8" fill="#f3d58d" class="${animated ? 'win' : ''}" style="--d:${((i * 0.61) % 4).toFixed(2)}s"/>`;
    }
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Footer — all systems nominal">
  <defs>
    <style>${fonts}${pulse}</style>
    <linearGradient id="fBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.headerBg}"/>
      <stop offset="100%" stop-color="${mode === 'dark' ? '#0d1320' : '#eadbc0'}"/>
    </linearGradient>
    <clipPath id="fClip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
  </defs>
  <g clip-path="url(#fClip)">
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="url(#fBg)"/>
    ${skyline}
    ${wins}
    ${animated ? `<rect x="0" y="1" width="180" height="2" fill="${t.goldLight}" class="horz"/>` : ''}
    <circle cx="30" cy="36" r="5.5" fill="#22c55e" class="${animated ? 'pulse' : ''}"/>
    <text x="48" y="42" font-family="JetBrains Mono, monospace" font-size="18.5" font-weight="600" fill="${t.gold}">${esc(left)}</text>
    <text x="${W - 24}" y="42" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="14" font-weight="600" fill="${t.faint}" letter-spacing="0.8">${esc(right)}</text>
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="none" stroke="${t.border}" stroke-width="1.6"/>
</svg>`;
}

function pic(name, alt, width, hasStill = false) {
  const v = '?v=5';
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
    writes.push(fs.writeFile(path.join(CARDS_DIR, `quests-${mode}.svg`), await renderQuests(config, t, mode, true)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `about-${mode}.svg`), await renderAbout(config, t, mode, true)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `stats-${mode}.svg`), await renderStats(gh, t, mode, true)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `tech-stack-${mode}.svg`), await renderTechStack(config, t, mode, true)));
    writes.push(fs.writeFile(path.join(CARDS_DIR, `projects-heading-${mode}.svg`), await renderProjectsHeading(t)));
    for (const p of config.projects) {
      writes.push(fs.writeFile(path.join(CARDS_DIR, `${p.id}-${mode}.svg`), await renderProjectCard(p, t, mode, true)));
    }
    writes.push(fs.writeFile(path.join(CARDS_DIR, `activity-${mode}.svg`), await renderActivity(gh, t, mode, true)));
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

${pic('quests', 'Current Quests', '100%')}

<br/>

<p align="center">
  ${pic('about', 'About Me', '49%')}
  ${pic('stats', 'GitHub Stats', '49%')}
</p>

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
